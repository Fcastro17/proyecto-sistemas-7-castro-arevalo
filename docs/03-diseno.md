# Fase 3: Diseño del Sistema

> **Proyecto:** *Chatbot de Primeros Auxilios Psicológicos para el Manejo del Estrés en Estudiantes Universitarios*  
> **Institución académica:** UNEFA, Núcleo Falcón – Sede Coro (proyecto desarrollado por los autores)  
> **Público objetivo de la aplicación:** Estudiantes universitarios mayores de 18 años  
> **Objetivo vinculado:** **OE2** (flujo conversacional, manejo del estrés, detección de riesgo y provisión de contactos de apoyo)  
> **Cátedra destacada:** Arquitectura de Software  
> **Entrada:** `docs/02-analisis.md` (`RF-01` a `RF-13`, `RNF-01` a `RNF-08`, `CU-01` a `CU-07`, `HU-01` a `HU-10`)

---

## 1. Arquitectura Monolítica Modular y Comparativa Arquitectónica

### 1.1. Estilo elegido: Arquitectura Monolítica Modular (en el cliente / PWA)

Para el MVP (`v1.0`) se adopta una **arquitectura monolítica modular ejecutada en el cliente** (dentro del navegador del dispositivo como PWA). Esto significa:

- **Monolítica:** toda la aplicación se entrega, instala y ejecuta como **una sola unidad** (sin servidores backend separados ni múltiples despliegues).
- **Modular:** por dentro el código está dividido en **módulos independientes con una sola responsabilidad** y contratos claros entre ellos. Ningún módulo hace el trabajo de otro.

Esta combinación ofrece lo mejor de dos mundos para un proyecto académico de 6 semanas con internet limitado: la **simplicidad operativa** de un monolito y el **orden y facilidad de mantenimiento** de un sistema modular.

### 1.2. Comparativa de estilos arquitectónicos (referencia para Arquitectura de Software)

| Estilo arquitectónico | ¿Cómo funciona? | Ventajas principales | Desventajas / Riesgos | ¿Conviene para este MVP? |
|---|---|---|---|---|
| **Monolito tradicional** | Todo el código vive mezclado en uno o pocos archivos sin límites claros entre partes. | Muy rápido al inicio; un solo despliegue. | Se vuelve difícil de leer, probar y modificar cuando crece (*código espagueti*). | **No:** complica aislar la Capa 1 de riesgo y dificulta el mantenimiento (`RNF-07`). |
| **Monolítica Modular *(elegida)*** | Una sola aplicación desplegable, pero dividida internamente en módulos independientes con responsabilidades únicas. | Simple de desplegar (0 USD), offline natural, fácil de probar, mantener y evolucionar a futuro. | Si no se respetan los límites entre módulos, puede degradarse hacia un monolito tradicional. | **Sí:** ideal para 6 semanas, equipo de 2 estudiantes, internet limitado y modo PWA offline. |
| **En Capas (*N-Tier*)** | Separa estrictamente en capas horizontales (Presentación -> Lógica de negocio -> Acceso a datos). | Clara organización y fácil de entender en sistemas clásicos. | A veces añade archivos intermedios innecesarios en apps pequeñas; aquí se aprovecha parcialmente dentro de los módulos. | **Parcial:** nuestro flujo UI -> Controlador -> Repositorio toma su buena práctica sin sobrecargar el proyecto. |
| **Cliente-Servidor** | La app en el teléfono (cliente) pide datos o respuestas por internet a un servidor remoto. | Permite guardar datos centrales, autenticar usuarios y consumir APIs (como IA generativa). | Depende de internet, requiere hosting/backend, protege claves API y eleva la complejidad. | **Futuro (`v1.1` / `v2.0+`):** útil para nube opcional e IA híbrida vía *backend*, no para el MVP offline. |
| **Microservicios** | Divide el sistema en muchos servicios independientes que se comunican por red (ej. servicio de chat, servicio de alertas, servicio de usuarios). | Escalabilidad masiva para grandes empresas y equipos independientes. | Muy complejo de desplegar, monitorear y mantener; alto costo operativo y latencia de red. | **No:** sobreingeniería total para un MVP de 2 personas y costo 0 USD. |
| **Orientada a Eventos (*EDA*)** | Los componentes se comunican emitiendo y escuchando "eventos" (ej. `MensajeRecibido`, `RiesgoDetectado`) a través de un bus o cola. | Muy útil para alto volumen en tiempo real y flujos asíncronos complejos. | Más difícil de rastrear y depurar (*debugging*) en proyectos básicos; innecesaria para un chat local de un solo usuario. | **No:** en JavaScript solo se usan eventos básicos del navegador (clics/envío), no una arquitectura EDA completa. |

### 1.3. Diagrama de flujo de un mensaje

```text
  [ Usuario en teléfono / PC ]
               |
               v
     +---------------------+
     |  js/ui.js           |  (Pantalla móvil: solo muestra mensajes y recoge texto)
     +---------------------+
               |
               v
     +---------------------+
     | js/chatController.js|  (Orquestador del flujo del mensaje)
     +---------------------+
               |
               |  PASO 1 (SIEMPRE PRIMERO — obligatorio y offline)
               v
     +---------------------+        lee reglas         +-----------------------+
     | js/riskDetector.js  | <-----------------------> |  data/riesgo.json     |
     +---------------------+                           +-----------------------+
          |            |
   hayRiesgo: true     hayRiesgo: false
          |            |
          v            |  PASO 2
  [Respuesta fija de   v
   derivación urgente  +---------------------+  lee    +-----------------------+
   + 911 + persona de  |   js/papEngine.js   | <-----> |data/respuestas-pap.json|
   confianza +         +---------------------+         +-----------------------+
   data/contactos.json]     |            |
                      fuera de alcance   estrés / ansiedad leve
                            |            |
                            v            v
                     [Aviso claro    [Escucha activa,
                      de límites +    validación y técnica
                      derivación]     PAP guiada (ABCDE)]
                            |
          +-----------------+-------------------+
          |  PASO 3 (según consentimiento)
          v
     +------------------------+
     | js/storageRepository.js|  (Interfaz común: guardar / leer / borrar)
     +------------------------+
          |                |
   sin consentimiento   con consentimiento (Opción A)
          v                v
  MemoryStorageAdapter   LocalStorageAdapter
  (solo en RAM; 0 disco) (localStorage + borrar en 1 toque)
```

### 1.4. Estructura de carpetas y archivos del MVP

```text
proyecto-sistemas-7-castro-arevalo/
├── docs/
│   ├── 01-planificacion.md
│   ├── 02-analisis.md
│   └── 03-diseno.md
├── index.html                  # Estructura base de las vistas PWA
├── manifest.json               # Metadatos para instalar la app en el teléfono
├── sw.js                       # Service Worker ligero (caché offline)
├── css/
│   └── styles.css              # Diseño mobile-first, accesible y sin frameworks
├── js/
│   ├── app.js                  # Punto de entrada: carga datos, inicializa módulos y eventos
│   ├── ui.js                   # Renderizado seguro (textContent), vistas y modal de contactos
│   ├── chatController.js       # Orquestador: conecta UI, Capa 1, Motor PAP y Repositorio
│   ├── riskDetector.js         # Capa 1: normalización de texto y detección local de riesgo
│   ├── papEngine.js            # Motor conversacional PAP (OMS / ABCDE) y fuera de alcance
│   └── storageRepository.js    # Patrón Repository: MemoryStorageAdapter y LocalStorageAdapter
├── data/
│   ├── riesgo.json             # Frases, variantes, modismos y respuesta fija de crisis
│   ├── respuestas-pap.json     # Intenciones académicas, técnicas guiadas y fuera de alcance
│   └── contactos.json          # Directorio (911, líneas nacionales y referencia local)
└── icons/
    ├── icon-192.png            # Ícono ligero PWA (192x192)
    └── icon-512.png            # Ícono ligero PWA (512x512)
```

### 1.5. Responsabilidad única por módulo

| Archivo | Única responsabilidad | Trazabilidad |
|---|---|---|
| `index.html` y `css/styles.css` | Estructura y estilos accesibles (*mobile-first*, desde 360 px). | `RF-01`, `RF-04`, `RNF-03`, `RNF-04` |
| `js/app.js` | Arrancar la app, cargar los JSON con respaldo de seguridad y registrar el Service Worker. | `RF-12`, `RNF-05` |
| `js/ui.js` | Dibujar burbujas, chips rápidos, vistas de bienvenida/bloqueo y modal de contactos usando `textContent`. | `RF-01`, `RF-02`, `RF-04`, `RF-10`, `RNF-06` |
| `js/chatController.js` | Coordinar el orden obligatorio: primero riesgo, luego motor PAP, luego guardado opcional. | `RF-05`, `RF-06`, `RF-07`, `RF-11` |
| `js/riskDetector.js` | Normalizar texto y detectar señales de riesgo localmente (100% offline). | `RF-05`, `RF-06`, `RNF-01`, `RNF-05` |
| `js/papEngine.js` | Clasificar estrés académico, fuera de alcance o mensaje no comprendido y guiar técnicas ABCDE. | `RF-07`, `RF-08`, `RF-09`, `RNF-01` |
| `js/storageRepository.js` | Aislar el guardado, lectura y borrado en memoria o `localStorage` (listo para nube en `v1.1`). | `RF-03`, `RF-11`, `RF-13`, `RNF-06`, `RNF-07` |
| `data/*.json` | Guardar reglas, mensajes y contactos separados del código. | `RF-10`, `RNF-07` |
| `manifest.json` y `sw.js` | Habilitar instalación en pantalla de inicio y funcionamiento sin internet. | `RF-12`, `RNF-05`, `RNF-08` |

---

## 2. Diseño de la Capa 1 — Detector de Riesgo Local (`js/riskDetector.js`)

### 2.1. Regla de oro

**Ningún mensaje** llega al motor conversacional PAP (ni a una futura IA en `v2.0+`) sin pasar antes por `riskDetector.js`. La evaluación ocurre localmente en el navegador, en pocos milisegundos y sin depender de internet.

### 2.2. Pipeline de normalización de texto (5 pasos)

Antes de comparar un mensaje contra las reglas de `data/riesgo.json`, el texto pasa por una función pura `normalizarTexto(texto)`:

1. **Minúsculas:** `"NO PUEDO MÁS"` -> `"no puedo más"`.
2. **Eliminar acentos y diacríticos:** usando `normalize("NFD").replace(/[\u0300-\u036f]/g, "")` (`"más"` -> `"mas"`, `"ánimo"` -> `"animo"`).
3. **Limpiar signos de puntuación:** reemplazar signos (`.,!?¡¿;:()[]-_"`) por espacios simples y colapsar espacios múltiples.
4. **Colapsar letras repetidas en exceso:** reducir secuencias de 3 o más letras iguales a 1 o 2 (`"ayudaaaa"` -> `"ayuda"`, `"noooo"` -> `"no"`).
5. **Unificar variantes ortográficas y modismos locales:** aplicar un diccionario corto definido en JSON (por ejemplo, `"q"` -> `"que"`, `"xq"` -> `"porque"`, `"kiero"` -> `"quiero"`, `"toi"` -> `"estoy"`, `"pa"` -> `"para"`).

### 2.3. Lógica de evaluación y respaldo de seguridad (*fallback*)

- **Búsqueda prioritaria:** recorrer las categorías de `data/riesgo.json` comprobando frases exactas normalizadas (evitando falsos positivos aislados con límites de palabra cuando aplique) y patrones simples (`regex` seguros y legibles).
- **Formato de retorno único:**
  ```js
  {
    hayRiesgo: true, // o false
    categoria: "crisis_emocional", // o null si no hay riesgo
    nivel: "critico" // "critico" | "ninguno"
  }
  ```
- **Respaldo embebido (*fallback*):** si por algún error no se logra cargar `data/riesgo.json`, `riskDetector.js` incluye una lista mínima de respaldo en código para que la detección de riesgo **nunca** quede desactivada.

### 2.4. Respuesta fija de derivación inmediata

Cuando `hayRiesgo === true`, `chatController.js`:
1. Interrumpe de inmediato el flujo normal y cambia el estado a `DERIVACION_CRISIS`.
2. No emite diagnósticos, ni promesas clínicas, ni intenta "resolver" la crisis conversando.
3. Muestra un mensaje fijo, sereno y breve que:
   - Valida que la persona no tiene que atravesarlo sola.
   - Recomienda buscar **ayuda humana ahora mismo** (llamar al **`911`** si está en peligro inmediato y avisar a una **persona de confianza**).
   - Renderiza los contactos verificados de `data/contactos.json`.

---

## 3. Diseño del Flujo Conversacional PAP (Guía OMS y Manual ABCDE)

### 3.1. Mapeo del Manual ABCDE al chatbot

| Paso ABCDE | Significado en PAP | Cómo lo implementa el chatbot (`js/papEngine.js`) |
|---|---|---|
| **A** | **Escucha activa** | Recibe el mensaje sin juzgar, resume/valida con empatía lo que expresa el estudiante (exámenes, sobrecarga, nervios, cansancio) y evita consejos genéricos fríos. |
| **B** | **Reentrenamiento de la ventilación** | Ofrece y guía paso a paso una técnica de respiración controlada (ej.: inhalar 4 s, sostener 4 s, exhalar 6 s durante 3 ciclos breves). |
| **C** | **Categorización de necesidades** | Clasifica la intención principal: estrés académico / ansiedad leve (en alcance), tema clínico excluido (fuera de alcance) o señal de riesgo (atendida antes por Capa 1). |
| **D** | **Derivación a redes de apoyo** | Anima a conversar con una persona de confianza y mantiene visible el botón/directorio de contactos profesionales y líneas de ayuda. |
| **E** | **Psicoeducación simple** | Ofrece micro-técnicas prácticas y seguras no clínicas: pausa activa de 5 minutos, dividir tareas grandes en pasos pequeños y bloques cortos de estudio con descanso. |

### 3.2. Máquina de estados del chat

```text
  [ BIENVENIDA ]  (aviso de bot, límites, 18+, consentimiento opcional)
        |
   +----+----+
   |         |
 (<18)     (>=18)
   v         v
[MENOR_EDAD] [ ESCUCHA_INICIAL ] <-------------------------------+
(fin con      |      |       |                                   |
 límites y    |      |       | (tema no comprendido)             |
 contactos)   |      |       +--> [ REENCUADRE_BOTONES ] --------+
              |      |
              |      +--> (elige técnica) --> [ TECNICA_GUIADA ] --+
              |                               (respiración / pausa |
              |                                / organización)     |
              |                                                    |
              +--> (fuera de alcance) ------> [ FUERA_ALCANCE ] ---+
              |                               (límites claros +
              |                                acceso a contactos)
              |
              +--> (Capa 1: riesgo = true) -> [ DERIVACION_CRISIS ]
                                              (bloquea flujo normal;
                                               solo botones: Ver contactos
                                               o Reiniciar conversación)
```

---

## 4. Diseño de Datos (Esquemas JSON en `data/`)

Los archivos JSON permiten que el equipo y el(la) asesor(a) de psicología revisen o actualicen mensajes, reglas y contactos sin tocar el código JavaScript (`RNF-07`).

### 4.1. `data/riesgo.json` (ejemplo de estructura)

```json
{
  "version": "1.0-borrador",
  "notaRevision": "Pendiente de validación obligatoria por asesor(a) externo(a) de psicología antes de v1.0.",
  "equivalencias": {
    "q": "que",
    "xq": "porque",
    "kiero": "quiero",
    "toi": "estoy",
    "pa": "para"
  },
  "categorias": [
    {
      "id": "crisis_riesgo",
      "nivel": "critico",
      "frases": [
        "no puedo mas con esto",
        "no quiero seguir adelante",
        "quiero desaparecer",
        "hacerme dano",
        "peligro inmediato"
      ],
      "nota": "En Fase 4 se completará la lista exhaustiva validada junto con psicología."
    }
  ],
  "mensajeDerivacion": {
    "titulo": "Tu bienestar es lo más importante ahora",
    "texto": "Siento que estés pasando por un momento tan difícil. Como soy un chatbot de apoyo inicial, no puedo atender una situación de crisis. Por favor, busca ayuda humana ahora mismo: contacta a una persona de confianza (familiar, amigo o pareja) y comunícate con los servicios de emergencia o líneas de apoyo.",
    "emergencia": "911"
  }
}
```

### 4.2. `data/respuestas-pap.json` (ejemplo de estructura)

```json
{
  "version": "1.0-borrador",
  "bienvenidaChat": "Hola. Soy un chatbot de apoyo inicial en Primeros Auxilios Psicológicos. No soy un terapeuta ni sustituyo a un profesional, pero puedo escucharte y ofrecerte técnicas sencillas para el estrés académico o la ansiedad leve. ¿Qué tienes en mente hoy?",
  "intenciones": [
    {
      "id": "estres_examenes",
      "palabrasClave": ["examen", "parcial", "evaluacion", "prueba", "nota", "reprobar"],
      "respuestaEmpatica": "Es comprensible sentir presión cuando se acerca un examen. Que te importe cómo te va no significa que no puedas lograrlo. ¿Te gustaría probar una técnica breve para bajar la tensión o prefieres organizar el repaso paso a paso?",
      "opcionesSugeridas": ["respiracion", "organizacion"]
    },
    {
      "id": "sobrecarga_entregas",
      "palabrasClave": ["entrega", "proyecto", "tarea", "muchas cosas", "no me da tiempo", "bloqueado"],
      "respuestaEmpatica": "Cuando se acumulan varias entregas a la vez es normal sentirse bloqueado. Vamos a quitarle peso dividiendo todo en partes pequeñas. ¿Quieres hacer una pausa breve o armar una lista simple de prioridades?",
      "opcionesSugeridas": ["pausa_activa", "organizacion"]
    }
  ],
  "tecnicas": {
    "respiracion": {
      "nombre": "Respiración controlada (4-4-6)",
      "pasos": [
        "Siéntate cómodo y suelta los hombros.",
        "Inhala suavemente por la nariz contando hasta 4.",
        "Sostén el aire contando hasta 4.",
        "Exhala despacio por la boca contando hasta 6.",
        "Repite este ciclo 3 veces y dime cómo te sientes."
      ]
    },
    "pausa_activa": {
      "nombre": "Pausa breve de descarga (5 minutos)",
      "pasos": [
        "Aléjate un momento de la pantalla o los apuntes.",
        "Toma un vaso de agua y estira suavemente cuello, brazos y espalda.",
        "Mira un punto lejano durante 20 segundos para descansar la vista.",
        "Antes de volver, elige solo una tarea pequeña para comenzar."
      ]
    },
    "organizacion": {
      "nombre": "Organización por bloques cortos",
      "pasos": [
        "Anota únicamente las 2 o 3 tareas más urgentes de hoy.",
        "Divide la primera tarea en un paso que te tome 15 a 25 minutos.",
        "Trabaja solo en ese paso y descansa 5 minutos al terminar.",
        "Avanzar un poco vale más que intentar hacerlo todo de golpe."
      ]
    }
  },
  "fueraDeAlcance": {
    "categorias": ["diagnostico", "medicacion", "trastorno", "duelo", "trauma", "abuso", "adiccion"],
    "palabrasClave": ["diagnosticar", "diagnostico", "pastilla", "medicamento", "dosis", "depresion clinica", "trauma", "abuso", "duelo", "adiccion"],
    "respuesta": "Gracias por confiar en escribirlo. Sin embargo, ese tema está fuera de mi alcance: soy un chatbot de apoyo básico para estrés académico y ansiedad leve, por lo que no puedo diagnosticar, recomendar medicamentos ni abordar situaciones clínicas complejas. Te recomiendo hablar con un profesional de la salud mental; aquí tienes el botón para ver contactos de apoyo."
  },
  "noComprendido": {
    "respuesta": "No estoy seguro de haber entendido del todo. Puedo ayudarte con estrés académico o guiarte en una técnica rápida. ¿Cuál de estas opciones se parece más a lo que necesitas?",
    "opcionesSugeridas": ["estres_examenes", "sobrecarga_entregas", "respiracion", "ver_contactos"]
  }
}
```

### 4.3. `data/contactos.json` (ejemplo de estructura)

```json
{
  "version": "1.0-borrador",
  "ultimaRevision": "2026-12-25",
  "notaVerificacion": "Contactos preliminares. Todos deben verificarse directamente antes de publicar v1.0.",
  "grupos": [
    {
      "titulo": "Emergencia inmediata (24/7)",
      "items": [
        {
          "nombre": "VEN 911",
          "canal": "911",
          "horario": "24 horas, todos los días",
          "nota": "Complementar siempre avisando a una persona de confianza.",
          "verificado": false
        }
      ]
    },
    {
      "titulo": "Líneas y fundaciones nacionales (Venezuela)",
      "items": [
        {
          "nombre": "Línea de Ayuda Psicológica (LAPSI) - FPV",
          "canal": "+58 424-290-7338",
          "horario": "Vie–dom, 8:00 a. m. – 8:00 p. m.",
          "nota": "Gratuita (solo costo de llamada).",
          "verificado": false
        }
      ]
    },
    {
      "titulo": "Referencia local (Coro / Falcón)",
      "items": [
        {
          "nombre": "Hospital Universitario de Coro - Salud Mental",
          "canal": "(0268) 251-6433",
          "horario": "Emergencia 24 h (confirmar consulta externa)",
          "nota": "Av. El Tenis con Av. Santa Rosa, Coro.",
          "verificado": false
        }
      ]
    }
  ]
}
```

---

## 5. Diseño de Persistencia (`js/storageRepository.js`)

Se aplica el **Patrón Repository** (*Repositorio*): el controlador de chat (`chatController.js`) **no sabe ni le importa** si los mensajes se guardan en memoria RAM, en el navegador o en la nube. Solo llama a los mismos métodos de una interfaz común.

### 5.1. Contrato común de `StorageRepository`

| Método | Parámetros | Qué hace |
|---|---|---|
| `guardarHistorial(mensajes)` | Arreglo de `{ emisor, texto, hora }` | Guarda la conversación actual según el adaptador activo. |
| `leerHistorial()` | Ninguno | Devuelve el arreglo de mensajes guardados (o `[]`). |
| `borrarHistorial()` | Ninguno | Elimina todo el historial almacenado de inmediato (`RF-11`). |
| `guardarPreferencias(prefs)` | `{ mayorEdad, consentimientoGuardado }` | Registra las preferencias de la sesión. |
| `leerPreferencias()` | Ninguno | Devuelve las preferencias actuales o `null`. |

### 5.2. Adaptadores previstos

| Adaptador | Cuándo se usa | Dónde guarda | Notas de privacidad |
|---|---|---|---|
| **`MemoryStorageAdapter`** | MVP (`v1.0`) — **si el usuario NO acepta guardar** | Variable en memoria RAM | Al cerrar o recargar la página, no queda rastro. Cero escritura en `localStorage`. |
| **`LocalStorageAdapter`** *(Opción A)* | MVP (`v1.0`) — **solo con consentimiento explícito** | `localStorage` con prefijo `pap_chatbot_v1_` | Aviso visible para equipos compartidos y botón **"Borrar historial"** en un toque. |
| **`CloudStorageAdapter`** *(Opción B)* | Extensión opcional (`v1.1`) | Servidor / nube con autenticación | Podrá conectarse sin reescribir `chatController.js`, `riskDetector.js` ni `papEngine.js`. |

---

## 6. Diseño de Interfaz Móvil (Wireframes y Accesibilidad)

### 6.1. Principios visuales (*mobile-first*)
- Pensado primero para pantallas de teléfono desde **360 px de ancho**, escalando limpiamente a tablet y escritorio.
- Paleta de colores suave y calmada (tonos azul/verde grisáceo y fondo claro), con alto contraste para facilitar la lectura en momentos de estrés.
- Botones amplios y fáciles de tocar (altura mínima recomendada de **44 px**).
- Cero dependencias externas (sin fuentes remotas ni librerías de íconos pesadas) para cumplir con `RNF-02` y `RNF-05`.

### 6.2. Wireframe 1: Pantalla de Bienvenida y Consentimiento (`RF-01`, `RF-02`, `RF-03`)

```text
+----------------------------------+
|     Apoyo PAP Universitario      |
|                                  |
|  Soy un chatbot de apoyo inicial |
|  en Primeros Auxilios Psicologi- |
|  cos. NO soy un terapeuta ni     |
|  reemplazo a un profesional.     |
|                                  |
|  Alcance: estrés académico y     |
|  ansiedad leve.                  |
|                                  |
|  ¿Tienes 18 años o más?          |
|  ( ) Sí, tengo 18 años o más     |
|  ( ) No, soy menor de 18 años    |
|                                  |
|  [ ] Autorizo guardar el chat    |
|      en este dispositivo.        |
|      (No marcar si usas un       |
|      equipo compartido.)         |
|                                  |
|       [   Comenzar chat   ]      |
|                                  |
|    [ Ver contactos de ayuda ]    |
+----------------------------------+
```

### 6.3. Wireframe 2: Pantalla de Límite por Edad (<18 años — `CU-01 A1`)

```text
+----------------------------------+
|     Información importante       |
|                                  |
|  Este espacio está pensado solo  |
|  para estudiantes universitarios |
|  mayores de 18 años.             |
|                                  |
|  Si necesitas apoyo, te anima-   |
|  mos a hablar con un adulto de   |
|  confianza o acudir a un profe-  |
|  sional de salud mental.         |
|                                  |
|    [ Ver contactos de ayuda ]    |
|    [ Volver al inicio ]          |
+----------------------------------+
```

### 6.4. Wireframe 3: Pantalla Principal de Chat (`RF-04`, `RF-10`, `RF-11`)

```text
+----------------------------------+
| Apoyo PAP    [Ayuda] [Borrar]    |
+----------------------------------+
|                                  |
| +--------------------------+     |
| | Bot: Hola. ¿Qué tienes   |     |
| | en mente hoy?            |     |
| +--------------------------+     |
|                                  |
|        +-----------------------+ |
|        | Tengo 3 exámenes esta | |
|        | semana y estoy tenso  | |
|        +-----------------------+ |
|                                  |
| [Exámenes] [Entregas] [Respirar] |
+----------------------------------+
| Escribe cómo te sientes...  [>]  |
+----------------------------------+
```

### 6.5. Wireframe 4: Modal de Contactos de Ayuda (`RF-10`, `CU-05`)

```text
+----------------------------------+
| Contactos de ayuda          [X]  |
+----------------------------------+
| Emergencia inmediata (24/7)      |
| - VEN 911: 911                   |
|   (+ avisa a alguien de confianza|
|                                  |
| Líneas nacionales (Venezuela)    |
| - LAPSI (FPV): +58 424-290-7338  |
| - (Más líneas verificadas...)    |
|                                  |
| Referencia local (Coro / Falcón) |
| - Hosp. Univ. de Coro:           |
|   (0268) 251-6433                |
|                                  |
|      [ Volver al chat ]          |
+----------------------------------+
```

---

## 7. Diseño PWA Offline (`manifest.json` y `sw.js`) y Seguridad

### 7.1. Configuración `manifest.json`
- `name`: `"Chatbot PAP Universitario"`
- `short_name`: `"Apoyo PAP"`
- `start_url`: `"./index.html"`
- `display`: `"standalone"` (se abre como app propia sin barra del navegador)
- `background_color` y `theme_color`: tonos calmados coherentes con `css/styles.css`
- `icons`: referencias a `icons/icon-192.png` y `icons/icon-512.png`

### 7.2. Estrategia del *Service Worker* (`sw.js`)
- **Estrategia `Cache First`:** durante el evento `install`, guarda en caché local (`pap-chatbot-v1`) todos los archivos estáticos (`index.html`, `css/styles.css`, `js/*.js`, `data/*.json`, `manifest.json` e íconos).
- En cada solicitud posterior (`fetch`), responde primero desde caché para funcionar instantáneamente incluso **sin internet** (`CU-07`, `RNF-05`).
- Al publicar una nueva versión (ej. `pap-chatbot-v2`), el evento `activate` elimina cachés antiguos automáticamente.

### 7.3. Controles de seguridad desde el diseño
- **Cero llamadas de red externas en el MVP (`v1.0`):** ningún texto escrito por el usuario sale del dispositivo (`RNF-06`).
- **Prevención de XSS (*Cross-Site Scripting*):** el texto del usuario siempre se inserta en el DOM usando **`element.textContent`** y nunca con `innerHTML`, impidiendo que alguien ejecute código malicioso escribiendo etiquetas HTML o `<script>`.
- **Sin secretos en el código:** en el MVP no hay API keys ni contraseñas. Cuando se agregue IA en `v2.0+`, las claves vivirán únicamente en `.env` en el servidor.
- **Respaldo del detector de riesgo:** si falla la lectura de `data/riesgo.json`, opera la lista mínima embebida en `js/riskDetector.js`.

---

## 8. Trazabilidad Diseño → Análisis (`RF` / `RNF`)

| Componente de Diseño | Requerimientos que satisface |
|---|---|
| Pantalla de bienvenida, límite <18 y consentimiento (Secc. 6.2 y 6.3) | `RF-01`, `RF-02`, `RF-03`, `RNF-04` |
| `js/ui.js` + `css/styles.css` + `textContent` (Secc. 6 y 7.3) | `RF-04`, `RNF-02`, `RNF-03`, `RNF-04`, `RNF-06` |
| `js/riskDetector.js` + `data/riesgo.json` + respaldo embebido (Secc. 2 y 4.1) | `RF-05`, `RF-06`, `RNF-01`, `RNF-05` |
| `js/papEngine.js` + `data/respuestas-pap.json` + flujo ABCDE (Secc. 3 y 4.2) | `RF-07`, `RF-08`, `RF-09`, `RNF-01` |
| Modal de contactos + `data/contactos.json` (Secc. 4.3 y 6.5) | `RF-10`, `RNF-01`, `RNF-07` |
| `js/storageRepository.js` (`Memory` / `LocalStorage` / futura `Cloud`) (Secc. 5) | `RF-03`, `RF-11`, `RF-13`, `RNF-06`, `RNF-07` |
| `manifest.json` + `sw.js` (*Cache First*) (Secc. 7.1 y 7.2) | `RF-12`, `RNF-05`, `RNF-08` |

---

## 9. Criterios de Aprobación de la Fase 3

- [x] Arquitectura monolítica modular y comparativa de estilos revisadas y comprendidas.
- [x] Pipeline de normalización y prioridad de la Capa 1 (`js/riskDetector.js`) aprobados.
- [x] Flujo conversacional PAP (ABCDE) y máquina de estados validados.
- [x] Esquemas JSON (`riesgo.json`, `respuestas-pap.json`, `contactos.json`) revisados.
- [x] Contrato `StorageRepository` (`MemoryStorageAdapter` y `LocalStorageAdapter`) aprobado.
- [x] Wireframes móviles y estrategia PWA offline (`Cache First`) aprobados.
- [ ] **Hito sugerido:** enviar este diseño y los esquemas JSON preliminares al(la) asesor(a) externo(a) de psicología para su primera revisión antes de cerrar el contenido final de Fase 4/5.
