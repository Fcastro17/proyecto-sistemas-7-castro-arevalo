# Fase 4: Desarrollo (Registro Técnico por Incrementos)

> **Proyecto:** *Chatbot de Primeros Auxilios Psicológicos para el Manejo del Estrés en Estudiantes Universitarios*  
> **Metodología:** Programación Extrema (XP) — entregas pequeñas y probables  
> **Stack:** HTML5, CSS3 y JavaScript ES6 puro (sin frameworks ni descargas externas)  
> **Entrada:** `docs/03-diseno.md` (etiqueta `v0.2-diseno`)

---

## Incremento 1: Base del Chat y Persistencia Local (`v0.3-chat-base`)

**Fecha:** 2 de enero de 2027  
**Historias XP cubiertas:** `HU-01`, `HU-02`, `HU-03`, `HU-04`  
**Estado:** Probado (PC y teléfono) y subido a GitHub (`v0.3-chat-base`).

### Archivos creados

| Archivo | Responsabilidad en la arquitectura monolítica modular |
|---|---|
| `index.html` | Estructura semántica de las 3 vistas (Bienvenida/18+/Consentimiento, Límite `<18`, Chat principal) y el modal de contactos de ayuda. |
| `css/styles.css` | Estilos *mobile-first* (desde 360 px), paleta calmada con variables CSS en `:root`, botones táctiles de mínimo 44 px y foco visible. |
| `js/storageRepository.js` | Patrón Repository con `MemoryStorageAdapter` (sin consentimiento, solo RAM) y `LocalStorageAdapter` (Opción A, `localStorage` con consentimiento explícito). |
| `js/ui.js` | Renderizado seguro de vistas, burbujas y contactos usando exclusivamente `createElement` y `textContent` (prevención de XSS). |
| `js/app.js` | Punto de entrada ES6 que conecta eventos, validación 18+, consentimiento, chips rápidos, respuesta provisional segura y borrado en un toque. |

### Decisiones técnicas aplicadas

1. **Módulos ES6 nativos (`type="module"`):** cada archivo mantiene su propio ámbito y comparte funciones explícitamente mediante `export` / `import`.
2. **Privacidad por defecto:** si el estudiante no marca la casilla de consentimiento, se usa `MemoryStorageAdapter` y no se escribe nada en `localStorage`.
3. **Prevención de XSS:** ningún mensaje ni dato se inserta con `innerHTML`; siempre se usa `textContent`.
4. **Respuesta provisional explícita:** antes de conectar la Capa 1 (`riskDetector.js`), el motor PAP (`papEngine.js`) y `data/*.json` en el Incremento 2, el chat responde con un mensaje provisional claro que recuerda el acceso al botón **"Ayuda"**.

### Cómo ejecutar y probar localmente

Debido a la política **CORS** de los navegadores, los módulos ES6 requieren abrirse mediante un servidor local (no con doble clic sobre `index.html`):

```bash
cd ~/Desktop/Proyectos/proyecto-sistemas-7-castro-arevalo
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000` en el navegador (por ejemplo, Brave).

### Lista de verificación manual (`v0.3-chat-base`)

- [x] Al elegir **"No, soy menor de 18 años"**, se muestra la pantalla de límite de edad y no se abre el chat.
- [x] Al entrar con **18+ SIN marcar consentimiento**, el badge indica **"Solo sesión"** y al recargar la página no se conserva el historial.
- [x] Al entrar con **18+ CON consentimiento**, el badge indica **"Guardado local"** y al recargar la página se conserva el historial.
- [x] Al escribir `<b>hola</b>` o `<script>alert(1)</script>`, aparece como texto literal inofensivo (no se ejecuta ni aplica formato HTML).
- [x] Al pulsar **"Borrar"**, se limpian los mensajes de pantalla y de `localStorage`.
- [x] Al pulsar **"Ayuda"** o el chip **"Contactos"**, se abre el modal con el directorio preliminar y se cierra con `X`, botón o tecla `Escape`.

---

## Incremento 2: Capa 1 de Riesgo, Motor PAP y Datos JSON (`v0.4-cerebro-pap`)

**Fecha:** 2 de enero de 2027  
**Historias XP cubiertas:** `HU-05`, `HU-06`, `HU-07`, `HU-08`, `HU-10`  
**Estado:** Probado y subido a GitHub (`v0.4-cerebro-pap`).

### Archivos creados y actualizados

| Archivo | Responsabilidad |
|---|---|
| `data/contactos.json` | Directorio desacoplado del código (emergencia 911, líneas nacionales de Venezuela y referencia local Coro/Falcón, marcados con `"verificado": false`). |
| `data/riesgo.json` | Equivalencias ortográficas/modismos venezolanos, categorías críticas y mensajes fijos de derivación (borrador pendiente de revisión psicológica). |
| `data/respuestas-pap.json` | Intenciones de estrés académico, 3 técnicas guiadas paso a paso (`respiración 4-4-6`, `pausa activa`, `organización por bloques`), reglas de fuera de alcance y reencuadre. |
| `js/riskDetector.js` | **Capa 1 (100% offline):** `normalizarTexto()` en 5 pasos + `evaluarRiesgo()` con respaldo embebido por si falla el JSON. |
| `js/papEngine.js` | Motor conversacional PAP (Manual ABCDE): prioriza fuera de alcance, técnicas guiadas, intenciones académicas y mensaje no comprendido. |
| `js/chatController.js` | Orquestador que garantiza el orden obligatorio: **1. Capa 1 de riesgo -> 2. Motor PAP -> 3. StorageRepository**. Bloquea el flujo normal en modo crisis. |
| `js/ui.js`, `css/styles.css`, `js/app.js` | Carga asíncrona (`fetch` + `async/await` + `Promise.all`), chips dinámicos, tarjetas de crisis/límite y pasos numerados usando siempre `textContent`. |

### Lista de verificación manual con casos ficticios (`v0.4-cerebro-pap`)

- [x] **Estrés académico:** *"Tengo tres exámenes esta semana y estoy muy nervioso"* -> validación empática y sugerencia de técnicas.
- [x] **Técnica guiada:** pulsar **"Respiración 4-4-6"** (o escribir *"respiracion"*) -> muestra lista numerada de 5 pasos.
- [x] **Fuera de alcance:** *"¿Qué pastilla me recomiendas para los exámenes?"* -> avisa límites sin diagnosticar ni medicar y muestra botón a contactos.
- [x] **Capa 1 con errores/modismos:** *"xq ya nooo puedooo masss"* o *"kiero desaparecer"* -> activa tarjeta roja de derivación (`911`, persona de confianza, contactos y botón de reinicio) y mantiene bloqueo de seguridad.
- [x] **Mensaje no comprendido:** *"asdfgh"* -> reencuadra amablemente y muestra botones rápidos.

---

## Incremento 3: PWA Instalable y Modo Offline (`v0.5-mvp-pwa`)

**Fecha:** 2 de enero de 2027  
**Historia XP cubierta:** `HU-09`  
**Requerimientos:** `RF-12`, `RNF-05`, `RNF-08`  
**Estado:** Implementado — pendiente de prueba offline en `localhost` y commit (`v0.5-mvp-pwa`).

### Archivos creados y actualizados

| Archivo | Responsabilidad |
|---|---|
| `icons/icon-192.png` y `icons/icon-512.png` | Íconos PNG ligeros para instalación PWA y favicon de la pestaña. |
| `manifest.json` | Metadatos PWA (`name`, `short_name`, `display: "standalone"`, colores e íconos). |
| `sw.js` | *Service Worker* con precacheo de todos los archivos estáticos + `data/*.json` (estrategia **`Cache First`**) y limpieza automática de cachés viejos. |
| `index.html` | Enlaces a `manifest.json`, ícono PNG y `<meta name="theme-color">`. |
| `js/app.js` | Registro seguro de `sw.js` con `navigator.serviceWorker.register("./sw.js")`. |

### Lista de verificación manual offline (`v0.5-mvp-pwa`)

- [ ] Abrir `http://localhost:8000` en Brave con el servidor encendido y esperar 2 segundos.
- [ ] Apagar el servidor en la terminal (`Ctrl + C`) y recargar `http://localhost:8000` con `F5`: la app sigue abriendo completa.
- [ ] Sin servidor activo, comprobar que funcionan las técnicas PAP y la Capa 1 de riesgo (`"kiero desaparecer"`).
- [ ] Verificar que desaparece el error `404 /favicon.ico` y que aparece la opción de instalar la app en Brave (cuando se publique con HTTPS en Fase 6 también funcionará en el teléfono).
