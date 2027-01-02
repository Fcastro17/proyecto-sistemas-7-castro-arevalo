// Punto de entrada de la aplicación (Incremento 1: v0.3-chat-base).
// En el Incremento 2 conectaremos aquí riskDetector.js (Capa 1), papEngine.js y los archivos data/*.json.

import {
  crearRepositorio,
  leerPreferenciasGuardadas,
  limpiarTodoLocalStorage
} from "./storageRepository.js";
import {
  mostrarVista,
  mostrarErrorBienvenida,
  limpiarErrorBienvenida,
  actualizarBadgeModo,
  agregarMensaje,
  limpiarMensajesPantalla,
  renderizarContactos,
  abrirModalContactos,
  cerrarModalContactos
} from "./ui.js";

// Contactos preliminares solo para el Incremento 1 (en el Incremento 2 vivirán en data/contactos.json).
const CONTACTOS_PRELIMINARES = [
  {
    titulo: "Emergencia inmediata (24/7)",
    items: [
      {
        nombre: "VEN 911",
        canal: "911",
        horario: "24 horas, todos los días",
        nota: "Complementar siempre avisando a una persona de confianza."
      }
    ]
  },
  {
    titulo: "Líneas y fundaciones nacionales (Venezuela)",
    items: [
      {
        nombre: "Línea de Ayuda Psicológica (LAPSI) - FPV",
        canal: "+58 424-290-7338",
        horario: "Vie–dom, 8:00 a. m. – 8:00 p. m.",
        nota: "Gratuita (solo costo de llamada)."
      },
      {
        nombre: "Psicólogos Sin Fronteras Venezuela (PSF-V)",
        canal: "(0414) 285-1782 / (0412) 550-7600 / (0424) 292-5604",
        horario: "Confirmar horario vigente",
        nota: "Asistencia psicosocial y PAP gratuitos. IG: @psfvenezuela."
      },
      {
        nombre: "Primeros Auxilios Psicológicos - UCAB",
        canal: "(0414) 121-7882 / (0424) 172-3981",
        horario: "Confirmar horario vigente",
        nota: "Telefónico gratuito, anónimo y confidencial."
      },
      {
        nombre: "Aquí Estoy Chat",
        canal: "WhatsApp vía aquiestoy.chat",
        horario: "Mensajería en español",
        nota: "Acompañamiento emocional gratuito y anónimo."
      },
      {
        nombre: "0800-MUJERES (INAMUJER)",
        canal: "0800-685-3737",
        horario: "24/7",
        nota: "Atención telefónica especializada para mujeres."
      }
    ]
  },
  {
    titulo: "Referencia local (Coro / Estado Falcón)",
    items: [
      {
        nombre: 'Hospital Universitario de Coro "Dr. Alfredo Van Grieken"',
        canal: "(0268) 251-6433",
        horario: "Emergencia 24 h (confirmar consulta externa)",
        nota: "Av. El Tenis con Av. Santa Rosa, Coro."
      },
      {
        nombre: "Colegio de Psicólogos del Estado Falcón (FPV)",
        canal: "+58 424-649-8831 / comitedepsicologiafalcon@gmail.com",
        horario: "Confirmar horario",
        nota: "Enlace con psicólogos federados en Falcón. IG: @psicofalcongremio."
      }
    ]
  }
];

const MENSAJE_BIENVENIDA_CHAT =
  "Hola. Soy un chatbot de apoyo inicial en Primeros Auxilios Psicológicos (no soy un terapeuta). En esta versión base (Incremento 1) ya puedes probar la interfaz y el guardado opcional. ¿Qué tienes en mente hoy?";

const RESPUESTA_PROVISIONAL =
  "Gracias por escribir. Esta es la versión base del chat (Incremento 1): en el siguiente incremento activaremos el detector de riesgo local y las técnicas guiadas PAP. Si necesitas apoyo humano en este momento, pulsa el botón «Ayuda» arriba para ver los contactos.";

// Estado interno del módulo
let repositorio = crearRepositorio(false);
let mensajes = [];

function obtenerHoraActual() {
  return new Date().toLocaleTimeString("es-VE", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function registrarMensaje(emisor, texto, persistir = true) {
  const nuevo = {
    emisor,
    texto,
    hora: obtenerHoraActual()
  };
  mensajes.push(nuevo);
  agregarMensaje(nuevo);
  if (persistir) {
    repositorio.guardarHistorial(mensajes);
  }
}

function abrirSesionChat(cargarGuardados = false) {
  actualizarBadgeModo(repositorio.obtenerNombreModo());
  limpiarMensajesPantalla();
  mostrarVista("vista-chat");

  if (cargarGuardados) {
    const previos = repositorio.leerHistorial();
    if (previos.length > 0) {
      mensajes = previos;
      for (const msg of mensajes) {
        agregarMensaje(msg);
      }
      return;
    }
  }

  mensajes = [];
  registrarMensaje("bot", MENSAJE_BIENVENIDA_CHAT, false);
}

function procesarEnvioMensaje(textoCrudo) {
  const texto = textoCrudo.trim();
  if (!texto) return;

  registrarMensaje("usuario", texto, true);
  // Respuesta provisional segura del Incremento 1 (se reemplaza en Incremento 2).
  registrarMensaje("bot", RESPUESTA_PROVISIONAL, true);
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

  if (conConsentimiento) {
    repositorio.guardarPreferencias({
      mayorEdad: true,
      consentimientoGuardado: true
    });
  } else {
    // Asegura que no queden mensajes viejos guardados si el usuario elige no guardar.
    limpiarTodoLocalStorage();
  }

  abrirSesionChat(conConsentimiento);
}

function manejarBorrarHistorial() {
  repositorio.borrarHistorial();
  limpiarTodoLocalStorage();
  mensajes = [];
  limpiarMensajesPantalla();

  // Mostramos confirmación y bienvenida sin volver a escribir en localStorage.
  agregarMensaje({
    emisor: "sistema",
    texto: "Historial borrado de este dispositivo."
  });
  agregarMensaje({
    emisor: "bot",
    texto: MENSAJE_BIENVENIDA_CHAT,
    hora: obtenerHoraActual()
  });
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
    if (evento.key === "Escape") cerrarModalContactos();
  });
}

function inicializar() {
  renderizarContactos(CONTACTOS_PRELIMINARES);
  conectarEventos();

  const prefs = leerPreferenciasGuardadas();
  if (prefs && prefs.mayorEdad === true && prefs.consentimientoGuardado === true) {
    repositorio = crearRepositorio(true);
    abrirSesionChat(true);
  } else {
    mostrarVista("vista-bienvenida");
  }
}

inicializar();
