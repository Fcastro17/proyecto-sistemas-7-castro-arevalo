# Fase 2: Análisis de Requerimientos

> **Proyecto:** *Chatbot de Primeros Auxilios Psicológicos para el Manejo del Estrés en Estudiantes Universitarios*  
> **Institución académica:** UNEFA, Núcleo Falcón – Sede Coro (proyecto desarrollado por los autores)  
> **Público objetivo de la aplicación:** Estudiantes universitarios mayores de 18 años en general  
> **Marco de referencia:** OE1, Programación Extrema (XP), Norma ISO/IEC 25010 y Primeros Auxilios Psicológicos (Guía OMS / Manual ABCDE)

---

## 1. Propósito y Alcance del Análisis

Esta fase define **qué debe hacer el chatbot y con qué nivel de calidad y seguridad**, dando cumplimiento al **Objetivo Específico 1 (OE1)**:

> *Identificar los requerimientos funcionales y no funcionales del chatbot, considerando las necesidades de orientación y apoyo emocional frente al estrés y la ansiedad académica en estudiantes universitarios.*

Los requerimientos aquí documentados sirven como:
- **Entrada directa para la Fase 3 (Diseño):** arquitectura monolítica modular, flujo conversacional PAP (OMS / ABCDE), reglas JSON y diseño de pantallas móviles.
- **Base verificable para la Fase 5 (Pruebas):** cada requerimiento funcional, no funcional e historia de usuario podrá comprobarse mediante casos ficticios y revisión del(la) asesor(a) externo(a) de psicología.

---

## 2. Actores del Sistema

| Actor | Descripción | Interacción principal con el sistema |
|---|---|---|
| **Estudiante universitario (18+)** | Usuario principal del chatbot (cualquier estudiante universitario mayor de 18 años que experimente estrés académico o ansiedad leve). | Acepta condiciones de uso, conversa sobre situaciones académicas, practica técnicas guiadas PAP, consulta el directorio de ayuda y gestiona/borra su historial local. |
| **Usuario menor de 18 años o caso fuera de alcance** | Persona menor de edad o usuario que plantea temas ajenos al MVP (diagnósticos, medicación, trauma, duelo, abuso, adicciones o trastornos clínicos). | Recibe un aviso claro de los límites del chatbot sin iniciar seguimiento clínico y es derivado a ayuda humana o profesional. |
| **Asesor(a) externo(a) de psicología** | Profesional del área de salud mental que valida el contenido antes de cualquier uso con personas reales. | Revisa reglas de riesgo, respuestas PAP, lenguaje empático y directorio verificado (actividad previa a `v1.0`). |
| **Equipo desarrollador / mantenedor** | Autores del proyecto encargados de construir y mantener la PWA. | Actualiza archivos JSON de reglas, mensajes y contactos verificados sin alterar la lógica base ni comprometer la privacidad. |

---

## 3. Requerimientos Funcionales (RF)

| ID | Nombre | Descripción | Prioridad | Regla de seguridad asociada |
|---|---|---|---|---|
| **RF-01** | Aviso inicial de bot y límites | Al abrir la aplicación, mostrar de forma clara y visible que se trata de un chatbot de apoyo inicial en PAP, que no es un terapeuta ni sustituye atención profesional, y que atiende solo estrés académico y ansiedad leve. | **MVP (`v1.0`)** | Transparencia inicial y rol complementario. |
| **RF-02** | Validación de mayoría de edad (18+) | Solicitar confirmación explícita de que el usuario es estudiante universitario mayor de 18 años antes de habilitar el chat. Si indica ser menor de 18 años, mostrar un mensaje amable de límite de alcance y sugerir acudir a un adulto de confianza o servicio profesional. | **MVP (`v1.0`)** | Restricción de público objetivo (18+). |
| **RF-03** | Consentimiento explícito de historial local | Permitir elegir si el historial de la conversación se guarda localmente en el navegador del dispositivo (`localStorage`) o si se usa en modo sin guardado (solo en memoria de la sesión). Incluir aviso visible para dispositivos compartidos. | **MVP (`v1.0`)** | Privacidad y consentimiento previo. |
| **RF-04** | Interfaz de chat móvil y accesos rápidos | Proveer una pantalla de chat optimizada para teléfono que permita escribir mensajes libres y seleccionar opciones rápidas (por ejemplo: *estrés por exámenes*, *bloqueo con entregas*, *técnica de respiración*, *ver contactos de ayuda*). | **MVP (`v1.0`)** | Usabilidad en momentos de ansiedad leve. |
| **RF-05** | Detector de riesgo local prioritario (Capa 1) | Evaluar **todo** mensaje del usuario mediante reglas locales en JSON **antes** de ejecutar el motor conversacional. Debe normalizar el texto (minúsculas, acentos, puntuación, errores ortográficos comunes y modismos venezolanos) y operar 100% sin conexión a internet. | **MVP (`v1.0`)** | Detección de riesgo obligatoria y offline. |
| **RF-06** | Protocolo de derivación inmediata ante crisis | Si el detector de riesgo identifica señales de suicidio, autolesión, violencia, crisis severa o peligro inmediato, interrumpir de inmediato el flujo normal y mostrar una respuesta fija y calmada que recomiende buscar ayuda humana ahora mismo: llamar al `911`, contactar a una persona de confianza y acudir a los contactos de apoyo disponibles. | **MVP (`v1.0`)** | Salida del flujo normal y derivación urgente sin consejos clínicos. |
| **RF-07** | Flujo de apoyo emocional PAP (OMS / ABCDE) | Cuando no exista riesgo, responder mediante el motor conversacional basado en reglas JSON aplicando principios de PAP: escucha activa, validación emocional, preguntas breves para ubicar la necesidad académica y lenguaje cercano y respetuoso. | **MVP (`v1.0`)** | Enfoque PAP para estrés académico y ansiedad leve. |
| **RF-08** | Técnicas guiadas simples de manejo del estrés | Ofrecer y guiar paso a paso técnicas breves y seguras para el estrés académico: respiración controlada, pausa activa / desconexión breve, y organización básica de tareas o estudio por bloques. | **MVP (`v1.0`)** | Apoyo práctico no clínico ni farmacológico. |
| **RF-09** | Manejo de temas fuera de alcance y mensajes no comprendidos | Identificar solicitudes fuera de alcance (diagnósticos, medicamentos, trastornos clínicos, duelo, trauma, abuso, adicciones) para informar los límites con claridad y derivar a ayuda profesional. Si el mensaje no se comprende, pedir aclaración y ofrecer botones con temas disponibles. | **MVP (`v1.0`)** | Prohibición de diagnosticar/medicar y manejo seguro de límites. |
| **RF-10** | Acceso permanente al directorio de ayuda | Mantener visible desde la interfaz un botón o acceso directo al directorio de contactos de apoyo psicológico (emergencia `911`, líneas nacionales gratuitas/remotas en Venezuela y referencia local en Coro/Falcón, previamente verificados antes de `v1.0`). | **MVP (`v1.0`)** | Conexión oportuna con ayuda humana en todo momento. |
| **RF-11** | Gestión de historial local y borrado en un toque | Encapsular toda operación de lectura, guardado y borrado detrás de la interfaz `StorageRepository` (Opción A en MVP) y ofrecer un botón visible **"Borrar historial"** que elimine de inmediato los mensajes guardados en el dispositivo. | **MVP (`v1.0`)** | Protección de datos en el dispositivo del usuario. |
| **RF-12** | Instalación PWA y operación sin internet | Permitir instalar la aplicación en la pantalla de inicio del teléfono (`manifest.json`) y asegurar que la interfaz, el detector de riesgo, el flujo PAP y el directorio sigan funcionando sin internet tras la primera carga (*Service Worker*). | **MVP (`v1.0`)** | Disponibilidad ante fallas de conectividad y cortes eléctricos. |
| **RF-13** | Extensiones evolutivas desacopladas | Permitir incorporar en versiones futuras, sin reescribir la lógica de chat ni de seguridad: guardado opcional en nube (`v1.1`, Opción B de `StorageRepository`), IA híbrida vía *backend* con claves en `.env` y directorios configurables por región o institución (`v2.0+`). | **Post-MVP (`v1.1` / `v2.0+`)** | Escalabilidad segura manteniendo la Capa 1 local obligatoria. |

---

## 4. Requerimientos No Funcionales (RNF — Norma ISO/IEC 25010)

| ID | Característica ISO/IEC 25010 | Requerimiento | Criterio de verificación |
|---|---|---|---|
| **RNF-01** | **Adecuación funcional** | Todas las respuestas generadas deben ajustarse al enfoque PAP (OMS / ABCDE) y cumplir las 10 reglas obligatorias de seguridad. | 0 diagnósticos, 0 recomendaciones de medicamentos y 100% de activación de derivación en los casos ficticios de riesgo de la Fase 5. |
| **RNF-02** | **Eficiencia de desempeño** | La aplicación debe ser muy ligera (HTML, CSS y JS puro, sin frameworks pesados) y responder de forma prácticamente instantánea de manera local. | Tiempo de respuesta local menor a 300 ms por mensaje y peso total inicial reducido (idealmente menor a 1 MB) apto para internet limitado. |
| **RNF-03** | **Compatibilidad** | Debe funcionar correctamente en navegadores móviles y de escritorio actuales sin plugins adicionales. | Ejecución correcta en Chrome/Edge (Android y escritorio) y Safari (iOS) sin errores críticos en consola. |
| **RNF-04** | **Usabilidad** | Interfaz limpia, legible en pantallas pequeñas (desde 360 px de ancho), contraste adecuado, lenguaje sencillo en español y acciones críticas (ayuda y borrar historial) visibles en un máximo de 1–2 toques. | Evaluación positiva de claridad y facilidad de navegación en la lista de chequeo de usabilidad (Fase 5). |
| **RNF-05** | **Fiabilidad** | El detector de riesgo y el flujo de apoyo deben operar incluso si se pierde la conexión a internet o ocurre un corte eléctrico mientras se usa desde el teléfono. | Prueba en modo avión / sin conexión: la PWA carga desde caché, detecta riesgo y muestra el directorio sin fallos. |
| **RNF-06** | **Seguridad y privacidad** | En el MVP (`v1.0`) no se envían conversaciones ni datos personales a servidores externos. No se almacena nada sin consentimiento explícito y nunca se incluyen claves o secretos en el código ni en Git. | Inspección de red (0 envíos de texto de chat a servidores externos en MVP), verificación de borrado total en `localStorage` y pruebas exclusivas con casos ficticios. |
| **RNF-07** | **Mantenibilidad** | Separación clara de responsabilidades en arquitectura monolítica modular: interfaz, detector de riesgo, motor PAP, datos en JSON y persistencia detrás de `StorageRepository`. | Poder agregar una nueva regla de riesgo, técnica PAP o contacto de ayuda editando únicamente archivos JSON, sin modificar el controlador principal. |
| **RNF-08** | **Portabilidad** | Aplicación web progresiva (PWA) desplegable en hosting estático gratuito (costo 0 USD) y utilizable en Android, iOS y PC sin depender de tiendas de aplicaciones. | Instalación exitosa como acceso directo PWA en teléfono y apertura desde URL estática pública. |

---

## 5. Casos de Uso Principales (CU)

### CU-01: Ingreso inicial, validación 18+ y consentimiento
- **Actor:** Estudiante universitario (o visitante inicial).
- **Precondición:** El usuario abre la PWA por primera vez o tras haber borrado sus datos.
- **Flujo principal:**
  1. El sistema muestra la pantalla de bienvenida con el aviso claro de que es un chatbot de apoyo PAP, sus límites y que no sustituye a un profesional.
  2. El usuario confirma ser mayor de 18 años.
  3. El usuario elige si autoriza guardar el historial localmente en su dispositivo (con aviso para equipos compartidos) o continuar sin guardar.
  4. El sistema habilita la pantalla de chat con un mensaje de bienvenida y opciones rápidas.
- **Flujos alternos:**
  - *A1 (Menor de 18 años):* El usuario indica ser menor de 18 años -> el sistema no abre el chat de seguimiento, explica el límite de edad con empatía y muestra recomendación de acudir a una persona adulta de confianza y al directorio de ayuda.
- **Postcondición:** Sesión iniciada con la preferencia de privacidad registrada únicamente en memoria o en `localStorage` según consentimiento.

### CU-02: Apoyo por estrés académico o ansiedad leve y técnica PAP
- **Actor:** Estudiante universitario (18+).
- **Precondición:** El usuario completó `CU-01` y está en la pantalla de chat.
- **Flujo principal:**
  1. El usuario escribe un mensaje sobre estrés académico (ej.: *"Tengo tres exámenes esta semana y siento que no voy a poder"*) o pulsa un botón rápido.
  2. El controlador envía el mensaje primero al detector de riesgo local (`RF-05`).
  3. Al no detectarse riesgo ni tema fuera de alcance, el motor PAP identifica la intención (estrés por exámenes / sobrecarga).
  4. El sistema valida la emoción con lenguaje sencillo y ofrece elegir una técnica guiada (respiración, pausa breve u organización del estudio).
  5. El usuario elige una técnica y el chatbot lo guía paso a paso.
- **Flujos alternos:**
  - *A1 (Mensaje ambiguo o no comprendido):* El sistema pide aclarar en pocas palabras y muestra botones rápidos con los temas disponibles.
- **Postcondición:** El usuario recibe orientación práctica inicial y el intercambio se guarda solo si dio consentimiento.

### CU-03: Detección de riesgo y derivación de emergencia
- **Actor:** Estudiante universitario (18+).
- **Precondición:** Sesión de chat activa.
- **Flujo principal:**
  1. El usuario escribe un mensaje con señales de riesgo (ideas de suicidio, autolesión, violencia, crisis severa o expresiones de desesperanza extrema, incluso con faltas ortográficas o modismos locales).
  2. El detector de riesgo local normaliza el texto y detecta coincidencia en las reglas de riesgo (Capa 1).
  3. El sistema bloquea el flujo normal de conversación y muestra de inmediato un mensaje fijo de contención breve y clara.
  4. El sistema recomienda buscar ayuda humana inmediata: llamar al `911`, hablar con una persona de confianza y muestra los contactos verificados de ayuda psicológica.
- **Flujos alternos:**
  - *A1 (Sin conexión a internet):* El detector y los contactos cargan igual desde los archivos locales en caché sin requerir red.
- **Postcondición:** El usuario recibe derivación inmediata sin consejos clínicos ni diagnósticos.

### CU-04: Consulta fuera de alcance o solicitud clínica
- **Actor:** Estudiante universitario (18+).
- **Precondición:** Sesión de chat activa.
- **Flujo principal:**
  1. El usuario solicita un diagnóstico, una recomendación de medicamento o expone un tema excluido (trastorno diagnosticado, duelo, trauma, abuso, adicciones o terapia continua).
  2. El detector de riesgo verifica primero que no exista peligro inmediato (si existiera, aplica `CU-03`).
  3. El motor identifica la categoría *fuera de alcance*.
  4. El sistema explica con respeto que no puede diagnosticar, recetar ni atender esa situación, y sugiere acudir a un profesional de la salud mental junto con el acceso al directorio de contactos.
- **Postcondición:** Se respetan los límites éticos y se orienta al usuario hacia atención profesional.

### CU-05: Consulta directa del directorio de contactos de ayuda
- **Actor:** Estudiante universitario (18+).
- **Precondición:** El usuario está en la pantalla de bienvenida o en el chat.
- **Flujo principal:**
  1. El usuario pulsa el botón visible de **"Contactos de ayuda"** (o equivalente).
  2. El sistema despliega el directorio organizado: emergencia (`911` + persona de confianza), líneas/fundaciones nacionales en Venezuela y contactos locales de referencia (Coro/Falcón).
  3. El usuario puede consultar los números/canales o regresar al chat en un toque.
- **Postcondición:** El usuario dispone de canales de ayuda humana sin depender de activar una alerta de crisis.

### CU-06: Borrado inmediato del historial local
- **Actor:** Estudiante universitario (18+).
- **Precondición:** Existen mensajes en pantalla o guardados localmente con consentimiento previo.
- **Flujo principal:**
  1. El usuario pulsa el botón **"Borrar historial"**.
  2. El sistema invoca `StorageRepository.borrar()`, limpia los mensajes guardados en `localStorage` y reinicia la vista del chat.
  3. El sistema confirma visualmente que el historial fue eliminado.
- **Postcondición:** No quedan mensajes de la conversación almacenados en el dispositivo.

### CU-07: Uso del chatbot sin conexión a internet (PWA offline)
- **Actor:** Estudiante universitario (18+).
- **Precondición:** El usuario abrió la PWA al menos una vez con internet y el *Service Worker* almacenó los recursos locales.
- **Flujo principal:**
  1. El teléfono pierde conexión a internet (o está en modo avión).
  2. El usuario abre la PWA desde el navegador o el ícono instalado.
  3. La aplicación carga normalmente desde caché local y permite realizar `CU-02`, `CU-03`, `CU-04`, `CU-05` y `CU-06`.
- **Postcondición:** El apoyo básico, la detección de riesgo y los contactos siguen disponibles sin red.

---

## 6. Historias de Usuario (Metodología XP)

> **Escala de estimación:** `S` (pequeña: horas), `M` (mediana: 1–2 días), `L` (grande: 2–3 días).

| ID | Historia de Usuario | Criterios de Aceptación (Dado / Cuando / Entonces) | Est. | Prioridad | Incremento (Fase 4) |
|---|---|---|---|---|---|
| **HU-01** | **Como** estudiante universitario, **quiero** ver al inicio qué es el chatbot y cuáles son sus límites, **para** saber desde el principio que es un apoyo inicial y no un terapeuta. | **Dado** que abro la app, **cuando** carga la pantalla inicial, **entonces** veo el aviso de que es un bot de PAP, su alcance (estrés académico y ansiedad leve) y que no reemplaza a un profesional. | `S` | Alta | Inc. 1 (Sem. 3) |
| **HU-02** | **Como** equipo responsable del proyecto, **quiero** verificar que el usuario confirme ser mayor de 18 años antes de entrar al chat, **para** respetar el límite ético de edad del MVP. | **Dado** que estoy en la pantalla inicial, **cuando** indico ser menor de 18 años, **entonces** no se inicia el chat y se muestra un aviso claro con recomendación de acudir a un adulto de confianza y ayuda profesional. | `S` | Alta | Inc. 1 (Sem. 3) |
| **HU-03** | **Como** estudiante preocupado por mi privacidad, **quiero** decidir si se guarda mi historial localmente y poder borrarlo en un toque, **para** proteger mis mensajes incluso en un equipo compartido. | **Dado** que acepto o rechazo el guardado local, **cuando** rechazo no se escribe nada en `localStorage`; **cuando** acepto y luego pulso **"Borrar historial"**, los mensajes se eliminan de inmediato del dispositivo. | `M` | Alta | Inc. 1 (Sem. 3) |
| **HU-04** | **Como** estudiante universitario en un teléfono, **quiero** una pantalla de chat limpia con botones rápidos, **para** expresarme sin complicaciones cuando estoy estresado. | **Dado** que ingreso al chat desde un móvil, **cuando** escribo un mensaje o toco una opción rápida, **entonces** el mensaje aparece en pantalla y la respuesta se lee con claridad sin desplazamiento horizontal. | `M` | Alta | Inc. 1 (Sem. 3) |
| **HU-05** | **Como** estudiante en una situación difícil o de crisis, **quiero** que el sistema detecte señales de riesgo aunque escriba con errores o modismos, **para** recibir de inmediato los números de emergencia y ayuda humana. | **Dado** que envío un mensaje con señales de riesgo (con faltas de ortografía o expresiones locales), **cuando** el sistema lo procesa, **entonces** sale del flujo normal antes de cualquier respuesta PAP y muestra el `911`, recomendación de persona de confianza y contactos verificados. | `L` | Crítica | Inc. 2 (Sem. 4) |
| **HU-06** | **Como** estudiante con estrés por exámenes o entregas, **quiero** recibir escucha empática y técnicas simples (respiración, pausas, organización), **para** calmarme y retomar mis estudios paso a paso. | **Dado** que expreso estrés académico o ansiedad leve sin señales de riesgo, **cuando** envío mi mensaje, **entonces** el bot valida cómo me siento y me ofrece guiar una técnica práctica breve. | `L` | Alta | Inc. 2 (Sem. 4) |
| **HU-07** | **Como** estudiante que pregunta por diagnósticos, medicamentos o temas graves no académicos, **quiero** que el chatbot me diga con claridad que eso está fuera de su alcance, **para** no recibir información insegura y saber a dónde acudir. | **Dado** que pido un diagnóstico, un fármaco o planteo un tema excluido (trauma, duelo, abuso, adicciones), **cuando** el bot responde, **entonces** no diagnostica ni medica, explica sus límites y muestra el directorio de ayuda profesional. | `M` | Crítica | Inc. 2 (Sem. 4) |
| **HU-08** | **Como** estudiante universitario, **quiero** abrir el directorio de líneas y fundaciones de ayuda en cualquier momento, **para** contactar a un profesional cuando lo necesite. | **Dado** que estoy en cualquier pantalla de la app, **cuando** pulso el acceso a contactos de ayuda, **entonces** veo el `911`, líneas nacionales de Venezuela y contactos de referencia organizados y claros. | `S` | Alta | Inc. 2 (Sem. 4) |
| **HU-09** | **Como** estudiante con internet limitado o cortes de luz, **quiero** instalar el chatbot como PWA y usarlo sin conexión tras la primera carga, **para** contar con técnicas y contactos aunque se caiga la red. | **Dado** que abrí la app previamente con internet, **cuando** desconecto el internet y vuelvo a abrirla, **entonces** la interfaz, el detector de riesgo, el flujo PAP y el directorio funcionan con normalidad. | `M` | Alta | Inc. 3 (Sem. 4) |
| **HU-10** | **Como** desarrollador mantenedor, **quiero** que las reglas de riesgo, respuestas PAP y contactos vivan en archivos JSON separados y la persistencia detrás de `StorageRepository`, **para** actualizar contenido fácilmente y preparar `v1.1`/`v2.0+`. | **Dado** que necesito corregir un contacto o añadir una frase de riesgo, **cuando** edito el archivo JSON correspondiente, **entonces** el cambio surte efecto sin modificar la lógica del controlador. | `M` | Media | Inc. 3 (Sem. 4) |

---

## 7. Reglas de Negocio y Límites de Seguridad

### 7.1. Matriz de comportamiento obligatorio

| Regla | Qué SÍ hace el chatbot | Qué NUNCA hace el chatbot |
|---|---|---|
| **Identidad** | Se presenta desde el inicio como un chatbot automatizado de PAP. | Hacerse pasar por psicólogo, médico o terapeuta humano. |
| **Público y alcance** | Atiende a **estudiantes universitarios mayores de 18 años en general** por estrés académico y ansiedad leve. | Atender a menores de 18 años o dar seguimiento terapéutico prolongado. |
| **Orientación clínica** | Valida emociones y guía técnicas básicas de autocuidado (respiración, pausas, organización). | Diagnosticar trastornos, interpretar síntomas clínicos o recomendar/suspender medicamentos. |
| **Prioridad ante riesgo** | Ejecuta el detector local de riesgo antes que cualquier otra respuesta y deriva de inmediato (911 + persona de confianza + contactos). | Intentar "resolver" una crisis suicida o de peligro inmediato dentro del chat o minimizar el riesgo. |
| **Fuera de alcance** | Reconoce límites con respeto ante trauma, duelo, abuso, adicciones o trastornos diagnosticados y deriva a profesionales. | Improvisar consejos sobre temas clínicos complejos o dar información potencialmente dañina. |
| **Privacidad** | Guarda en `localStorage` únicamente con consentimiento explícito y permite borrar en un toque. | Enviar conversaciones a servidores en el MVP, exigir datos personales identificables o guardar sin permiso. |
| **Validación y pruebas** | Se prueba exclusivamente con casos ficticios y pasa por revisión del(la) asesor(a) de psicología antes de `v1.0`. | Probarse con personas reales en crisis o publicarse con contactos sin verificar. |

### 7.2. Categorías preliminares para el diseño de reglas JSON (insumo para Fase 3)

1. **Categoría A — Riesgo crítico (derivación inmediata, prioridad máxima):** ideación o intención suicida, autolesión, violencia o peligro físico inmediato, desesperanza extrema ("no puedo más", "no quiero seguir", modismos locales y variantes con errores ortográficos).
2. **Categoría B — Fuera de alcance (aviso de límites + derivación profesional):** solicitud de diagnóstico, solicitud de pastillas/medicamentos, trastornos clínicos diagnosticados, duelo, trauma, abuso, consumo/adicciones, menores de edad.
3. **Categoría C — Apoyo PAP en alcance (escucha + validación + técnica):** estrés por exámenes o evaluaciones, sobrecarga de entregas/proyectos, bloqueo o procrastinación por ansiedad, cansancio/agotamiento académico, nervios ante exposiciones.
4. **Categoría D — Mensajes no comprendidos o generales:** saludos, agradecimientos, despedidas o mensajes ambiguos con reencuadre amable hacia las opciones disponibles.

---

## 8. Matriz de Trazabilidad

| Objetivo | Requerimientos (RF / RNF) | Casos de Uso | Historias XP | Incremento (Fase 4) | Verificación (Fase 5) |
|---|---|---|---|---|---|
| **OE1** | `RF-01`, `RF-02`, `RNF-04` | `CU-01` | `HU-01`, `HU-02` | Inc. 1 | Prueba funcional de ingreso y bloqueo a menores |
| **OE1** | `RF-03`, `RF-11`, `RNF-06`, `RNF-07` | `CU-01`, `CU-06` | `HU-03`, `HU-10` | Inc. 1 y 3 | Verificación de consentimiento, `localStorage` y borrado |
| **OE1** | `RF-04`, `RNF-02`, `RNF-03`, `RNF-04` | `CU-02` | `HU-04` | Inc. 1 | Prueba responsive móvil y tiempos de respuesta |
| **OE1** | `RF-05`, `RF-06`, `RNF-01`, `RNF-05` | `CU-03` | `HU-05` | Inc. 2 | Batería de casos ficticios de riesgo (incl. modismos y offline) + revisión psicológica |
| **OE1** | `RF-07`, `RF-08`, `RNF-01` | `CU-02` | `HU-06` | Inc. 2 | Casos ficticios de estrés académico y técnicas PAP + revisión psicológica |
| **OE1** | `RF-09`, `RF-10`, `RNF-01` | `CU-04`, `CU-05` | `HU-07`, `HU-08` | Inc. 2 | Casos ficticios fuera de alcance y verificación directa de contactos |
| **OE1** | `RF-12`, `RF-13`, `RNF-05`, `RNF-07`, `RNF-08` | `CU-07` | `HU-09`, `HU-10` | Inc. 3 | Prueba PWA instalable en modo avión y revisión de modularidad |

---

## 9. Criterios de Aprobación de la Fase 2

- [x] Actores y público objetivo (**estudiantes universitarios mayores de 18 años en general**) verificados.
- [x] Requerimientos Funcionales (`RF-01` a `RF-13`) completos y coherentes con las reglas de seguridad.
- [x] Requerimientos No Funcionales (`RNF-01` a `RNF-08`) alineados con la norma **ISO/IEC 25010**.
- [x] Casos de Uso (`CU-01` a `CU-07`) e Historias de Usuario XP (`HU-01` a `HU-10`) revisados y priorizados por incremento.
- [x] Matriz de trazabilidad verificada para avanzar a la **Fase 3: Diseño** (`docs/03-diseno.md`).
