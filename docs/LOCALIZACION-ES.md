# Desarrollo de la localización española

Esta adaptación no oficial está en revisión. Las traducciones se han preparado con modelos locales de traducción automática (Bergamot) y correcciones manuales. La cobertura de claves no mide la calidad lingüística ni la cobertura de todas las pantallas. Se mantienen las licencias y las restricciones de [marca](../TRADEMARK-POLICY.md).

Consulta la [guía de Windows](../packaging/LEEME.es.txt) y la [guía de análisis de IA](AI-INSTRUCTIONS.es.md). El actualizador original puede instalar una versión sin esta localización. Guarda los proyectos antes de probar una actualización.

## Comprobar cambios del proyecto original

1. Conserva los valores de los enumerados y los identificadores de los protocolos. Actualiza los tres catálogos Qt con Linguist 6.8.3 y revisa las entradas nuevas. Vuelve a generar cada recurso con `lrelease app/translations/edithere_es_ES.ts -qm app/translations/built/edithere_es_ES.qm` y el nombre de idioma correspondiente.
2. Actualiza las claves de React y ejecuta `python scripts/check-spanish.py`, `python scripts/check-translations.py --lupdate RUTA_A_LUPDATE` y `python scripts/check-packaging.py`. En frontend usa Node 22, `npm ci`, `npm run build` y `node --test tests/*.cjs` con EDITHERE_BROWSER_PATH apuntando a Chromium.
3. Revisa los textos estáticos web en web/src/es_ES.json. Conserva identificadores y datos de usuario. Ejecuta `npm ci --prefix web/mcp` y `node web/mcp/build.mjs` desde la raíz. El generador permite reproducir las fuentes chinas con EDITHERE_WEB_LOCALE=zh_CN. Antes de entregar, regenera en español sin esa variable. Revisa también los hashes de web/mcp/build-info.json si cambia CMakeLists.txt.
4. Prueba los idiomas originales y el español en una instalación limpia y con preferencias guardadas. Comprueba el tamaño de etiquetas, menús y diálogos a varias escalas, la captura, OCR, los permisos, la edición y la equivalencia de proyectos. Ejecuta `python scripts/validate-exports.py` tras generar los ejemplos nativos en artifacts/native-ui.

## Windows x64 sin publicar versiones

El flujo .github/workflows/windows-es.yml está limitado a localizacion-es. Se inicia con un envío a esa rama en un repositorio con Actions habilitado. También admite ejecución manual si GitHub ya reconoce el flujo en la rama predeterminada. Para obtener los archivos sin distribuir públicamente la marca usa una copia privada autorizada con esa misma rama y revisa el trabajo build-windows.

El flujo instala Qt 6.8.3, MinGW 13.1, WebView2 y NSIS. Compila el frontend y el escritorio, ejecuta las pruebas seleccionadas de Windows y genera los paquetes en dist. En repositorios privados, descarga windows-build desde los artefactos de la ejecución aprobada durante los siete días siguientes. No se crea ninguna release ni se firman los paquetes. En repositorios públicos el flujo omite la subida de binarios.

Quedan pendientes la revisión lingüística y visual completa, los textos ajenos a los catálogos, parte de la documentación y de los diagnósticos, y la validación real de instalación, actualización, recuperación, desinstalación y uso portable. Antes de redistribuir, resuelve los permisos de marca o utiliza una identidad propia.
