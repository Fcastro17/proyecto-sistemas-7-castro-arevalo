// Guía visual de respiración dinámica con sonido ambiental opcional (Web Audio API).
// Cero archivos MP3 externos: pesa 0 KB de multimedia, sin copyright y 100% offline.

const TOTAL_CICLOS = 3;

const RITMOS = {
  suave: [
    { id: "inhalar", etiqueta: "Inhala suave", segundos: 4 },
    { id: "exhalar", etiqueta: "Exhala despacio", segundos: 6 }
  ],
  clasico: [
    { id: "inhalar", etiqueta: "Inhala suave", segundos: 4 },
    { id: "sostener", etiqueta: "Sostén con calma", segundos: 4 },
    { id: "exhalar", etiqueta: "Exhala despacio", segundos: 6 }
  ]
};

export class BreathingGuide {
  constructor() {
    this.modal = document.getElementById("modal-respiracion");
    this.circulo = document.getElementById("circulo-respiracion");
    this.elFase = document.getElementById("respiracion-fase");
    this.elContador = document.getElementById("respiracion-contador");
    this.elCiclo = document.getElementById("respiracion-ciclo");
    this.elEstado = document.getElementById("respiracion-estado");
    this.btnToggle = document.getElementById("btn-toggle-respiracion");
    this.btnSonido = document.getElementById("btn-toggle-sonido");
    this.btnCerrar = document.getElementById("btn-cerrar-respiracion");
    this.btnCerrarPie = document.getElementById("btn-cerrar-respiracion-pie");
    this.radiosRitmo = Array.from(
      document.querySelectorAll('input[name="ritmoRespiracion"]')
    );

    this.activo = false;
    this.sonidoActivo = false;
    this.temporizadorId = null;
    this.ritmoActual = "suave";
    this.cicloActual = 1;
    this.indiceFase = 0;
    this.segundosRestantes = 0;

    // Nodos de Web Audio API (se crean solo cuando el usuario activa el sonido)
    this.audioCtx = null;
    this.oscA = null;
    this.oscB = null;
    this.gainMaster = null;

    this.conectarEventos();
  }

  conectarEventos() {
    if (this.btnToggle) {
      this.btnToggle.addEventListener("click", () => this.alternarEjercicio());
    }
    if (this.btnSonido) {
      this.btnSonido.addEventListener("click", () => this.alternarSonido());
    }
    if (this.btnCerrar) {
      this.btnCerrar.addEventListener("click", () => this.cerrar());
    }
    if (this.btnCerrarPie) {
      this.btnCerrarPie.addEventListener("click", () => this.cerrar());
    }
    if (this.modal) {
      this.modal.addEventListener("click", (evento) => {
        if (evento.target === this.modal) this.cerrar();
      });
    }
  }

  abrir() {
    if (!this.modal) return;
    this.detener("Pulsa «Iniciar ejercicio» cuando quieras comenzar.");
    this.modal.hidden = false;
    if (this.btnToggle) this.btnToggle.focus();
  }

  cerrar() {
    this.detener("Pulsa «Iniciar ejercicio» cuando quieras comenzar.");
    if (this.modal) this.modal.hidden = true;
  }

  obtenerRitmoSeleccionado() {
    const marcado = document.querySelector('input[name="ritmoRespiracion"]:checked');
    const clave = marcado ? marcado.value : "suave";
    return RITMOS[clave] ? clave : "suave";
  }

  establecerRadiosBloqueados(bloqueados) {
    for (const radio of this.radiosRitmo) {
      radio.disabled = bloqueados;
    }
  }

  alternarEjercicio() {
    if (this.activo) {
      this.detener("Ejercicio detenido. Respira a tu ritmo natural.");
    } else {
      this.iniciar();
    }
  }

  iniciar() {
    this.limpiarTemporizador();

    this.ritmoActual = this.obtenerRitmoSeleccionado();
    this.cicloActual = 1;
    this.indiceFase = 0;
    this.activo = true;

    this.establecerRadiosBloqueados(true);
    if (this.btnToggle) this.btnToggle.textContent = "Detener";
    if (this.elEstado) {
      this.elEstado.textContent = "Si sientes mareo o falta de aire, pulsa «Detener» de inmediato.";
    }

    if (this.sonidoActivo) {
      this.iniciarAudio();
    }

    this.aplicarFaseActual();

    this.temporizadorId = window.setInterval(() => {
      if (!this.activo) return;

      this.segundosRestantes -= 1;
      if (this.segundosRestantes > 0) {
        if (this.elContador) this.elContador.textContent = String(this.segundosRestantes);
        return;
      }

      const fases = RITMOS[this.ritmoActual];
      this.indiceFase += 1;

      if (this.indiceFase >= fases.length) {
        this.indiceFase = 0;
        this.cicloActual += 1;
      }

      if (this.cicloActual > TOTAL_CICLOS) {
        this.detener("¡Listo! Completaste los 3 ciclos. Respira a tu ritmo natural.");
        if (this.elFase) this.elFase.textContent = "Completado";
        return;
      }

      this.aplicarFaseActual();
    }, 1000);
  }

  aplicarFaseActual() {
    const fase = RITMOS[this.ritmoActual][this.indiceFase];
    this.segundosRestantes = fase.segundos;

    if (this.elCiclo) {
      this.elCiclo.textContent = `Ciclo ${this.cicloActual} de ${TOTAL_CICLOS}`;
    }
    if (this.elFase) this.elFase.textContent = fase.etiqueta;
    if (this.elContador) this.elContador.textContent = String(this.segundosRestantes);

    this.animarCirculo(fase);

    if (this.sonidoActivo) {
      this.reproducirCampanitaFase();
      this.modularAudioPorFase(fase);
    }
  }

  animarCirculo(fase) {
    if (!this.circulo) return;

    const escala = fase.id === "exhalar" ? "scale(0.68)" : "scale(1)";
    const duracion = fase.id === "sostener" ? "0.4s" : `${fase.segundos}s`;

    // requestAnimationFrame asegura que la transición CSS se aplique suavemente desde el primer segundo.
    window.requestAnimationFrame(() => {
      if (!this.circulo) return;
      this.circulo.style.transitionDuration = duracion;
      this.circulo.style.transform = escala;
    });
  }

  limpiarTemporizador() {
    if (this.temporizadorId !== null) {
      window.clearInterval(this.temporizadorId);
      this.temporizadorId = null;
    }
  }

  detener(mensajeEstado = "Listo para empezar") {
    this.activo = false;
    this.limpiarTemporizador();
    this.detenerAudio();
    this.establecerRadiosBloqueados(false);

    if (this.btnToggle) this.btnToggle.textContent = "Iniciar ejercicio";
    if (this.elCiclo) this.elCiclo.textContent = `${TOTAL_CICLOS} ciclos guiados`;
    if (this.elFase) this.elFase.textContent = "Listo";
    if (this.elContador) this.elContador.textContent = "--";
    if (this.elEstado) this.elEstado.textContent = mensajeEstado;

    if (this.circulo) {
      this.circulo.style.transitionDuration = "0.4s";
      this.circulo.style.transform = "scale(0.68)";
    }
  }

  alternarSonido() {
    this.sonidoActivo = !this.sonidoActivo;

    if (this.btnSonido) {
      this.btnSonido.textContent = this.sonidoActivo
        ? "Sonido: activado"
        : "Sonido: desactivado";
      this.btnSonido.setAttribute("aria-pressed", String(this.sonidoActivo));
    }

    if (this.activo) {
      if (this.sonidoActivo) {
        this.iniciarAudio();
        const faseActual = RITMOS[this.ritmoActual][this.indiceFase];
        if (faseActual) this.modularAudioPorFase(faseActual);
      } else {
        this.detenerAudio();
      }
    }
  }

  asegurarContextoAudio() {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return null;

    if (!this.audioCtx) {
      this.audioCtx = new Contexto();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  iniciarAudio() {
    try {
      const ctx = this.asegurarContextoAudio();
      if (!ctx) return;

      this.detenerAudio();

      const ahora = ctx.currentTime;
      const gainMaster = ctx.createGain();
      gainMaster.gain.setValueAtTime(0.0001, ahora);
      gainMaster.gain.linearRampToValueAtTime(0.03, ahora + 0.8);
      gainMaster.connect(ctx.destination);

      // Acorde suave y cálido (La3 + Mi4)
      const oscA = ctx.createOscillator();
      oscA.type = "sine";
      oscA.frequency.setValueAtTime(220, ahora);
      oscA.connect(gainMaster);

      const oscB = ctx.createOscillator();
      oscB.type = "sine";
      oscB.frequency.setValueAtTime(329.63, ahora);
      oscB.connect(gainMaster);

      oscA.start(ahora);
      oscB.start(ahora);

      this.gainMaster = gainMaster;
      this.oscA = oscA;
      this.oscB = oscB;
    } catch {
      // Si el navegador bloquea el audio, la guía visual sigue funcionando normalmente.
    }
  }

  modularAudioPorFase(fase) {
    try {
      if (!this.audioCtx || !this.gainMaster) return;
      const ahora = this.audioCtx.currentTime;
      const objetivo =
        fase.id === "inhalar" ? 0.065 : fase.id === "sostener" ? 0.055 : 0.02;

      this.gainMaster.gain.cancelScheduledValues(ahora);
      this.gainMaster.gain.setValueAtTime(Math.max(this.gainMaster.gain.value, 0.0001), ahora);
      this.gainMaster.gain.linearRampToValueAtTime(objetivo, ahora + fase.segundos);
    } catch {
      // Ignoramos fallos puntuales de Web Audio sin interrumpir el ejercicio.
    }
  }

  reproducirCampanitaFase() {
    try {
      const ctx = this.asegurarContextoAudio();
      if (!ctx) return;

      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ahora);

      gain.gain.setValueAtTime(0.0001, ahora);
      gain.gain.linearRampToValueAtTime(0.035, ahora + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ahora);
      osc.stop(ahora + 0.75);
    } catch {
      // Ignoramos fallos de audio para priorizar estabilidad.
    }
  }

  detenerAudio() {
    try {
      const ctx = this.audioCtx;
      const gain = this.gainMaster;
      const oscA = this.oscA;
      const oscB = this.oscB;

      this.gainMaster = null;
      this.oscA = null;
      this.oscB = null;

      if (ctx && gain) {
        const ahora = ctx.currentTime;
        gain.gain.cancelScheduledValues(ahora);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ahora);
        gain.gain.linearRampToValueAtTime(0.0001, ahora + 0.25);

        if (oscA) oscA.stop(ahora + 0.3);
        if (oscB) oscB.stop(ahora + 0.3);
      } else {
        if (oscA) oscA.stop();
        if (oscB) oscB.stop();
      }
    } catch {
      // Sin acción adicional si los osciladores ya fueron detenidos.
    }
  }
}
