# Fase 1: Planificación del Proyecto

## Ficha del Proyecto

| Campo | Detalle |
|---|---|
| **Título oficial** | *Chatbot de Primeros Auxilios Psicológicos para el Manejo del Estrés en Estudiantes Universitarios* |
| **Institución** | Universidad Nacional Experimental Politécnica de la Fuerza Armada Nacional Bolivariana (UNEFA), Núcleo Falcón – Sede Coro |
| **Línea de investigación** | Ingeniería, Tecnología e Innovación (INTEI) |
| **Autores** | Br. Adelvis J. Arévalo V. (C.I. V-30.986.828) y Br. Fernando J. Castro R. (C.I. V-30.126.669) |
| **Asesoría clínica / psicológica** | Asesor(a) externo(a) del área de psicología (la sede UNEFA no dispone actualmente de psicólogo asignado) |
| **Cátedras vinculadas** | Metodología de la Investigación (Doc. Jesús Ramírez), Arquitectura de Software e Implantación de Sistemas |
| **Marco metodológico** | Ciclo de vida del software iterativo (7 fases) alineado con **Programación Extrema (XP)**, **Norma ISO/IEC 25010** y **Primeros Auxilios Psicológicos (Guía OMS y Manual ABCDE)** |
| **Inicio de planificación** | 25 de diciembre de 2026 |
| **Fecha objetivo de cierre del MVP** | Primera semana de febrero de 2027 (fecha límite: **6 de febrero de 2027**, aprox. 6 semanas) |

---

## 1. Objetivos

### 1.1. Objetivo general

Desarrollar un chatbot de primeros auxilios psicológicos para el manejo del estrés en estudiantes universitarios.

### 1.2. Objetivos específicos y trazabilidad con el ciclo de vida

| N.º | Objetivo específico | Fases asociadas |
|---|---|---|
| **OE1** | Identificar los requerimientos funcionales y no funcionales del chatbot, considerando las necesidades de orientación y apoyo emocional frente al estrés y la ansiedad académica en estudiantes universitarios. | Fase 1 (Planificación) y Fase 2 (Análisis) |
| **OE2** | Diseñar el flujo de conversación del chatbot, incluyendo maneras de manejo del estrés y las reglas de detección de riesgo para la derivación y conexión oportuna con ayuda profesional humana, así como la provisión de información sobre psicólogos y fundaciones de apoyo. | Fase 3 (Diseño) |
| **OE3** | Implementar un prototipo funcional del chatbot que integre las funciones de orientación, derivación profesional y remisión a contactos institucionales o fundaciones de apoyo, cumpliendo con las restricciones de seguridad y protección de datos definidas. | Fase 4 (Desarrollo), Fase 5 (Pruebas) y Fase 6 (Despliegue) |
| **OE4** | Evaluar la usabilidad y la utilidad percibida del prototipo en estudiantes universitarios. | Fase 5 (Pruebas — validación previa con asesoría psicológica y casos ficticios) y Fase 7 (Mantenimiento / evaluación) |

### 1.3. Alineación de entregables por cátedra

| Cátedra | Enfoque de evaluación | Entregables principales |
|---|---|---|
| **Metodología de la Investigación** | Coherencia entre problema, objetivos, marco teórico, metodología XP, calidad ISO/IEC 25010 y enfoque PAP (OMS / Manual ABCDE). | Documentos `/docs/01-planificacion.md` a `/docs/07-mantenimiento.md`. |
| **Arquitectura de Software** | Arquitectura monolítica modular, separación de responsabilidades, seguridad desde el diseño y escalabilidad futura. | Diseño modular (UI, detector de riesgo local, motor PAP, reglas JSON y `StorageRepository`). |
| **Implantación de Sistemas** | Control de versiones incremental, trazabilidad, pruebas y despliegue gratuito accesible desde teléfono. | Repositorio en GitHub con historial de versiones (`v0.1` a `v1.0`), despliegue estático y guía de mantenimiento. |

---

## 2. Alcance

### 2.1. Límites éticos y de seguridad obligatorios

1. **Público objetivo:** estudiantes universitarios **mayores de 18 años en general** (proyecto desarrollado en la UNEFA, Núcleo Falcón – Sede Coro).
2. **Alcance temático:** atiende únicamente **estrés académico y ansiedad leve**.
3. **Rol complementario:** ofrece apoyo inicial en primeros auxilios psicológicos; **no es un terapeuta ni reemplaza a un profesional**.
4. **Aviso transparente inicial:** indica desde el primer mensaje que es un bot y cuáles son sus límites.
5. **Prohibiciones absolutas:** no diagnostica trastornos, no recomienda medicamentos, no facilita información dañina y no se presenta como profesional de salud.
6. **Detección de riesgo prioritaria y local:** todo mensaje pasa primero por un detector de riesgo basado en reglas locales antes de responder. Debe operar aunque falle el internet o una futura IA.
7. **Derivación inmediata ante riesgo:** ante señales de suicidio, autolesión, violencia, crisis severa o peligro inmediato, abandona el flujo normal y recomienda buscar ayuda humana inmediata (911, persona de confianza y contactos de apoyo).
8. **Temas fuera de alcance:** menores de edad, trastornos diagnosticados, duelo, trauma, abuso, adicciones o seguimiento clínico reciben aviso claro de límites y derivación a ayuda profesional.
9. **Privacidad y consentimiento:** no se guardan datos personales ni conversaciones sin consentimiento explícito del usuario.
10. **Pruebas seguras:** las pruebas técnicas se realizan **solo con casos ficticios**. La revisión de reglas y mensajes por un profesional/asesor de psicología es **obligatoria** antes de cualquier uso con personas reales.

### 2.2. Alcance del MVP (`v1.0` — entrega primera semana de febrero de 2027)

- **PWA ligera** en HTML, CSS y JavaScript puro (sin frameworks pesados), instalable en teléfono y operativa sin internet tras la primera carga (`manifest.json` y *Service Worker* ligero).
- **Pantalla inicial:** aviso de bot y límites, confirmación de mayoría de edad (18+) y consentimiento explícito opcional para guardar historial en el dispositivo.
- **Pantalla de chat móvil:** interfaz ligera, clara y accesible.
- **Detector de riesgo local (reglas JSON):** contempla errores ortográficos comunes y expresiones venezolanas.
- **Derivación de emergencia y directorio:** activación inmediata ante riesgo con 911, persona de confianza, contactos de Coro/Falcón y líneas/fundaciones nacionales (ver sección 4, sujetos a verificación directa).
- **Flujo de apoyo PAP (OMS / Manual ABCDE):** escucha activa y validación (exámenes, entregas, carga académica, agotamiento), técnicas guiadas sencillas (respiración, pausas, organización del tiempo) y respuesta clara para temas fuera de alcance o no comprendidos.
- **Persistencia local opcional (Opción A):** guardado únicamente en el navegador del estudiante (`localStorage`) solo si acepta, con aviso para equipos compartidos y botón **"Borrar historial"** en un toque, aislado detrás de `StorageRepository`.
- **Pruebas y publicación:** casos ficticios bajo criterios **ISO/IEC 25010**, validación con asesor(a) de psicología, versionado progresivo en GitHub (`v0.1` a `v1.0`) y publicación estática gratuita.

### 2.3. Extensión opcional post-MVP (`v1.1` — solo si sobra tiempo tras cerrar `v1.0`)

- **Guardado en la nube (Opción B):** nuevo adaptador de `StorageRepository` con autenticación, consentimiento reforzado y respaldo local offline.

### 2.4. Visión Futura (`v2.0+` — contemplada en el diseño, NO construida en el MVP)

- Integración opcional de IA generativa vía *backend* ligero (claves API en `.env`, nunca en el código ni en Git), manteniendo el detector de riesgo local como capa 1 obligatoria.
- Soporte de directorios personalizables por región/ciudad o institución.
- Panel de estadísticas agregadas y 100% anónimas (sin texto de conversaciones ni datos identificables).
- Empaquetado opcional para tiendas móviles (TWA/Capacitor) si se requiere.

### 2.5. Comparativa: MVP vs. Extensión Opcional vs. Visión Futura

| Característica | MVP (`v1.0` — Feb. 2027) | Extensión opcional (`v1.1`) | Visión Futura (`v2.0+`) |
|---|---|---|---|
| **Interfaz móvil (PWA)** | Sí, HTML/CSS/JS puro | Igual | Igual (+ tiendas opcional) |
| **Funcionamiento offline** | Sí (*Service Worker* + JSON) | Sí (respaldo local) | Sí (detector de riesgo siempre offline) |
| **Detector de riesgo local** | Sí, reglas JSON + jerga venezolana | Igual | Capa 1 obligatoria antes de la IA |
| **Motor de respuestas** | Reglas locales y flujo PAP (ABCDE) | Igual | Híbrido (reglas + IA vía *backend*) |
| **Guardado de conversaciones** | **Opción A:** local (`localStorage`), con consentimiento y botón borrar | **Opción B:** nube con login y consentimiento reforzado | Local o nube según política institucional |
| **Cobertura y directorio** | Estudiantes universitarios en general (18+); contactos de Venezuela y referencia local Coro/Falcón | Igual | Directorios personalizables por región o institución |
| **Estadísticas** | No incluye | No incluye | Panel agregado 100% anónimo |
| **Costo operativo** | **0 USD** | Plan gratuito con límites | Según uso de *backend* / API |

---

## 3. Decisiones de Tecnología y Arquitectura Inicial

### 3.1. Comparativa: PWA vs. App Nativa

| Criterio | PWA (App Web Progresiva) | App Nativa (Android / iOS) |
|---|---|---|
| **Curva de aprendizaje** | Baja: HTML, CSS y JavaScript básicos. | Alta: Kotlin/Java, Swift o Flutter/React Native. |
| **Peso, internet y cortes de luz** | Muy ligera: solo editor y navegador; descargas mínimas. | Pesada: Android Studio, SDKs y emuladores (varios GB y alta RAM). |
| **Uso en teléfono** | Funciona en Android y iPhone e instalable en pantalla de inicio. | APK manual (solo Android) o Mac obligatorio para iOS. |
| **Modo sin internet** | Sí (*Service Worker* + JSON tras primera carga). | Sí, de forma nativa. |
| **Costos de publicación** | **0 USD** (hosting estático gratuito). | **25 USD** (Google Play) y **99 USD/año** (Apple Developer). |
| **Escalabilidad futura** | Alta: misma base conectable a *backend* para IA, nube y más sedes. | Mayor costo de mantener plataformas separadas. |

**Decisión adoptada:** **PWA en HTML, CSS y JavaScript puro**, por ser la alternativa más realista, ligera, gratuita y escalable para el plazo y las condiciones de conectividad del proyecto.

### 3.2. Estrategia de almacenamiento evolutivo (Opción A → posible Opción B)

El chat interactúa únicamente con una interfaz común `StorageRepository` (`guardar`, `leer`, `borrar`). En el MVP (`v1.0`) se implementa el adaptador local (`localStorage` con consentimiento y botón de borrado). Si sobra tiempo o en versiones futuras, se podrá sumar un adaptador remoto sin reescribir la lógica conversacional ni de seguridad.

---

## 4. Directorio Preliminar de Fundaciones y Contactos de Ayuda (Venezuela y Coro/Falcón)

> **Advertencia obligatoria:** datos recopilados de fuentes públicas el **25 de diciembre de 2026**. **Antes de publicar el chatbot**, deben verificarse directamente (por llamada/mensaje/visita) y validarse junto con el(la) asesor(a) de psicología.

### 4.1. Emergencia inmediata (24/7)

| Servicio | Alcance | Contacto | Notas | Estado |
|---|---|---|---|---|
| **VEN 911** | Emergencia y peligro inmediato (nacional) | `911` | 24/7. Complementar siempre con el llamado a una **persona de confianza**. | Por verificar localmente |

### 4.2. Contactos locales en Coro / Estado Falcón

| Institución / Servicio | Dirección / Referencia | Contacto | Notas | Estado |
|---|---|---|---|---|
| **Hospital Universitario de Coro "Dr. Alfredo Van Grieken"** — Servicio de Psiquiatría y Salud Mental ("Lcdo. Félix José Quiñonez") | Av. El Tenis con Av. Santa Rosa, Coro, Falcón | Tel. referencial: `(0268) 251-6433` | Emergencia 24 h y servicio de psiquiatría/psicología. Confirmar horarios vigentes de consulta externa. | Por verificar directamente |
| **Colegio de Psicólogos del Estado Falcón** (FPV) | Sin sede física publicada. Delegada gremial: Mariela Castorina Torres (FPV 4.262) | Tel.: `+58 424-649-8831`<br>Correo: `comitedepsicologiafalcon@gmail.com`<br>Instagram: `@psicofalcongremio` | Orientación gremial y enlace con psicólogos federados en Falcón. Fuente: `fpv.org.ve/colegios/`. | Por verificar directamente |
| **Cruz Roja Venezolana – Filial Coro** (Falcón) | Calle Buchivacoa entre Federación y Colón, Edif. Centro Clínico Solidario (al lado de Heladería Coro) | `@cruzrojave` | Fuente: `cruzroja.ve/nuestra-presencia/`. Confirmar presencialmente operatividad actual y si ofrecen psicología (existen reportes de cierre en mapas). | Por verificar directamente |

### 4.3. Líneas y fundaciones nacionales (atención remota en Venezuela)

| Organización / Servicio | Contacto | Horario y modalidad | Fuente / Notas | Estado |
|---|---|---|---|---|
| **Línea de Ayuda Psicológica (LAPSI)** — FPV | `+58 424-290-7338` (`0424-2907338`) | Vie–dom, 8:00 a. m. – 8:00 p. m. Gratuita (solo costo de llamada). | PAP e intervención en crisis. Fuentes: `fpv.org.ve/servicios/` y `findahelpline.com/es-ES/countries/ve`. | Por verificar directamente |
| **PPV y SEAPSI** — FPV | PPV: formulario en `fpv.org.ve/servicios/`<br>SEAPSI: WhatsApp `+58 424-204-1281`, `seapsi@fpv.org.ve` | PPV gratuito según disponibilidad. SEAPSI lun–vie 8:00 a. m. – 6:00 p. m. (tarifas solidarias). | Consulta de psicólogos federados en `sistema.fpv.org.ve/consulta-psicologos`. | Por verificar directamente |
| **Psicólogos Sin Fronteras Venezuela (PSF-V)** | `(0414) 285-1782`, `(0412) 550-7600`, `(0424) 292-5604`<br>Instagram: `@psfvenezuela` | Teléfono / WhatsApp (confirmar horario vigente). | ONG de asistencia psicosocial y PAP gratuitos. Fuente: Efecto Cocuyo (dic. 2026). | Por verificar directamente |
| **Primeros Auxilios Psicológicos – UCAB** (PsicoData) | `(0414) 121-7882` y `(0424) 172-3981` | Telefónico gratuito, anónimo y confidencial (confirmar horario vigente). | Escuela de Psicología UCAB. Fuente: Efecto Cocuyo (dic. 2026). | Por verificar directamente |
| **Aquí Estoy Chat** | WhatsApp vía `aquiestoy.chat` | Mensajería gratuita y anónima en español. | Acompañamiento emocional. Verificado en `findahelpline.com/es-ES/countries/ve` (oct. 2026). | Por verificar directamente |
| **0800-MUJERES** (INAMUJER) | `0800-685-3737` (`inamujer.gob.ve`) | 24/7 | Atención telefónica especializada para mujeres (incluye violencia de género). | Por verificar directamente |

- **Directorios adicionales:** `findahelpline.com/es-ES/countries/ve` y `apoyoemocionalvzla.com/necesito-ayuda/`.
- **Pendiente local:** consultar en la sede Coro de la UNEFA si existe algún canal de Bienestar Estudiantil u orientación académica.

---

## 5. Matriz de Riesgos y Mitigación

| ID | Riesgo | Probabilidad | Impacto | Estrategia de mitigación |
|---|---|---|---|---|
| **R1** | Falsos negativos en el detector de riesgo (ortografía, modismos venezolanos o frases implícitas). | Alta | Crítico | Reglas locales exhaustivas con normalización de texto, revisión con asesor(a) de psicología y pruebas con casos ficticios variados. |
| **R2** | Falta de psicólogo asignado en la sede UNEFA. | Alta | Alto | Validación con asesor(a) externo(a) de psicología; si se retrasa, limitar entrega de febrero a casos ficticios y condicionar OE4 a aprobación previa. |
| **R3** | Cortes eléctricos e internet limitado. | Alta | Alto | Herramientas ligeras, commits locales frecuentes, soporte PWA offline y respaldo local para defensa. |
| **R4** | Contactos de ayuda desactualizados o inactivos. | Media | Alto | Verificación directa antes de `v1.0` y priorización permanente del `911` y red personal. |
| **R5** | Curva de aprendizaje frente al plazo de 6 semanas. | Media | Alto | Desarrollo en incrementos pequeños sin frameworks complejos, probando cada paso. |
| **R6** | Privacidad del historial local en equipos compartidos. | Media | Alto | Consentimiento explícito, aviso visible y botón de **"Borrar historial"** en un toque; cero envío a servidores en el MVP. |
| **R7** | Desalineación entre código y requisitos de las tres materias. | Media | Medio | Un documento en `/docs` al cierre de cada fase y versiones etiquetadas en GitHub. |
| **R8** | Expansión prematura de alcance (nube o IA antes de cerrar MVP). | Media | Alto | Alcance congelado en `v1.0`; nube (`v1.1`) e IA (`v2.0+`) solo después de validar el MVP. |

---

## 6. Cronograma Iterativo (6 Semanas: 26 dic. 2026 – 6 feb. 2027)

| Semana / Fechas | Fase(s) | Actividades principales e hitos | Documento `/docs` | Etiqueta Git |
|---|---|---|---|---|
| **Sem. 1** (26 dic. – 1 ene.) | Fase 1 (cierre) y Fase 2 (Análisis) | Aprobar Planificación; redactar RF, RNF (ISO/IEC 25010), casos de uso e historias XP; iniciar verificación de contactos. | `01-planificacion.md`<br>`02-analisis.md` | `v0.1-analisis` |
| **Sem. 2** (2 – 8 ene.) | Fase 3 (Diseño) | Arquitectura monolítica modular, flujo PAP-ABCDE, reglas de riesgo, esquema de datos y pantallas móviles. **Hito:** primera revisión con asesoría psicológica. | `03-diseno.md` | `v0.2-diseno` |
| **Sem. 3** (9 – 15 ene.) | Fase 4 (Desarrollo — Inc. 1) | Estructura base; pantalla inicial (bot, límites, 18+, consentimiento); chat móvil; `StorageRepository` Opción A + borrar historial. | `04-desarrollo.md` (inicio) | `v0.3-chat-base` |
| **Sem. 4** (16 – 22 ene.) | Fase 4 (Desarrollo — Inc. 2 y 3) | Detector de riesgo local (JSON + jerga venezolana); derivación verificada; apoyo PAP y técnicas; fuera de alcance; PWA offline. | `04-desarrollo.md` (cierre) | `v0.4-mvp-funcional` |
| **Sem. 5** (23 – 29 ene.) | Fase 5 (Pruebas) | Casos ficticios (riesgo, apoyo, ambiguos, fuera de alcance, offline, borrado) y evaluación ISO/IEC 25010. **Hito obligatorio:** aprobación del asesor de psicología antes de pruebas con estudiantes (OE4). | `05-pruebas.md` | `v0.9-rc` |
| **Sem. 6** (30 ene. – 6 feb.) | Fase 6 (Despliegue) y Fase 7 (Mantenimiento) | Publicación gratuita, prueba en teléfono (online/offline), guía de mantenimiento, hoja de ruta (`v1.1`/`v2.0+`) y preparación de defensa. | `06-despliegue.md`<br>`07-mantenimiento.md` | `v1.0-mvp` |

---

## 7. Criterios de Aprobación de la Fase 1

- [x] Ficha, objetivos y trazabilidad con las tres materias verificados.
- [x] Separación clara entre MVP (`v1.0`), extensión opcional (`v1.1`) y visión futura (`v2.0+`).
- [x] Stack PWA (HTML/CSS/JS puro) y estrategia `StorageRepository` (Opción A → posible Opción B) confirmados.
- [x] Reglas de seguridad y validación psicológica definidas.
- [x] Cronograma al 6 de febrero de 2027 revisado y aprobado.
