// Motor conversacional PAP (Guía OMS y Manual ABCDE).
// Prioriza la escucha activa y la conversación reflexiva (Paso A).
// La técnica de respiración solo se ofrece al final tras conversar (turno 3+) o si el usuario la pide.

import { normalizarTexto } from "./riskDetector.js";

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function contieneTermino(textoNorm, terminoNorm) {
  if (!textoNorm || !terminoNorm) return false;
  const patron = new RegExp(`(?:^|\\s)${escaparRegex(terminoNorm)}(?:$|\\s)`);
  return patron.test(textoNorm);
}

const MAPA_CHIPS = {
  seguir_conversando: {
    etiqueta: "Seguir hablando",
    texto: "Quiero contar más sobre lo que siento"
  },
  desahogo_reflexion: {
    etiqueta: "Necesito desahogarme",
    texto: "Solo necesito desahogarme un poco sobre la universidad"
  },
  estres_examenes: {
    etiqueta: "Exámenes",
    texto: "Tengo estrés por mis exámenes"
  },
  sobrecarga_entregas: {
    etiqueta: "Entregas",
    texto: "Tengo muchas entregas acumuladas"
  },
  organizacion: {
    etiqueta: "Organizar tareas",
    texto: "Quiero organizar mis tareas por bloques"
  },
  pausa_activa: {
    etiqueta: "Pausa 5 min",
    texto: "Quiero hacer una pausa breve"
  },
  respiracion: {
    etiqueta: "Respiración (opcional)",
    texto: "Quiero probar la técnica de respiración"
  },
  mejoria: {
    etiqueta: "Me siento mejor",
    texto: "Gracias, me siento mejor"
  },
  ver_contactos: {
    etiqueta: "Contactos",
    accion: "ayuda"
  }
};

function construirChips(claves, fallbackChips) {
  if (!Array.isArray(claves) || claves.length === 0) {
    return fallbackChips;
  }
  const chips = claves.map((clave) => MAPA_CHIPS[clave]).filter(Boolean);
  return chips.length > 0 ? chips : fallbackChips;
}

function elegirVariacion(lista, indice) {
  if (!Array.isArray(lista) || lista.length === 0) return "";
  return lista[Math.abs(indice) % lista.length];
}

/**
 * Mantiene la respiración como último recurso opcional: solo se añade al final
 * de los chips cuando ya hubo al menos 3 turnos de conversación.
 */
function agregarRespiracionAlFinalSiAplica(clavesChips, turnosEscucha) {
  const resultado = Array.isArray(clavesChips) ? [...clavesChips] : [];
  if (turnosEscucha >= 3 && !resultado.includes("respiracion")) {
    resultado.push("respiracion");
  }
  return resultado;
}

/**
 * Distingue un mensaje libre conversacional de texto muy corto o sin sentido ("asdfgh").
 */
function pareceMensajeConversacional(textoNorm) {
  if (!textoNorm) return false;
  const palabras = textoNorm.split(" ").filter(Boolean);
  const tieneVocales = /[aeiou]/.test(textoNorm);
  return palabras.length >= 4 && tieneVocales;
}

/**
 * Clasifica el mensaje (ya libre de riesgo crítico) y genera una respuesta PAP segura:
 * 1. Fuera de alcance (diagnósticos, medicamentos, temas clínicos complejos).
 * 2. Técnica guiada solicitada explícitamente.
 * 3. Intenciones académicas y de charla reflexiva (con variaciones).
 * 4. Escucha profunda para mensajes libres de 4+ palabras.
 * 5. Reencuadre amable si no se comprende.
 */
export function generarRespuestaPAP(textoUsuario, datosPap, equivalencias = {}, contexto = {}) {
  const turnosEscucha = Number(contexto.turnosEscucha) || 0;

  const chipsBase = datosPap.chipsIniciales || [
    MAPA_CHIPS.estres_examenes,
    MAPA_CHIPS.sobrecarga_entregas,
    MAPA_CHIPS.desahogo_reflexion,
    MAPA_CHIPS.ver_contactos
  ];

  const textoNorm = normalizarTexto(textoUsuario, equivalencias);

  // Prioridad 1: Fuera de alcance
  const palabrasFuera = datosPap.fueraDeAlcance?.palabrasClave || [];
  for (const termino of palabrasFuera) {
    if (contieneTermino(textoNorm, normalizarTexto(termino, equivalencias))) {
      return {
        texto: datosPap.fueraDeAlcance.respuesta,
        pasos: [],
        cierre: "",
        tipo: "limite",
        estado: "FUERA_ALCANCE",
        mostrarBotonContactos: true,
        mostrarBotonRespiracion: false,
        chips: construirChips(["seguir_conversando", "ver_contactos"], chipsBase)
      };
    }
  }

  // Prioridad 2: Técnica PAP solicitada explícitamente
  const tecnicas = datosPap.tecnicas || {};
  for (const [idTecnica, tecnica] of Object.entries(tecnicas)) {
    const palabras = Array.isArray(tecnica.palabrasClave) ? tecnica.palabrasClave : [];
    for (const termino of palabras) {
      if (contieneTermino(textoNorm, normalizarTexto(termino, equivalencias))) {
        const otras = Object.keys(tecnicas).filter(
          (id) => id !== idTecnica && id !== "respiracion"
        );
        const claves = ["seguir_conversando", ...otras, "mejoria"];
        const clavesConResp =
          idTecnica === "respiracion"
            ? claves
            : agregarRespiracionAlFinalSiAplica(claves, turnosEscucha);

        return {
          texto: `${tecnica.nombre}: ${tecnica.intro}`,
          pasos: Array.isArray(tecnica.pasos) ? tecnica.pasos : [],
          cierre: tecnica.cierre || "",
          tipo: "bot",
          estado: "TECNICA_GUIADA",
          mostrarBotonContactos: false,
          mostrarBotonRespiracion: idTecnica === "respiracion",
          chips: construirChips(clavesConResp, chipsBase)
        };
      }
    }
  }

  // Prioridad 3: Intenciones académicas y de escucha/charla reflexiva
  const intenciones = Array.isArray(datosPap.intenciones) ? datosPap.intenciones : [];
  for (const intencion of intenciones) {
    const palabras = Array.isArray(intencion.palabrasClave) ? intencion.palabrasClave : [];
    for (const termino of palabras) {
      if (contieneTermino(textoNorm, normalizarTexto(termino, equivalencias))) {
        const textoRespuesta = Array.isArray(intencion.respuestasEmpaticas)
          ? elegirVariacion(intencion.respuestasEmpaticas, turnosEscucha)
          : intencion.respuestaEmpatica || "";
        const clavesChips = agregarRespiracionAlFinalSiAplica(
          intencion.opcionesSugeridas,
          turnosEscucha
        );

        return {
          texto: textoRespuesta,
          pasos: [],
          cierre: "",
          tipo: "bot",
          estado: "ESCUCHA_INICIAL",
          mostrarBotonContactos: false,
          mostrarBotonRespiracion: false,
          chips: construirChips(clavesChips, chipsBase)
        };
      }
    }
  }

  // Prioridad 4: Escucha profunda para mensajes libres conversacionales
  const escuchas = Array.isArray(datosPap.respuestasEscuchaProfunda)
    ? datosPap.respuestasEscuchaProfunda
    : [];
  if (pareceMensajeConversacional(textoNorm) && escuchas.length > 0) {
    const clavesChips = agregarRespiracionAlFinalSiAplica(
      ["seguir_conversando", "organizacion", "pausa_activa"],
      turnosEscucha
    );
    return {
      texto: elegirVariacion(escuchas, turnosEscucha),
      pasos: [],
      cierre: "",
      tipo: "bot",
      estado: "ESCUCHA_INICIAL",
      mostrarBotonContactos: false,
      mostrarBotonRespiracion: false,
      chips: construirChips(clavesChips, chipsBase)
    };
  }

  // Prioridad 5: Mensaje muy corto o no comprendido
  return {
    texto:
      datosPap.noComprendido?.respuesta ||
      "No estoy seguro de haber entendido del todo. Cuéntame con tus propias palabras qué tienes en mente.",
    pasos: [],
    cierre: "",
    tipo: "bot",
    estado: "ESCUCHA_INICIAL",
    mostrarBotonContactos: false,
    mostrarBotonRespiracion: false,
    chips: chipsBase
  };
}
