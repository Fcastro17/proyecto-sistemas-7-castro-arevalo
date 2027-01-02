// Patrón Repository: aísla el lugar donde se guardan los datos.
// Así, el resto del chatbot no sabe si guarda en RAM, en localStorage o (en v1.1) en la nube.

const CLAVE_HISTORIAL = "pap_chatbot_v1_historial";
const CLAVE_PREFERENCIAS = "pap_chatbot_v1_preferencias";

/**
 * Adaptador temporal en memoria RAM.
 * Se usa cuando el usuario NO autoriza guardar el historial en el dispositivo.
 * Al recargar o cerrar la pestaña, no queda ningún rastro.
 */
export class MemoryStorageAdapter {
  constructor() {
    this.historial = [];
    this.preferencias = null;
  }

  guardarHistorial(mensajes) {
    this.historial = Array.isArray(mensajes) ? [...mensajes] : [];
  }

  leerHistorial() {
    return [...this.historial];
  }

  borrarHistorial() {
    this.historial = [];
  }

  guardarPreferencias(prefs) {
    this.preferencias = prefs ? { ...prefs } : null;
  }

  leerPreferencias() {
    return this.preferencias ? { ...this.preferencias } : null;
  }

  obtenerNombreModo() {
    return "Solo sesión";
  }
}

/**
 * Adaptador persistente local (Opción A del MVP).
 * Se usa únicamente cuando el usuario da consentimiento explícito.
 */
export class LocalStorageAdapter {
  guardarHistorial(mensajes) {
    try {
      const lista = Array.isArray(mensajes) ? mensajes : [];
      window.localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(lista));
    } catch {
      // Si el navegador bloquea el almacenamiento o está lleno, evitamos que la app se caiga.
    }
  }

  leerHistorial() {
    try {
      const crudo = window.localStorage.getItem(CLAVE_HISTORIAL);
      if (!crudo) return [];
      const parsed = JSON.parse(crudo);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  borrarHistorial() {
    try {
      window.localStorage.removeItem(CLAVE_HISTORIAL);
    } catch {
      // Sin acción adicional si el navegador impide acceder a localStorage.
    }
  }

  guardarPreferencias(prefs) {
    try {
      window.localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(prefs));
    } catch {
      // Sin acción adicional si el almacenamiento no está disponible.
    }
  }

  leerPreferencias() {
    try {
      const crudo = window.localStorage.getItem(CLAVE_PREFERENCIAS);
      return crudo ? JSON.parse(crudo) : null;
    } catch {
      return null;
    }
  }

  obtenerNombreModo() {
    return "Guardado local";
  }
}

/**
 * Fábrica que entrega el adaptador adecuado según el consentimiento del estudiante.
 */
export function crearRepositorio(conConsentimiento) {
  return conConsentimiento === true
    ? new LocalStorageAdapter()
    : new MemoryStorageAdapter();
}

/**
 * Consulta si existe una preferencia previa guardada en localStorage
 * (solo ocurre si en una sesión anterior el usuario dio consentimiento explícito).
 */
export function leerPreferenciasGuardadas() {
  try {
    const crudo = window.localStorage.getItem(CLAVE_PREFERENCIAS);
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

/**
 * Garantía extra de borrado: elimina el historial de localStorage
 * independientemente del adaptador activo.
 */
export function limpiarTodoLocalStorage() {
  try {
    window.localStorage.removeItem(CLAVE_HISTORIAL);
  } catch {
    // Sin acción adicional si el almacenamiento no está disponible.
  }
}
