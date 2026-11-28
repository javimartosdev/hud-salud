# Diagnóstico: por qué no llega nada del iPhone (v3 → v4)

## Causas más probables

1. **Base64 con saltos de línea.** v3 llama a `base64Encode(@datos)` sin decir nada de los saltos, así que Atajos usa su valor por defecto (cada 76 caracteres). El comentario dice «sin saltos», pero el código no lo hace. GitHub contesta 422 y no guarda nada.
2. **iPhone bloqueado a las 23:30.** Con el iPhone bloqueado, Salud está cifrado y Atajos no puede leerlo. La búsqueda falla o vuelve vacía. Si además la automatización tiene activado «Preguntar antes de ejecutar», o «Notificar al ejecutar» se queda esperando, no llega a ejecutarse nunca.
3. **JSON mal formado.** `"muestras": "{@muestras}"` y `"pasos": "{@pasos}"` meten los diccionarios y las listas como **texto** dentro del diccionario, no como objetos y arrays. Aunque el PUT funcionara, el normalizador recibiría cadenas en vez de listas.
4. **Permisos de Salud.** Atajos solo puede leer los tipos que se aceptaron al ejecutarlo a mano la primera vez. Si esa primera ejecución no se hizo (o se pulsó «No permitir»), todo vuelve vacío.
5. **Límite de 400 muestras.** Pasos y energía activa generan cientos de muestras al día: 400 cubren solo 2 o 3 días, y recorrer 400 elementos con varias acciones cada uno es lento. En segundo plano, iOS puede cortar el Atajo.

## Qué cambia en v4

- Base64 con `rawAction("is.workflow.actions.base64encode")` y `WFBase64LineBreakMode: "None"`.
- `muestras` y cada lista se meten con «Establecer valor del diccionario» (`setvalueforkey`), así se guardan como objeto y arrays reales. Cada lista empieza en `[]` y solo se sustituye si hay muestras.
- GET → si hay `sha`, PUT con sha; si no lo hay (404), PUT sin sha.
- Si Salud no devuelve **ninguna** muestra, el Atajo no sube nada y avisa, para no machacar con un archivo vacío los datos que ya hay en GitHub.
- Pasos y energía activa van agrupados por día (`WFHKSampleFilteringGroupBy: "Day"`): una muestra por día, 30 días caben de sobra. Si tu versión de iOS no reconoce esa clave, la ignora y se comporta como en v3.
- Aviso final: «Subido OK», «PRUEBA OK» o el estado y el mensaje de GitHub con una pista según el código.
- `const modoPrueba = false` al principio. Con `true`, no lee Salud y sube un JSON mínimo (`ejemplo: true`, `prueba: true`, fecha y listas vacías).
- Entrenos: siguen en `[]`. Meter una acción de entrenamientos que no he podido comprobar podría impedir que el Atajo se importe. Quedan para v5, cuando v4 ya suba datos.

## Cosas del iPhone que impiden que llegue nada

- **Ajustes → Salud → Acceso a datos y dispositivos → Atajos**: activa la lectura de Pasos, Sueño, Energía activa, FC en reposo, VFC y Peso.
- **Automatización**: en la automatización, marca «Ejecutar inmediatamente» y desactiva «Notificar al ejecutar». Si no, a las 23:30 no se ejecuta.
- **Bloqueo**: a las 23:30 el iPhone suele estar bloqueado y entonces no se puede leer Salud. Te recomiendo cambiar el disparador a uno que ocurra con el iPhone desbloqueado: «Alarma → Al detenerse» (por la mañana), o «Al abrir una app» que uses cada noche. Por la mañana, además, el sueño de esa noche ya está registrado.
- **Modo de bajo consumo** o batería muy baja: iOS puede posponer o cortar la automatización.
- **Ajustes → Atajos → Avanzado → «Permitir compartir grandes cantidades de datos»**: actívalo, porque el JSON de 30 días es grande.
- **Primera ejecución**: hazla a mano con el ▶︎. Ahí salen los permisos de red («¿Permitir conectarse a api.github.com?») y de Salud. Contesta «Permitir siempre».

## Riesgos de compilación que conviene revisar

- `"WFInput": "${@item}"` es el mismo patrón que v3. Después de compilar, abre el Atajo y comprueba que «Obtener detalles de la muestra» y «Establecer valor del diccionario» muestran la variable en azul (Elemento repetido, muestras…), no el texto `$…`.
- Si Cherri no acepta `if modoPrueba == true`, cambia `modoPrueba` a un número (`0` o `1`) y compáralo con `== 1`.
- El normalizador (`scripts/normalizar.py`) está en el repo privado y no lo he podido leer. Comprueba que acepta un crudo con `prueba: true` y listas vacías.
