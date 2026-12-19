# Usar EditHere con un asistente de IA

Desde la carpeta del programa, abre PowerShell con la misma cuenta y el mismo nivel de permisos que el escritorio. Una instancia de EditHere con privilegios de administrador desactiva la comunicación local con los asistentes. No eleves los permisos para resolver un error de conexión.

## Comprobar la instalación

```powershell
.\edithere-cli.exe --version
.\edithere-cli.exe --help
.\edithere-cli.exe status
.\edithere-cli.exe windows
```

Los dos últimos comandos consultan el estado y enumeran las ventanas. Los títulos pueden contener datos privados. En la CLI unificada, `node cli/edithere.mjs doctor` muestra el diagnóstico y `node cli/edithere.mjs doctor --json` conserva la salida para herramientas. Si no se encuentra el escritorio, comprueba PATH, la variable EDITHERE_CLI y la ubicación del ejecutable. Vuelve a abrir la terminal tras instalar.

## Capturar, anotar y entregar

```powershell
$carpeta = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $carpeta | Out-Null
.\edithere-cli.exe capture --annotate --output "$carpeta\comentarios.json" --preview
```

Se abre el editor en la pantalla del puntero. Marca los detalles, escribe tus indicaciones y pulsa **Finalizar y volver a la IA**. Hasta entonces, el asistente debe esperar. Para elegir el destino, usa solo una opción entre `--screen`, `--window "Título"` y `--window-id ID`. El comando `capture` sin opciones solo solicita una captura y no inicia una sesión de IA. Con `capture --output "$carpeta\captura.png"` se escribe un PNG sin abrir el editor.

Para trabajar sobre un archivo existente, cambia la ruta de entrada del ejemplo. La carpeta de destino debe existir. Usa nombres nuevos para el JSON y sus imágenes.

```powershell
.\edithere-cli.exe annotate ".\ejemplo.png" --output "$carpeta\revision.json" --page-context "Página de inicio"
.\edithere-cli.exe export ".\proyecto.edithere" --output "$carpeta\entrega.json" --embed-image
```

- `open` abre una imagen, vídeo o proyecto sin esperar comentarios. `annotate` espera la entrega. `export` genera los comentarios de un proyecto.
- Si no eliges otra opción, envía el JSON y las imágenes adjuntas sin cambiar sus nombres. `--embed-image` incluye los originales. `--no-image` guarda solo sus metadatos y exige que el destinatario tenga los mismos originales. `--preview` añade vistas previas PNG numeradas.
- En conjuntos de imágenes, conserva los identificadores del manifiesto `edithere-image-set-1`. Solo se devuelven las páginas anotadas. En vídeo, `video-feedback-1` relaciona objetos y fotogramas mediante `frameId`. El vídeo se referencia por su ruta.
- Al cancelar o agotarse el tiempo no se genera el archivo de comentarios. Puedes cambiar el límite de 1800 segundos con `--timeout` entre 1 y 86400. Revisa los cambios que siguen abiertos antes de repetir la operación.

## Integración y diagnóstico

Usa `node cli/edithere.mjs init --dry-run` para ver qué asistentes se configurarían. Selecciona solo el asistente deseado mediante `--host`. Con `init --update` se actualizan las skills instaladas. Revisa las rutas tras mover una instalación portable. El comando `node cli/edithere.mjs mcp` inicia el servidor mediante stdio. Mantén stdout reservado para el protocolo. No publiques los tokens, rutas privadas ni capturas de la sesión.

El resultado de una operación nativa es un objeto JSON UTF-8. Consulta el código de salida en `$LASTEXITCODE`.

| Código | Significado |
|---|---|
| 0 | Operación correcta |
| 2 | Argumentos o protocolo no válidos, o destino ambiguo |
| 3 | Servicio no disponible |
| 4 | Aplicación ocupada |
| 5 | Error de lectura o escritura |
| 6 | Cancelación |
| 7 | Tiempo de espera agotado |
| 8 | Se requiere acceso al escritorio de la sesión actual |

Consulta también la especificación original en AGENT-CLI.md y los esquemas del directorio schema.
