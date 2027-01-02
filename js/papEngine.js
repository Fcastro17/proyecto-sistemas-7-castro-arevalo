// Motor conversacional PAP (Guía OMS y Manual ABCDE).
// Solo se ejecuta cuando la Capa 1 (riskDetector.js) confirma que NO hay riesgo inmediato.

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
  respiracion: {
    etiqueta: "Respiración 4-4-6",
    texto: "Quiero probar la técnica de respiración"
  },
  pausa_activa: {
    etiqueta: "Pausa 5 min",
    texto: "Quiero hacer una pausa breve"
  },
  organizacion: {
    etiqueta: "Organizar tareas",
    texto: "Quiero organizar mis tareas por bloques"
  },
  estres_examenes: {
    etiqueta: "Exámenes",
    texto: "Tengo estrés por mis exámenes"
  },
  sobrecarga_entregas: {
    etiqueta: "Entregas",
    texto: "Tengo muchas entregas acumuladas"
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

/**
 * Clasifica el mensaje (ya libre de riesgo crítico) y genera una respuesta PAP segura:
 * 1. Fuera de alcance (diagnósticos, medicamentos, temas clínicos complejos).
 * 2. Técnica guiada solicitada directamente (respiración, pausa activa, organización).
 * 3. Intención académica o conversacional (escucha y validación empática).
 * 4. Reencuadre amable si no se comprende.
 */
export function generarRespuestaPAP(textoUsuario, datosPap, equivalencias = {}) {
  const chipsBase = datosPap.chipsIniciales || [
    MAPA_CHIPS.estres_examenes,
    MAPA_CHIPS.sobrecarga_entregas,
    MAPA_CHIPS.respiracion,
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
        chips: construirChips(["respiracion", "organizacion", "ver_contactos"], chipsBase)
      };
    }
  }

  // Prioridad 2: Técnica PAP guiada
  const tecnicas = datosPap.tecnicas || {};
  for (const [idTecnica, tecnica] of Object.entries(tecnicas)) {
    const palabras = Array.isArray(tecnica.palabrasClave) ? tecnica.palabrasClave : [];
    for (const termino of palabras) {
      if (contieneTermino(textoNorm, normalizarTexto(termino, equivalencias))) {
        const otras = Object.keys(tecnicas).filter((id) => id !== idTecnica);
        return {
          texto: `${tecnica.nombre}: ${tecnica.intro}`,
          pasos: Array.isArray(tecnica.pasos) ? tecnica.pasos : [],
          cierre: tecnica.cierre || "",
          tipo: "bot",
          estado: "TECNICA_GUIADA",
          mostrarBotonContactos: false,
          mostrarBotonRespiracion: idTecnica === "respiracion",
          chips: construirChips([...otras, "mejoria", "ver_contactos"], chipsBase)
        };
      }
    }
  }

  // Prioridad 3: Intenciones académicas y conversacionales
  const intenciones = Array.isArray(datosPap.intenciones) ? datosPap.intenciones : [];
  for (const intencion of intenciones) {
    const palabras = Array.isArray(intencion.palabrasClave) ? intencion.palabrasClave : [];
    for (const termino of palabras) {
      if (contieneTermino(textoNorm, normalizarTexto(termino, equivalencias))) {
        return {
          texto: intencion.respuestaEmpatica,
          pasos: [],
          cierre: "",
          tipo: "bot",
          estado: "ESCUCHA_INICIAL",
          mostrarBotonContactos: false,
          chips: construirChips(intencion.opcionesSugeridas, chipsBase)
        };
      }
    }
  }

  // Prioridad 4: Mensaje no comprendido
  return {
    texto:
      datosPap.noComprendido?.respuesta ||
      "No estoy seguro de haber entendido. ¿Cuál de estas opciones se parece más a lo que necesitas?",
    pasos: [],
    cierre: "",
    tipo: "bot",
    estado: "ESCUCHA_INICIAL",
    mostrarBotonContactos: false,
    chips: chipsBase
  };
}
