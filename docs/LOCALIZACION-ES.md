# Desarrollo de la localización española

Esta adaptación no oficial está en revisión. Las traducciones se han preparado con modelos locales de traducción automática (Bergamot) en una primera fase. Después se revisaron las entradas manualmente y se añadieron frases completas para los textos web que combinan varios idiomas. La cobertura de claves no mide la calidad lingüística ni la cobertura de todas las pantallas. Se mantienen las licencias y las restricciones de [marca](../TRADEMARK-POLICY.md).

Consulta la [guía de Windows](../packaging/LEEME.es.txt) y la [guía de análisis de IA](AI-INSTRUCTIONS.es.md). También están disponibles el [manual breve](../README.es.md) y la [guía de CLI y MCP](AGENT-CLI.es.md).

## Comprobar cambios del proyecto original

1. Conserva los valores de los enumerados y los identificadores de los protocolos. Actualiza los tres catálogos Qt con Linguist 6.8.3 y revisa las entradas nuevas. Vuelve a generar cada recurso con `lrelease app/translations/edithere_es_ES.ts -qm app/translations/built/edithere_es_ES.qm` y el nombre de idioma correspondiente.
2. Actualiza las claves de React y ejecuta `python scripts/check-spanish.py`, `python scripts/check-translations.py --lupdate RUTA_A_LUPDATE` y `python scripts/check-packaging.py`. En frontend usa Node 22, `npm ci`, `npm run build` y `node --test tests/*.cjs` con EDITHERE_BROWSER_PATH apuntando a Chromium.
3. Revisa los textos estáticos web en web/src/es_ES.json y web/src/es_ES.phrases.json. Conserva identificadores y datos de usuario. Ejecuta `npm ci --prefix web/mcp` y `node web/mcp/build.mjs` desde la raíz. El generador permite reproducir las fuentes chinas con EDITHERE_WEB_LOCALE=zh_CN. Antes de entregar, regenera en español sin esa variable. Revisa también los hashes de web/mcp/build-info.json si cambia CMakeLists.txt.
4. Prueba los idiomas originales y el español en una instalación limpia y con preferencias guardadas. Comprueba el tamaño de etiquetas, menús y diálogos a varias escalas, la captura, OCR, los permisos, la edición y la equivalencia de proyectos. Ejecuta `python scripts/validate-exports.py` tras generar los ejemplos nativos en artifacts/native-ui.

## Generar los paquetes en Windows 11 x64

Abre PowerShell de 64 bits en la raíz de la rama localizacion-es, preferiblemente en una ruta corta con permisos de escritura. Si has descargado el código en un ZIP, extráelo entero. Revisa el script antes de ejecutarlo. Necesitas conexión para descargar dependencias y espacio para el SDK, los objetos compilados y las copias de los paquetes.

```powershell
powershell.exe -NoProfile -File .\COMPILAR-WINDOWS-ES.ps1
```

El script comprueba Python x64 (3.10 a 3.13), Node.js 22 y NSIS 3. Si faltan, avisa antes de usar winget. Si ya hay otro Node activo, selecciona la versión 22 antes de compilar. El script no modifica la política de ejecución de Windows. Si una directiva corporativa lo bloquea, solicita una copia autorizada al administrador.

El entorno local en .tools conserva Python, Qt 6.8.3, MinGW 13.1 y el SDK WebView2 1.0.3537.50. El script aprovecha CMake 3.24 o posterior y Ninja disponibles o instala CMake 3.31.6 y Ninja 1.13.0 si son necesarios. No sustituye una instalación externa de Qt. Usa la copia del proyecto. No se garantiza una compilación idéntica byte a byte entre versiones de las herramientas.

Cada ejecución genera su propia carpeta dist/es-FECHA-HORA con el instalador terminado en -setup.exe, el ZIP portable y SHA256SUMS.txt. Espera al mensaje final. Si algo falla, revisa .tools/compilacion-*.log antes de repetir. No utilices paquetes parciales. Puedes contrastar los hashes con este comando desde la carpeta de resultados.

```powershell
Get-FileHash -Algorithm SHA256 -Path *.exe,*.zip
```

El flujo windows-es.yml llama al mismo script con Windows PowerShell, Python 3.12 y las dependencias principales ya instaladas. Después ejecuta pruebas adicionales de vídeo, OCR, integración, recuperación e instalación. El script local no publica ni envía paquetes. El flujo omite los artefactos en repositorios públicos. Los hashes permiten detectar cambios en los archivos y no equivalen a una firma del editor.

## Actualizaciones y marca

La comprobación al inicio está activada por defecto. En app/controller.cpp, «Ver actualización» abre los ajustes. En el escritorio nativo y en la interfaz React, instalar requiere pulsar «Actualizar ahora». La actualización utiliza las fuentes originales y puede sustituir esta adaptación. Se ha añadido un aviso a los mensajes de versión disponible en español. Conserva la comprobación de firmas, certificados y sumas de verificación. Para mantener el idioma, incorpora los cambios del original a la rama de localización, valida los catálogos y vuelve a compilar. No distribuyas los binarios de marca sin autorización.

## Comprobaciones manuales

- [ ] En un perfil de prueba, contrasta el SHA-256, abre el instalador y comprueba la ruta, las opciones, los avisos y el inicio en español. Comprueba el ZIP en otra carpeta con la aplicación cerrada.
- [ ] Prueba al 100 %, 125 %, 150 % y 200 % de escala. Revisa los menús, las pestañas de ayuda, los botones de guardado, las notificaciones y el panel de IA con una ventana estrecha y maximizada.
- [ ] Cambia de idioma, reinicia y comprueba que se conserva. Vuelve al español. Prueba el tema claro, oscuro y del sistema.
- [ ] Captura una ventana y una región, desplázate, fija una imagen y prueba el OCR con un idioma instalado. Comprueba deshacer, rehacer y los atajos.
- [ ] Anota un rectángulo y un punto, mueve un componente, guarda y reabre el proyecto. Compara los comentarios al copiar JSON con y sin imagen. Conserva los originales.
- [ ] Importa varias páginas y un vídeo. Anota dos fotogramas, guarda el proyecto y vuelve a vincular el vídeo. Prueba la CLI, la cancelación y la devolución de anotaciones al asistente con material de prueba.
- [ ] Busca actualizaciones y cierra el aviso sin instalar. Comprueba que sigues en la versión española. Exporta los diagnósticos y comprueba que puedes abrir la carpeta.
- [ ] Cierra EditHere desde la bandeja. Desinstala la copia de prueba y comprueba que se conservan los proyectos personales.

El control CLA Assistant depende de pull_request_target en la rama base. Si figura startup_failure sin trabajos ni anotaciones, el flujo no llegó a ejecutar scripts/cla-check.cjs. El administrador debe revisar la configuración de Actions y los diagnósticos del evento. No se debe cambiar a ejecutar código de la PR con permisos de escritura ni dar por aceptado el acuerdo.
