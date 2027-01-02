// Guía visual de respiración dinámica con notas suaves opcionales (Web Audio API).
// Sin vibración continua ni archivos MP3 externos: 0 KB multimedia y 100% offline.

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

    // Contexto, brisa suave (ruido rosa filtrado) y notas activas de Web Audio API
    this.audioCtx = null;
    this.fuenteBrisa = null;
    this.filtroBrisa = null;
    this.gananciaBrisa = null;
    this.bufferRuidoRosa = null;
    this.nodosAudioActivos = [];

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
      this.asegurarContextoAudio();
      this.iniciarBrisa();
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
      this.reproducirGuiaSonoraFase(fase);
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

    if (this.sonidoActivo) {
      this.asegurarContextoAudio();
      if (this.activo) {
        this.iniciarBrisa();
        const faseActual = RITMOS[this.ritmoActual][this.indiceFase];
        if (faseActual) this.reproducirGuiaSonoraFase(faseActual);
      } else {
        // Nota suave de confirmación para desbloquear AudioContext y comprobar volumen.
        this.reproducirNotaSuave(523.25, 0.02, 0.7, 0.14);
      }
    } else {
      this.detenerAudio();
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

  /**
   * Reproduce una nota cálida tipo arpa/campana suave con entrada lenta (0.15 s)
   * y desvanecimiento largo, sin vibración ni golpe brusco al comenzar.
   */
  reproducirNotaSuave(frecuencia, retardoSeg, duracionSeg, volumen) {
    try {
      const ctx = this.asegurarContextoAudio();
      if (!ctx) return;

      const programar = () => {
        if (!this.sonidoActivo) return;
        const inicio = ctx.currentTime + retardoSeg;
        const fin = inicio + duracionSeg;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(frecuencia, inicio);

        gain.gain.setValueAtTime(0.0001, inicio);
        gain.gain.linearRampToValueAtTime(volumen, inicio + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, fin);

        osc.connect(gain);
        gain.connect(ctx.destination);

        const registro = { osc, gain };
        this.nodosAudioActivos.push(registro);

        osc.onended = () => {
          this.nodosAudioActivos = this.nodosAudioActivos.filter((item) => item !== registro);
        };

        osc.start(inicio);
        osc.stop(fin + 0.05);
      };

      if (ctx.state === "running") {
        programar();
      } else {
        ctx.resume().then(programar).catch(() => {});
      }
    } catch {
      // Si el navegador bloquea el audio, la guía visual sigue funcionando normalmente.
    }
  }

  /**
   * Genera una sola vez un buffer mono de 4 s con ruido rosa suave
   * (filtro de Paul Kellet) con fundido en extremos para un ciclo sin clics.
   */
  obtenerBufferRuidoRosa(ctx) {
    if (this.bufferRuidoRosa) return this.bufferRuidoRosa;

    const duracionSeg = 4;
    const totalMuestras = ctx.sampleRate * duracionSeg;
    const buffer = ctx.createBuffer(1, totalMuestras, ctx.sampleRate);
    const salida = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < totalMuestras; i += 1) {
      const blanco = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + blanco * 0.0555179;
      b1 = 0.99332 * b1 + blanco * 0.0750759;
      b2 = 0.969 * b2 + blanco * 0.153852;
      b3 = 0.8665 * b3 + blanco * 0.3104856;
      b4 = 0.55 * b4 + blanco * 0.5329522;
      b5 = -0.7616 * b5 - blanco * 0.016898;
      salida[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + blanco * 0.5362) * 0.11;
      b6 = blanco * 0.115926;
    }

    // Fundido corto al inicio y final para suavizar la repetición del bucle.
    const muestrasFade = Math.min(400, Math.floor(totalMuestras / 10));
    for (let i = 0; i < muestrasFade; i += 1) {
      const factor = i / muestrasFade;
      salida[i] *= factor;
      salida[totalMuestras - 1 - i] *= factor;
    }

    this.bufferRuidoRosa = buffer;
    return buffer;
  }

  /**
   * Inicia una brisa/ola suave continua (ruido rosa + filtro pasa-bajos)
   * partiendo de silencio absoluto (0.0001) para evitar entradas bruscas.
   */
  iniciarBrisa() {
    try {
      const ctx = this.asegurarContextoAudio();
      if (!ctx || this.fuenteBrisa) return;

      const arrancar = () => {
        if (!this.sonidoActivo || !this.activo || this.fuenteBrisa) return;

        const fuente = ctx.createBufferSource();
        fuente.buffer = this.obtenerBufferRuidoRosa(ctx);
        fuente.loop = true;

        const filtro = ctx.createBiquadFilter();
        filtro.type = "lowpass";
        filtro.frequency.setValueAtTime(240, ctx.currentTime);
        filtro.Q.setValueAtTime(0.7, ctx.currentTime);

        const ganancia = ctx.createGain();
        const ahora = ctx.currentTime;
        ganancia.gain.setValueAtTime(0.0001, ahora);
        ganancia.gain.linearRampToValueAtTime(0.05, ahora + 1.0);

        fuente.connect(filtro);
        filtro.connect(ganancia);
        ganancia.connect(ctx.destination);
        fuente.start(ahora);

        this.fuenteBrisa = fuente;
        this.filtroBrisa = filtro;
        this.gananciaBrisa = ganancia;
      };

      if (ctx.state === "running") {
        arrancar();
      } else {
        ctx.resume().then(arrancar).catch(() => {});
      }
    } catch {
      // Si el navegador bloquea el audio, la guía visual sigue funcionando normalmente.
    }
  }

  /**
   * Sube y baja suavemente el filtro y volumen de la brisa junto con el círculo.
   */
  modularBrisaPorFase(fase) {
    try {
      if (!this.audioCtx || !this.filtroBrisa || !this.gananciaBrisa) return;
      const ahora = this.audioCtx.currentTime;

      let freqObjetivo = 220;
      let gainObjetivo = 0.045;
      let duracion = fase.segundos;

      if (fase.id === "inhalar") {
        freqObjetivo = 780;
        gainObjetivo = 0.2;
      } else if (fase.id === "sostener") {
        freqObjetivo = 620;
        gainObjetivo = 0.14;
        duracion = 0.6;
      }

      this.filtroBrisa.frequency.cancelScheduledValues(ahora);
      this.filtroBrisa.frequency.setValueAtTime(
        Math.max(this.filtroBrisa.frequency.value, 120),
        ahora
      );
      this.filtroBrisa.frequency.linearRampToValueAtTime(freqObjetivo, ahora + duracion);

      this.gananciaBrisa.gain.cancelScheduledValues(ahora);
      this.gananciaBrisa.gain.setValueAtTime(
        Math.max(this.gananciaBrisa.gain.value, 0.0001),
        ahora
      );
      this.gananciaBrisa.gain.linearRampToValueAtTime(gainObjetivo, ahora + duracion);
    } catch {
      // Ignoramos fallos puntuales de Web Audio sin interrumpir el ejercicio.
    }
  }

  /**
   * Guía sonora por fase: brisa continua sincronizada + toque sutil al cambiar de fase.
   */
  reproducirGuiaSonoraFase(fase) {
    this.detenerNotasActivas();

    if (!this.fuenteBrisa) {
      this.iniciarBrisa();
    }
    this.modularBrisaPorFase(fase);

    if (fase.id === "inhalar") {
      this.reproducirNotaSuave(392.0, 0.05, 1.1, 0.09); // Sol4 tenue
      return;
    }

    if (fase.id === "sostener") {
      this.reproducirNotaSuave(587.33, 0.05, 1.1, 0.06); // Re5 muy tenue
      return;
    }

    // exhalar
    this.reproducirNotaSuave(329.63, 0.05, 1.1, 0.08); // Mi4 tenue
  }

  detenerNotasActivas() {
    const ctx = this.audioCtx;
    const pendientes = this.nodosAudioActivos;
    this.nodosAudioActivos = [];

    for (const { osc, gain } of pendientes) {
      try {
        if (ctx) {
          const ahora = ctx.currentTime;
          gain.gain.cancelScheduledValues(ahora);
          gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ahora);
          gain.gain.linearRampToValueAtTime(0.0001, ahora + 0.12);
          osc.stop(ahora + 0.15);
        } else {
          osc.stop();
        }
      } catch {
        // Sin acción adicional si la nota ya había finalizado.
      }
    }
  }

  detenerAudio() {
    this.detenerNotasActivas();

    const ctx = this.audioCtx;
    const fuente = this.fuenteBrisa;
    const ganancia = this.gananciaBrisa;

    this.fuenteBrisa = null;
    this.filtroBrisa = null;
    this.gananciaBrisa = null;

    try {
      if (fuente && ganancia && ctx) {
        const ahora = ctx.currentTime;
        ganancia.gain.cancelScheduledValues(ahora);
        ganancia.gain.setValueAtTime(Math.max(ganancia.gain.value, 0.0001), ahora);
        ganancia.gain.linearRampToValueAtTime(0.0001, ahora + 0.35);
        fuente.stop(ahora + 0.4);
      } else if (fuente) {
        fuente.stop();
      }
    } catch {
      // Sin acción adicional si la fuente ya estaba detenida.
    }
  }
}
