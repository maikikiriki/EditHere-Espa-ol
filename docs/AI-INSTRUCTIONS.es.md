# Análisis de IA en el escritorio

[English](AI-INSTRUCTIONS.en.md) · [简体中文](AI-INSTRUCTIONS.md)

EditHere puede convertir capturas, desplazamientos y anotaciones en instrucciones de texto. El proveedor de visión recibe las imágenes en una petición independiente que consume saldo de tu API. Al copiar el resultado al asistente solo transfieres texto. Esta función está en pruebas. Revisa la interpretación antes de aplicarla.

## Configuración

1. En Ajustes, abre Laboratorios y activa el análisis de IA. Viene desactivado. Puedes seguir enviando comentarios al asistente o copiando el JSON sin activarlo.
2. Elige un proveedor e introduce una clave de su plataforma para desarrolladores. Comprueba la dirección, el modelo y el protocolo. En GLM y Kimi, elige la región adecuada. Las cuentas y los créditos de China, del servicio global y de Coding Plan pueden ser distintos.
3. Prueba la conexión. Esta prueba usa la clave que acabas de introducir y una imagen pequeña incluida en la aplicación. La captura actual queda fuera de la prueba.
4. Guarda la configuración. Para eliminar una clave, bórrala y guarda los cambios. Desactivar la función conserva los ajustes.

Puedes elegir un servicio personalizado. Las opciones avanzadas permiten cambiar el protocolo, el tiempo de espera y las instrucciones adicionales, por ejemplo, el idioma de respuesta. Puedes editar o restaurar las instrucciones del sistema. Guarda primero el texto y luego los ajustes. Consulta los [proveedores y sus fuentes](ai-providers.md) en chino.

## Análisis y entrega

1. Termina las anotaciones y abre el análisis de IA en la barra inferior del editor. En el editor nativo también está disponible al consultar el JSON.
2. Revisa las imágenes, el proveedor y el modelo. El diálogo toma una instantánea al abrirse y espera a que inicies el análisis para enviarla.
3. Comprueba los objetos, comentarios, valores y avisos. Edita el texto antes de copiarlo o guardarlo como TXT o Markdown en UTF-8.

En los conjuntos de imágenes solo se envían las páginas anotadas o modificadas, identificadas por número y nombre. Las notas generales pueden enviarse como texto. Si es necesario, la aplicación agrupa las páginas en lotes, conserva juntas las imágenes originales y ajustadas y combina los resultados cuando se han procesado todos los lotes.

Para cancelar, cierra el diálogo o pulsa Detener. Las solicitudes fallidas, canceladas o caducadas no se repiten automáticamente. Guarda el proyecto por separado para conservar las imágenes y anotaciones.

El modelo describe los objetos, sus relaciones y los cambios. La aplicación conserva los comentarios, las coordenadas, la escala, los desplazamientos y los tiempos del vídeo. Los movimientos se miden sobre la imagen original. Las anotaciones normales y secundarias usan la disposición ajustada. Las unidades son píxeles de imagen, que pueden diferir de los píxeles CSS. Cada fotograma modificado aporta el original y la versión ajustada a resolución completa. En el menú ⋯ de la opción de copiar el contenido JSON puedes decidir si incluyes la imagen original.

## Límites y privacidad

Cada análisis admite 100 objetos y 8 fotogramas como máximo. Cada petición admite 16 imágenes y 32 MiB en total, con hasta 5 MiB por PNG. El proveedor puede imponer otros límites. Si se superan, la aplicación avisa. También rechaza respuestas truncadas o incompletas. La validación numérica y estructural no garantiza la precisión visual. Conserva el proyecto original.

QtKeychain guarda las claves en el almacén de credenciales de Windows, el llavero de macOS o el servicio de credenciales del escritorio Linux. Si el almacén no está disponible, la aplicación muestra un error. Las claves quedan fuera de los proyectos, el JSON de anotaciones, los ajustes ordinarios y los registros. Esta función no lee las claves de otros asistentes ni cambia sus ajustes.

La versión de escritorio usa una API independiente. La delegación del análisis a una conversación externa mediante MCP aún no está conectada.
