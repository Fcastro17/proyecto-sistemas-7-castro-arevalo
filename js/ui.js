// Módulo de interfaz (UI).
// Regla de seguridad obligatoria: NUNCA usar innerHTML con datos o mensajes.
// Usamos siempre document.createElement() + textContent para prevenir ataques XSS.

const IDS_VISTAS = ["vista-bienvenida", "vista-menor-edad", "vista-chat"];

/**
 * Muestra una sola vista principal y oculta las demás.
 */
export function mostrarVista(idVista) {
  for (const id of IDS_VISTAS) {
    const seccion = document.getElementById(id);
    if (seccion) {
      seccion.hidden = id !== idVista;
    }
  }
}

export function mostrarErrorBienvenida(texto) {
  const el = document.getElementById("error-bienvenida");
  if (!el) return;
  el.textContent = texto;
  el.hidden = false;
}

export function limpiarErrorBienvenida() {
  const el = document.getElementById("error-bienvenida");
  if (!el) return;
  el.textContent = "";
  el.hidden = true;
}

export function actualizarBadgeModo(textoModo) {
  const badge = document.getElementById("badge-modo");
  if (badge) {
    badge.textContent = textoModo;
  }
}

/**
 * Agrega una burbuja de mensaje al chat de forma segura (createElement + textContent).
 * Soporta mensajes normales, pasos numerados, avisos de límite y alertas de crisis.
 */
export function agregarMensaje(msg, callbacks = {}) {
  const lista = document.getElementById("lista-mensajes");
  if (!lista || !msg) return;

  const { emisor, tipo, titulo, texto, pasos, cierre, hora } = msg;
  const articulo = document.createElement("article");

  let claseTipo = "mensaje-bot";
  if (tipo === "crisis") {
    claseTipo = "mensaje-crisis";
  } else if (tipo === "limite") {
    claseTipo = "mensaje-limite";
  } else if (emisor === "usuario") {
    claseTipo = "mensaje-usuario";
  } else if (emisor === "sistema") {
    claseTipo = "mensaje-sistema";
  }
  articulo.className = `mensaje ${claseTipo}`;

  if (titulo) {
    const cabecera = document.createElement("strong");
    cabecera.className = "mensaje-titulo";
    cabecera.textContent = titulo;
    articulo.appendChild(cabecera);
  }

  const parrafo = document.createElement("p");
  parrafo.textContent = texto || "";
  articulo.appendChild(parrafo);

  if (Array.isArray(pasos) && pasos.length > 0) {
    const ol = document.createElement("ol");
    ol.className = "lista-pasos";
    for (const paso of pasos) {
      const li = document.createElement("li");
      li.textContent = paso;
      ol.appendChild(li);
    }
    articulo.appendChild(ol);
  }

  if (cierre) {
    const pCierre = document.createElement("p");
    pCierre.className = "mensaje-cierre";
    pCierre.textContent = cierre;
    articulo.appendChild(pCierre);
  }

  if (msg.mostrarBotonContactos || msg.mostrarBotonRespiracion || msg.mostrarBotonReiniciar) {
    const acciones = document.createElement("div");
    acciones.className = "acciones-mensaje";

    if (msg.mostrarBotonRespiracion) {
      const btnResp = document.createElement("button");
      btnResp.type = "button";
      btnResp.className = "btn-inline";
      btnResp.textContent = "Abrir guía visual de respiración";
      btnResp.addEventListener("click", () => {
        if (typeof callbacks.onAbrirRespiracion === "function") {
          callbacks.onAbrirRespiracion();
        }
      });
      acciones.appendChild(btnResp);
    }

    if (msg.mostrarBotonContactos) {
      const btnAyuda = document.createElement("button");
      btnAyuda.type = "button";
      btnAyuda.className = "btn-inline";
      btnAyuda.textContent = "Ver contactos de ayuda";
      btnAyuda.addEventListener("click", () => {
        if (typeof callbacks.onVerContactos === "function") {
          callbacks.onVerContactos();
        }
      });
      acciones.appendChild(btnAyuda);
    }

    if (msg.mostrarBotonReiniciar) {
      const btnReiniciar = document.createElement("button");
      btnReiniciar.type = "button";
      btnReiniciar.className = "btn-inline btn-inline-secundario";
      btnReiniciar.textContent = "Iniciar nueva conversación";
      btnReiniciar.addEventListener("click", () => {
        if (typeof callbacks.onReiniciar === "function") {
          callbacks.onReiniciar();
        }
      });
      acciones.appendChild(btnReiniciar);
    }

    articulo.appendChild(acciones);
  }

  if (hora) {
    const marcaHora = document.createElement("span");
    marcaHora.className = "mensaje-hora";
    marcaHora.textContent = hora;
    articulo.appendChild(marcaHora);
  }

  lista.appendChild(articulo);
  lista.scrollTop = lista.scrollHeight;
}

/**
 * Actualiza los botones de acceso rápido según el estado del chat.
 */
export function actualizarChips(listaChips) {
  const contenedor = document.getElementById("chips-rapidos");
  if (!contenedor || !Array.isArray(listaChips)) return;

  contenedor.replaceChildren();

  for (const item of listaChips) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = item.accion === "ayuda" ? "chip chip-ayuda" : "chip";
    boton.textContent = item.etiqueta;

    if (item.accion) {
      boton.dataset.accion = item.accion;
    } else if (item.texto) {
      boton.dataset.texto = item.texto;
    }

    contenedor.appendChild(boton);
  }
}

/**
 * Limpia todos los mensajes visibles en pantalla sin usar innerHTML.
 */
export function limpiarMensajesPantalla() {
  const lista = document.getElementById("lista-mensajes");
  if (lista) {
    lista.replaceChildren();
  }
}

/**
 * Dibuja los grupos y contactos de ayuda dentro del modal de forma segura.
 */
export function renderizarContactos(grupos) {
  const contenedor = document.getElementById("contenido-contactos");
  if (!contenedor) return;

  contenedor.replaceChildren();

  for (const grupo of grupos) {
    const seccion = document.createElement("section");
    seccion.className = "grupo-contacto";

    const titulo = document.createElement("h3");
    titulo.textContent = grupo.titulo;
    seccion.appendChild(titulo);

    for (const item of grupo.items) {
      const tarjeta = document.createElement("div");
      tarjeta.className = "item-contacto";

      const nombre = document.createElement("strong");
      nombre.textContent = item.nombre;
      tarjeta.appendChild(nombre);

      const canal = document.createElement("p");
      canal.textContent = `Contacto: ${item.canal}`;
      tarjeta.appendChild(canal);

      if (item.horario) {
        const horario = document.createElement("p");
        horario.textContent = `Horario: ${item.horario}`;
        tarjeta.appendChild(horario);
      }

      if (item.nota) {
        const nota = document.createElement("p");
        nota.textContent = item.nota;
        tarjeta.appendChild(nota);
      }

      seccion.appendChild(tarjeta);
    }

    contenedor.appendChild(seccion);
  }
}

export function abrirModalContactos() {
  const modal = document.getElementById("modal-contactos");
  if (modal) {
    modal.hidden = false;
    const btnCerrar = document.getElementById("btn-cerrar-modal");
    if (btnCerrar) btnCerrar.focus();
  }
}

export function cerrarModalContactos() {
  const modal = document.getElementById("modal-contactos");
  if (modal) {
    modal.hidden = true;
  }
}
