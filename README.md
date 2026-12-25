# Proyecto Ermitaño 2027

App web instalable (PWA) en HTML, CSS y JavaScript, sin librerías ni servidor. Los datos viven en IndexedDB, dentro del navegador de tu teléfono.

## Carpetas

| Ruta | Qué contiene |
|---|---|
| `index.html`, `manifest.webmanifest`, `sw.js` | Página, datos de instalación y modo sin conexión |
| `css/app.css` | Todo el diseño; los colores están en `:root` |
| `js/app.js` | Arranque, navegación y acciones de los botones |
| `js/core/` | Base de datos, reglas de cálculo, fechas, detección de riesgo e interfaz común |
| `js/data/` | Rutina inicial, entrenamientos y versículos |
| `js/acciones/` | Qué hace cada botón y formulario de Hábitos y Cuerpo |
| `js/views/` | Una vista por sección |

## Probarla en tu PC

Abre una terminal en esta carpeta y ejecuta `npx serve` (con Node) o `python -m http.server 8000`. Luego entra a la dirección que aparece. Abrir `index.html` con doble clic no funciona: los módulos necesitan un servidor.

## Instalarla en Android, gratis

1. En github.com crea un repositorio, por ejemplo `ermitano`.
2. Sube el **contenido** de esta carpeta, con `index.html` en la raíz.
3. En Settings → Pages elige la rama `main` y la carpeta `/ (root)`.
4. Abre en Chrome del teléfono la dirección que te da GitHub.
5. En la app, entra en Ajustes → Instalar, o usa el menú de Chrome → Añadir a pantalla de inicio.

El código quedará público, pero tus registros no: nunca salen del teléfono. No subas tus copias de seguridad al repositorio.

Al publicar cambios, sube el número de `VERSION` en `sw.js`.

## Mentor IA (`asistente/`)

Asistente de conversación con cinco modos: Mentor, Profesor, Programación, Tareas y Corrector. Se abre desde Ajustes → Abrir Mentor, o en `/ermitano/asistente/`. Puede usar dos motores:

**Ollama en tu PC (gratis).** Instala un modelo, por ejemplo `ollama pull llama3.2`. Para que la página pueda hablar con Ollama, ciérralo y en PowerShell ejecuta una sola vez:

```
setx OLLAMA_ORIGINS "https://novaniaco.github.io"
```

Vuelve a abrir Ollama. En Mentor → ⚙ elige Ollama, toca «Buscar modelos instalados» y guarda. Solo funciona en la compu donde corre Ollama.

**API de Claude (de pago, funciona en el celular).** Crea una clave en console.anthropic.com, recarga saldo y pégala en Mentor → ⚙. La clave se guarda solo en ese navegador: nunca la pongas en el código ni en GitHub.

Opcionalmente puede usar tu nombre y tu cumplimiento semanal del Proyecto Ermitaño. Nunca envía tu diario ni tus registros de hábitos.

## Fases

- [x] 1. Arquitectura
- [x] 2. Dashboard y rutina diaria. Se adelantaron: ayuda en crisis, copias de seguridad, instalación y uso sin conexión
- [x] 3. Hábitos, impulsos, historial y estadísticas
- [x] 4. Entrenamiento, nutrición y evolución física
- [x] Actualización: colores y tipografías, botón atrás, Sistema de niveles, calendario de hábitos editable, nuevo logo, motivación, estudio bíblico ampliado y diario guiado
- [ ] 5. Mente y estudio
- [ ] 6. Espíritu y estudio bíblico
- [ ] 7. El consejo del sabio y diario
- [ ] 8. PIN, cifrado y pruebas finales

## Límites

Las fotos no entran en la copia de seguridad. Las kilocalorías son un punto de partida (Mifflin-St Jeor × 1,8 + 250) que se corrige con tu peso.
La detección de riesgo busca frases conocidas y puede equivocarse. No es una evaluación ni avisa a nadie. El texto bíblico es Reina-Valera 1909, de dominio público. Las letras son Schibsted Grotesk, Rajdhani, Atkinson Hyperlegible y Nunito, todas con licencia OFL. Las frases de motivación son originales de la app.
