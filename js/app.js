// Punto de entrada de la aplicación (Incremento 2: v0.4-cerebro-pap).
// Carga los archivos JSON locales de forma asíncrona (fetch + async/await)
// y conecta UI, ChatController (Capa 1 + Motor PAP) y StorageRepository.

import {
  crearRepositorio,
  leerPreferenciasGuardadas,
  limpiarTodoLocalStorage
} from "./storageRepository.js";
import { obtenerReglasRiesgoRespaldo } from "./riskDetector.js";
import { ChatController } from "./chatController.js";
import { BreathingGuide } from "./breathingGuide.js";
import {
  mostrarVista,
  mostrarErrorBienvenida,
  limpiarErrorBienvenida,
  actualizarBadgeModo,
  agregarMensaje,
  actualizarChips,
  limpiarMensajesPantalla,
  renderizarContactos,
  abrirModalContactos,
  cerrarModalContactos
} from "./ui.js";

const CONTACTOS_RESPALDO = {
  grupos: [
    {
      titulo: "Emergencia inmediata (24/7)",
      items: [
        {
          nombre: "VEN 911",
          canal: "911",
          horario: "24 horas, todos los días",
          nota: "Avisa también a una persona de confianza."
        }
      ]
    }
  ]
};

const PAP_RESPALDO = {
  bienvenidaChat:
    "Hola. Soy un chatbot de apoyo inicial en Primeros Auxilios Psicológicos. No soy un terapeuta, pero puedo acompañarte con estrés académico o ansiedad leve. ¿Qué tienes en mente hoy?",
  chipsIniciales: [
    { etiqueta: "Exámenes", texto: "Tengo estrés por mis exámenes" },
    { etiqueta: "Entregas", texto: "Tengo muchas entregas acumuladas" },
    { etiqueta: "Respiración", texto: "Quiero probar una técnica de respiración" },
    { etiqueta: "Contactos", accion: "ayuda" }
  ],
  fueraDeAlcance: {
    palabrasClave: ["diagnostico", "diagnosticar", "medicamento", "pastilla"],
    respuesta:
      "Ese tema está fuera de mi alcance. Por favor, consulta a un profesional de la salud mental en los contactos de ayuda."
  },
  tecnicas: {},
  intenciones: [],
  noComprendido: {
    respuesta:
      "No pude cargar todas las respuestas en este momento, pero si necesitas apoyo humano pulsa «Contactos»."
  }
};

// Estado interno del módulo
let repositorio = crearRepositorio(false);
let controlador = null;
let guiaRespiracion = null;

/**
 * Carga un archivo JSON local sin romper la app si ocurre un error de lectura.
 */
async function cargarJson(ruta, respaldo) {
  try {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) {
      throw new Error(`No se pudo cargar ${ruta} (estado ${respuesta.status})`);
    }
    return await respuesta.json();
  } catch {
    return respaldo;
  }
}

const callbacksMensaje = {
  onVerContactos: () => abrirModalContactos(),
  onAbrirRespiracion: () => {
    if (guiaRespiracion) guiaRespiracion.abrir();
  },
  onReiniciar: () => manejarReiniciarConversacion()
};

function renderizarSesion(sesion) {
  limpiarMensajesPantalla();
  for (const msg of sesion.mensajes) {
    agregarMensaje(msg, callbacksMensaje);
  }
  actualizarChips(sesion.chips);
}

function abrirSesionChat(cargarGuardados = false) {
  actualizarBadgeModo(repositorio.obtenerNombreModo());
  mostrarVista("vista-chat");
  const sesion = controlador.iniciarSesion(cargarGuardados);
  renderizarSesion(sesion);
}

function procesarEnvioMensaje(textoCrudo) {
  if (!controlador) return;
  const resultado = controlador.procesarMensaje(textoCrudo);
  if (!resultado) return;

  agregarMensaje(resultado.mensajeUsuario, callbacksMensaje);
  agregarMensaje(resultado.respuestaBot, callbacksMensaje);
  actualizarChips(resultado.chips);
}

function manejarSubmitBienvenida(evento) {
  evento.preventDefault();
  limpiarErrorBienvenida();

  const opcionEdad = document.querySelector('input[name="mayorEdad"]:checked');
  if (!opcionEdad) {
    mostrarErrorBienvenida("Por favor, indica si tienes 18 años o más para continuar.");
    return;
  }

  if (opcionEdad.value === "no") {
    mostrarVista("vista-menor-edad");
    return;
  }

  const checkConsentimiento = document.getElementById("check-consentimiento");
  const conConsentimiento = Boolean(checkConsentimiento && checkConsentimiento.checked);

  repositorio = crearRepositorio(conConsentimiento);
  controlador.cambiarRepositorio(repositorio);

  if (conConsentimiento) {
    repositorio.guardarPreferencias({
      mayorEdad: true,
      consentimientoGuardado: true
    });
  } else {
    limpiarTodoLocalStorage();
  }

  abrirSesionChat(conConsentimiento);
}

function manejarReiniciarConversacion() {
  if (!controlador) return;
  const sesion = controlador.reiniciarConversacion();
  renderizarSesion(sesion);
}

function manejarBorrarHistorial() {
  if (!controlador) return;
  const sesion = controlador.borrarHistorial(limpiarTodoLocalStorage);
  renderizarSesion(sesion);
}

function conectarEventos() {
  const formBienvenida = document.getElementById("form-bienvenida");
  if (formBienvenida) {
    formBienvenida.addEventListener("submit", manejarSubmitBienvenida);
  }

  const btnVolverInicio = document.getElementById("btn-volver-inicio");
  if (btnVolverInicio) {
    btnVolverInicio.addEventListener("click", () => mostrarVista("vista-bienvenida"));
  }

  const formChat = document.getElementById("form-chat");
  const inputMensaje = document.getElementById("input-mensaje");
  if (formChat && inputMensaje) {
    formChat.addEventListener("submit", (evento) => {
      evento.preventDefault();
      procesarEnvioMensaje(inputMensaje.value);
      inputMensaje.value = "";
      inputMensaje.focus();
    });
  }

  const chips = document.getElementById("chips-rapidos");
  if (chips) {
    chips.addEventListener("click", (evento) => {
      const boton = evento.target.closest("button.chip");
      if (!boton) return;

      if (boton.dataset.accion === "ayuda") {
        abrirModalContactos();
        return;
      }

      if (boton.dataset.accion === "reiniciar") {
        manejarReiniciarConversacion();
        return;
      }

      if (boton.dataset.texto) {
        procesarEnvioMensaje(boton.dataset.texto);
      }
    });
  }

  const btnBorrar = document.getElementById("btn-borrar-historial");
  if (btnBorrar) {
    btnBorrar.addEventListener("click", manejarBorrarHistorial);
  }

  const botonesAyuda = ["btn-ayuda-inicio", "btn-ayuda-menor", "btn-ayuda-chat"];
  for (const id of botonesAyuda) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", abrirModalContactos);
  }

  const btnCerrarModal = document.getElementById("btn-cerrar-modal");
  const btnVolverChat = document.getElementById("btn-volver-chat");
  const modal = document.getElementById("modal-contactos");
  if (btnCerrarModal) btnCerrarModal.addEventListener("click", cerrarModalContactos);
  if (btnVolverChat) btnVolverChat.addEventListener("click", cerrarModalContactos);
  if (modal) {
    modal.addEventListener("click", (evento) => {
      if (evento.target === modal) cerrarModalContactos();
    });
  }

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      cerrarModalContactos();
      if (guiaRespiracion) guiaRespiracion.cerrar();
    }
  });
}

function registrarServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Si el navegador no permite Service Workers (ej. HTTP en IP local), la app sigue funcionando igual.
    });
  }
}

async function inicializar() {
  // Carga en paralelo los 3 archivos JSON con respaldos de seguridad embebidos.
  const [datosRiesgo, datosPap, datosContactos] = await Promise.all([
    cargarJson("data/riesgo.json", obtenerReglasRiesgoRespaldo()),
    cargarJson("data/respuestas-pap.json", PAP_RESPALDO),
    cargarJson("data/contactos.json", CONTACTOS_RESPALDO)
  ]);

  renderizarContactos(datosContactos.grupos || CONTACTOS_RESPALDO.grupos);

  const prefs = leerPreferenciasGuardadas();
  const retomaLocal = Boolean(
    prefs && prefs.mayorEdad === true && prefs.consentimientoGuardado === true
  );
  repositorio = crearRepositorio(retomaLocal);

  controlador = new ChatController({
    repositorio,
    datosRiesgo,
    datosPap
  });
  guiaRespiracion = new BreathingGuide();

  conectarEventos();

  if (retomaLocal) {
    abrirSesionChat(true);
  } else {
    mostrarVista("vista-bienvenida");
  }

  registrarServiceWorker();
}

inicializar();
