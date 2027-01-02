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
 * Agrega una burbuja de mensaje al chat de forma segura (textContent).
 */
export function agregarMensaje({ emisor, texto, hora }) {
  const lista = document.getElementById("lista-mensajes");
  if (!lista) return;

  const articulo = document.createElement("article");
  const claseEmisor =
    emisor === "usuario"
      ? "mensaje-usuario"
      : emisor === "sistema"
      ? "mensaje-sistema"
      : "mensaje-bot";
  articulo.className = `mensaje ${claseEmisor}`;

  const parrafo = document.createElement("p");
  parrafo.textContent = texto;
  articulo.appendChild(parrafo);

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
