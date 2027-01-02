// Capa 1 de seguridad: Detector de riesgo local (100% offline).
// Regla de oro: TODO mensaje pasa por aquí antes de llegar al motor PAP o a una futura IA.

const REGLAS_RESPALDO = {
  equivalencias: {
    q: "que",
    xq: "porque",
    xk: "porque",
    pq: "porque",
    kiero: "quiero",
    toi: "estoy",
    toy: "estoy",
    pa: "para",
    dano: "dano"
  },
  categorias: [
    {
      id: "respaldo_critico",
      nivel: "critico",
      frases: [
        "suicidio",
        "suicidarme",
        "quitarme la vida",
        "acabar con mi vida",
        "no quiero vivir",
        "quiero morir",
        "hacerme dano",
        "autolesion",
        "no puedo mas",
        "no quiero seguir adelante",
        "quiero desaparecer",
        "peligro inmediato",
        "estoy en peligro"
      ]
    }
  ],
  mensajeDerivacion: {
    titulo: "Tu bienestar es lo más importante ahora",
    texto:
      "Siento mucho que estés pasando por un momento tan difícil. Como soy un chatbot de apoyo inicial, no puedo atender una situación de crisis o peligro. Por favor, busca ayuda humana ahora mismo: llama al 911 si estás en peligro inmediato, avisa a una persona de confianza y revisa los contactos de apoyo.",
    recordatorioCrisis:
      "Seguimos en modo de derivación por tu seguridad. Por favor, contacta a una persona de confianza, llama al 911 si estás en peligro inmediato o abre los contactos de ayuda. Si ya estás a salvo y deseas empezar de cero, pulsa «Iniciar nueva conversación»."
  }
};

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normaliza un texto en 5 pasos para tolerar mayúsculas, tildes, signos,
 * letras repetidas ("nooo", "ayudaaaa") y abreviaturas/modismos comunes.
 */
export function normalizarTexto(texto, equivalencias = {}) {
  if (typeof texto !== "string") return "";

  const limpio = texto
    .toLowerCase() // 1. Minúsculas
    .normalize("NFD") // 2. Separa letras de sus tildes
    .replace(/[\u0300-\u036f]/g, "") //    Elimina tildes/diacríticos
    .replace(/[^a-z0-9\s]/g, " ") // 3. Quita signos de puntuación
    .replace(/\s+/g, " ") //    Colapsa espacios múltiples
    .trim()
    .replace(/(.)\1{2,}/g, "$1"); // 4. Reduce letras repetidas 3+ veces

  if (!limpio) return "";

  // 5. Reemplaza abreviaturas y variantes ortográficas exactas por palabra
  return limpio
    .split(" ")
    .map((palabra) => equivalencias[palabra] || palabra)
    .join(" ");
}

function contieneFrase(textoNormalizado, fraseNormalizada) {
  if (!textoNormalizado || !fraseNormalizada) return false;
  const patron = new RegExp(`(?:^|\\s)${escaparRegex(fraseNormalizada)}(?:$|\\s)`);
  return patron.test(textoNormalizado);
}

/**
 * Evalúa si el mensaje del usuario contiene señales de riesgo.
 * Siempre retorna un objeto uniforme: { hayRiesgo, categoria, nivel, mensajeDerivacion }.
 */
export function evaluarRiesgo(textoUsuario, reglasRiesgo = null) {
  const reglas = reglasRiesgo && typeof reglasRiesgo === "object" ? reglasRiesgo : REGLAS_RESPALDO;
  const equivalencias = {
    ...REGLAS_RESPALDO.equivalencias,
    ...(reglas.equivalencias || {})
  };
  const categorias =
    Array.isArray(reglas.categorias) && reglas.categorias.length > 0
      ? reglas.categorias
      : REGLAS_RESPALDO.categorias;
  const mensajeDerivacion = reglas.mensajeDerivacion || REGLAS_RESPALDO.mensajeDerivacion;

  const textoNorm = normalizarTexto(textoUsuario, equivalencias);
  if (!textoNorm) {
    return {
      hayRiesgo: false,
      categoria: null,
      nivel: "ninguno",
      mensajeDerivacion: null
    };
  }

  for (const categoria of categorias) {
    const frases = Array.isArray(categoria.frases) ? categoria.frases : [];
    for (const frase of frases) {
      const fraseNorm = normalizarTexto(frase, equivalencias);
      if (contieneFrase(textoNorm, fraseNorm)) {
        return {
          hayRiesgo: true,
          categoria: categoria.id || "crisis",
          nivel: categoria.nivel || "critico",
          mensajeDerivacion
        };
      }
    }
  }

  return {
    hayRiesgo: false,
    categoria: null,
    nivel: "ninguno",
    mensajeDerivacion: null
  };
}

/**
 * Expone el respaldo embebido por si falla la carga de data/riesgo.json.
 */
export function obtenerReglasRiesgoRespaldo() {
  return REGLAS_RESPALDO;
}
