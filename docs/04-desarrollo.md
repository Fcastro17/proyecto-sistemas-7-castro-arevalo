# Fase 4: Desarrollo (Registro Técnico por Incrementos)

> **Proyecto:** *Chatbot de Primeros Auxilios Psicológicos para el Manejo del Estrés en Estudiantes Universitarios*  
> **Metodología:** Programación Extrema (XP) — entregas pequeñas y probables  
> **Stack:** HTML5, CSS3 y JavaScript ES6 puro (sin frameworks ni descargas externas)  
> **Entrada:** `docs/03-diseno.md` (etiqueta `v0.2-diseno`)

---

## Incremento 1: Base del Chat y Persistencia Local (`v0.3-chat-base`)

**Fecha:** 2 de enero de 2027  
**Historias XP cubiertas:** `HU-01`, `HU-02`, `HU-03`, `HU-04`  
**Estado:** Implementado — pendiente de verificación manual y commit (`v0.3-chat-base`).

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

- [ ] Al elegir **"No, soy menor de 18 años"**, se muestra la pantalla de límite de edad y no se abre el chat.
- [ ] Al entrar con **18+ SIN marcar consentimiento**, el badge indica **"Solo sesión"** y al recargar la página no se conserva el historial.
- [ ] Al entrar con **18+ CON consentimiento**, el badge indica **"Guardado local"** y al recargar la página se conserva el historial.
- [ ] Al escribir `<b>hola</b>` o `<script>alert(1)</script>`, aparece como texto literal inofensivo (no se ejecuta ni aplica formato HTML).
- [ ] Al pulsar **"Borrar"**, se limpian los mensajes de pantalla y de `localStorage`.
- [ ] Al pulsar **"Ayuda"** o el chip **"Contactos"**, se abre el modal con el directorio preliminar y se cierra con `X`, botón o tecla `Escape`.
