// Orquestador principal de la conversación.
// Garantiza el orden obligatorio de nuestra arquitectura:
//   1. Capa 1 (riskDetector.js)  -> si hay riesgo, deriva de inmediato.
//   2. Motor PAP (papEngine.js)  -> solo si NO hay riesgo.
//   3. StorageRepository         -> guarda solo según consentimiento.

import { evaluarRiesgo } from "./riskDetector.js";
import { generarRespuestaPAP } from "./papEngine.js";

const CHIPS_CRISIS = [
  { etiqueta: "Ver contactos de ayuda", accion: "ayuda" },
  { etiqueta: "Iniciar nueva conversación", accion: "reiniciar" }
];

function obtenerHoraActual() {
  return new Date().toLocaleTimeString("es-VE", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export class ChatController {
  constructor({ repositorio, datosRiesgo, datosPap }) {
    this.repositorio = repositorio;
    this.datosRiesgo = datosRiesgo;
    this.datosPap = datosPap;
    this.mensajes = [];
    this.estado = "ESCUCHA_INICIAL";
    this.turnosEscucha = 0;
  }

  cambiarRepositorio(nuevoRepositorio) {
    this.repositorio = nuevoRepositorio;
  }

  obtenerMensajeBienvenida() {
    return (
      this.datosPap?.bienvenidaChat ||
      "Hola. Soy un chatbot de apoyo inicial en Primeros Auxilios Psicológicos. No soy un terapeuta, pero puedo escucharte con temas de estrés académico o ansiedad leve. ¿Qué tienes en mente hoy?"
    );
  }

  obtenerChipsIniciales() {
    return Array.isArray(this.datosPap?.chipsIniciales)
      ? this.datosPap.chipsIniciales
      : [
          { etiqueta: "Exámenes", texto: "Tengo estrés por mis exámenes" },
          { etiqueta: "Entregas", texto: "Tengo muchas entregas acumuladas" },
          {
            etiqueta: "Necesito desahogarme",
            texto: "Solo necesito desahogarme un poco sobre la universidad"
          },
          { etiqueta: "Contactos", accion: "ayuda" }
        ];
  }

  iniciarSesion(cargarGuardados = false) {
    this.estado = "ESCUCHA_INICIAL";
    this.turnosEscucha = 0;

    if (cargarGuardados) {
      const previos = this.repositorio.leerHistorial();
      if (previos.length > 0) {
        this.mensajes = previos;
        this.turnosEscucha = previos.filter((m) => m.emisor === "usuario").length;
        // Si la última respuesta guardada fue de crisis, conservamos el modo seguro.
        const ultimoBot = [...previos].reverse().find((m) => m.emisor === "bot");
        if (ultimoBot && ultimoBot.tipo === "crisis") {
          this.estado = "DERIVACION_CRISIS";
          return {
            mensajes: [...this.mensajes],
            chips: CHIPS_CRISIS,
            estado: this.estado
          };
        }
        return {
          mensajes: [...this.mensajes],
          chips: this.obtenerChipsIniciales(),
          estado: this.estado
        };
      }
    }

    const bienvenida = {
      emisor: "bot",
      tipo: "bot",
      texto: this.obtenerMensajeBienvenida(),
      hora: obtenerHoraActual()
    };
    this.mensajes = [bienvenida];
    return {
      mensajes: [...this.mensajes],
      chips: this.obtenerChipsIniciales(),
      estado: this.estado
    };
  }

  procesarMensaje(textoCrudo) {
    const texto = typeof textoCrudo === "string" ? textoCrudo.trim() : "";
    if (!texto) return null;

    const mensajeUsuario = {
      emisor: "usuario",
      tipo: "usuario",
      texto,
      hora: obtenerHoraActual()
    };
    this.mensajes.push(mensajeUsuario);
    this.repositorio.guardarHistorial(this.mensajes);

    // PASO 1 (OBLIGATORIO): Detector de riesgo local (Capa 1)
    const riesgo = evaluarRiesgo(texto, this.datosRiesgo);
    if (riesgo.hayRiesgo) {
      this.estado = "DERIVACION_CRISIS";
      const respuestaBot = {
        emisor: "bot",
        tipo: "crisis",
        titulo: riesgo.mensajeDerivacion.titulo,
        texto: riesgo.mensajeDerivacion.texto,
        hora: obtenerHoraActual(),
        mostrarBotonContactos: true,
        mostrarBotonReiniciar: true
      };
      this.mensajes.push(respuestaBot);
      this.repositorio.guardarHistorial(this.mensajes);

      return {
        mensajeUsuario,
        respuestaBot,
        chips: CHIPS_CRISIS,
        estado: this.estado
      };
    }

    // Mantiene la derivación activa hasta que el usuario reinicie explícitamente.
    if (this.estado === "DERIVACION_CRISIS") {
      const recordatorio =
        this.datosRiesgo?.mensajeDerivacion?.recordatorioCrisis ||
        "Seguimos en modo de derivación por tu seguridad. Contacta a una persona de confianza o llama al 911 si estás en peligro inmediato.";
      const respuestaBot = {
        emisor: "bot",
        tipo: "crisis",
        texto: recordatorio,
        hora: obtenerHoraActual(),
        mostrarBotonContactos: true,
        mostrarBotonReiniciar: true
      };
      this.mensajes.push(respuestaBot);
      this.repositorio.guardarHistorial(this.mensajes);

      return {
        mensajeUsuario,
        respuestaBot,
        chips: CHIPS_CRISIS,
        estado: this.estado
      };
    }

    // PASO 2: Motor conversacional PAP (OMS / ABCDE)
    const resultadoPap = generarRespuestaPAP(
      texto,
      this.datosPap,
      this.datosRiesgo?.equivalencias,
      { turnosEscucha: this.turnosEscucha }
    );
    this.estado = resultadoPap.estado;
    if (this.estado !== "FUERA_ALCANCE") {
      this.turnosEscucha += 1;
    }

    const respuestaBot = {
      emisor: "bot",
      tipo: resultadoPap.tipo,
      texto: resultadoPap.texto,
      pasos: resultadoPap.pasos || [],
      cierre: resultadoPap.cierre || "",
      hora: obtenerHoraActual(),
      mostrarBotonContactos: Boolean(resultadoPap.mostrarBotonContactos),
      mostrarBotonRespiracion: Boolean(resultadoPap.mostrarBotonRespiracion),
      mostrarBotonReiniciar: false
    };
    this.mensajes.push(respuestaBot);
    this.repositorio.guardarHistorial(this.mensajes);

    return {
      mensajeUsuario,
      respuestaBot,
      chips: resultadoPap.chips || this.obtenerChipsIniciales(),
      estado: this.estado
    };
  }

  reiniciarConversacion() {
    this.estado = "ESCUCHA_INICIAL";
    this.turnosEscucha = 0;
    const aviso = {
      emisor: "sistema",
      tipo: "sistema",
      texto: "Nueva conversación iniciada."
    };
    const bienvenida = {
      emisor: "bot",
      tipo: "bot",
      texto: this.obtenerMensajeBienvenida(),
      hora: obtenerHoraActual()
    };
    this.mensajes = [bienvenida];
    return {
      mensajes: [aviso, bienvenida],
      chips: this.obtenerChipsIniciales(),
      estado: this.estado
    };
  }

  borrarHistorial(limpiarExtraFn) {
    this.repositorio.borrarHistorial();
    if (typeof limpiarExtraFn === "function") {
      limpiarExtraFn();
    }
    this.mensajes = [];
    this.estado = "ESCUCHA_INICIAL";
    this.turnosEscucha = 0;

    const aviso = {
      emisor: "sistema",
      tipo: "sistema",
      texto: "Historial borrado de este dispositivo."
    };
    const bienvenida = {
      emisor: "bot",
      tipo: "bot",
      texto: this.obtenerMensajeBienvenida(),
      hora: obtenerHoraActual()
    };
    return {
      mensajes: [aviso, bienvenida],
      chips: this.obtenerChipsIniciales(),
      estado: this.estado
    };
  }
}
