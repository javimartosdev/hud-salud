# Cómo conectar Apple Salud con tu HUD

Guía pensada para si no has creado nunca un Atajo. Versión visual: [guia-atajo.html](guia-atajo.html) ([PDF](guia-atajo.pdf)). Si prefieres el recetario largo, acción por acción: [ATAJO-IOS-manual.md](ATAJO-IOS-manual.md). Hay un **archivo de un toque** (recomendado) y, al final, el camino manual.

Hasta que el Atajo funcione, la web muestra **datos de ejemplo**, etiquetados como tal.

## Camino rápido

### Bloque A. Token de GitHub (una sola vez)

El token es una llave. Cópialo una vez y pégalo **solo** en el Atajo. No lo envíes por WhatsApp, no lo guardes en Notas, no lo subas al repo y no lo pegues en un chat. Si se filtra, revócalo y crea otro.

1. Entra en [github.com](https://github.com) con la cuenta **javimartosdev** (la personal, no la de Tribu).
2. Foto de perfil → **Settings** (Ajustes) → al final, **Developer settings**.
3. **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
4. Nombre, por ejemplo `Atajo HUD Salud`. Caducidad: 90 días (o la que quieras).
5. **Resource owner:** javimartosdev. **Repository access:** **Only select repositories** → únicamente `hud-salud-datos`. Ningún otro repo.
6. **Repository permissions** → **Contents** = **Read and write**. Nada más.
7. **Generate token**. Copia el valor (empieza por `github_pat_`). GitHub solo te lo enseña ahora.

### Bloque B. Instalar con un toque (desde el iPhone)

8. En Safari, abre la web del HUD y toca **Instalar el Atajo HUD Salud**, o este archivo: [atajos/HUD-Salud.shortcut](atajos/HUD-Salud.shortcut)  
   Dirección completa: `https://javimartosdev.github.io/hud-salud/atajos/HUD-Salud.shortcut`
9. Si Safari lo descarga, ábrelo en la app **Archivos** (Descargas) y toca `HUD-Salud.shortcut`. Si iOS dice que no es fiable: **Ajustes → Atajos → Permitir atajos no fiables**, y vuelve a abrirlo.
10. Al instalar, Atajos te hará **una pregunta**: pega ahí el token y toca **Añadir atajo**. El token no va dentro del archivo.
11. Ejecuta **HUD Salud** una vez. Acepta los permisos de Salud (entrenos, sueño, pasos, energía activa, FC en reposo, VFC y peso). Si va bien, aparece la notificación «Los datos de Salud se han enviado a tu HUD.»

### Bloque C. Automatización todas las noches a las 23:30

La automatización no se puede meter en el archivo: se crea a mano, una vez.

12. App **Atajos** → pestaña de abajo **Automatización**.
13. **+** o **Nueva automatización** → **Hora del día**.
14. Hora **23:30**, recurrencia **Diariamente**.
15. Elige **Ejecutar de inmediato**. No elijas «Preguntar al ejecutar».
16. **Añadir acción** → el Atajo **HUD Salud** → **OK** / **Listo**.

El iPhone tiene que estar encendido (puede estar bloqueado).

### Bloque D. Frase de paso (cuando lleguen datos reales)

17. Los datos reales se publican cifrados. Elige una frase de paso larga (no es la contraseña de GitHub ni el token):
    1. Repo `hud-salud-datos` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
    2. Nombre `CLAVE_SALUD`, valor tu frase → **Add secret**.
    3. Otro secret `TOKEN_PUBLICO`: un **segundo** token fino, con acceso **solo** al repo público `hud-salud` y **Contents: Read and write**. Lo usa la Action para publicar, no el Atajo.
    4. Cuando la web deje de decir «Datos de ejemplo», escribe en ella la misma frase. Se queda solo en tu navegador.

## Si algo falla

- Permisos: app **Salud** → tu foto → apps/fuentes → **Atajos**, y permite la lectura de cada tipo.
- Error 404/409: tiene que existir `data/salud-crudo.json` en el repo privado.
- 401/403: token mal, caducado o sin acceso a `hud-salud-datos`. Crea otro (pasos 3-7 y 10).
- No salen entrenos: en el Atajo, en **Buscar muestras de Salud** de entrenos, el tipo debe ser Entrenamientos / Workouts.
- La web sigue en ejemplo: espera a que corra el Atajo y la Action; recarga la pestaña.

## Camino alternativo, a mano

Solo si no puedes instalar el archivo. App **Atajos** → **+** → **Nueva atajo**, y añade una a una:

1. **Buscar muestras de Salud** (últimos 30 días) para Pasos, Sueño, Energía activa, FC en reposo, VFC, Peso y Entrenamientos.
2. **Repetir con cada** + **Obtener detalles de la muestra de Salud**.
3. **Diccionario** con el formato de `data/salud-crudo.json` (véase FORMATO.md).
4. **Codificar** (Base64).
5. **Obtener contenido de URL** (GET) a `https://api.github.com/repos/javimartosdev/hud-salud-datos/contents/data/salud-crudo.json` con cabecera `Authorization: Bearer …` y `Accept: application/vnd.github+json`, y guarda el `sha`.
6. Otro **Obtener contenido de URL** (PUT) con `message`, `content` (el Base64) y `sha`.
7. **Mostrar notificación** si ha ido bien.

Luego crea la automatización del bloque C. El archivo de un toque te ahorra este camino.

Si hay un pinchazo fuerte o que se irradia, para y consulta a un fisioterapeuta.
