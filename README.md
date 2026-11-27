# HUD Salud

Web personal de **Javier Martos**: un «HUD» con mis datos de Apple Salud y mi rutina de fuerza en casa (4 días, mancuernas de 2 a 24 kg, ~45 min). Proyecto personal.

Se publica gratis en GitHub Pages: **https://javimartosdev.github.io/hud-salud/**

Es HTML, CSS y JavaScript estáticos: sin servidor, sin npm y sin compilar nada. Se puede instalar en el móvil como app (PWA).

## Qué hace

- **Hoy:** qué sesión toca (siguiendo el orden de la rutina y la regla de las 48 h), mejor hora según el turno, resumen rápido de salud e historial.
- **Rutina:** los 4 días, calentamiento y core, por día o por grupo muscular, con ilustraciones y cómo se hace cada ejercicio.
- **Sesión:** tachar series con botones grandes, temporizador de descanso (60/90 s), peso usado por ejercicio. Todo se guarda en el navegador (`localStorage`, prefijo `hud-salud-`) y sobrevive al recargar.
- **Recomendador:** eliges energía (baja, normal, alta) y minutos (15, 30, 45, 60) y monta la sesión con las reglas de la rutina. Nunca propone ejercicios prohibidos para la espalda (buenos días, peso muerto, swing, bisagras con carga, abdominales clásicos, giro ruso…). Incluye un catálogo de extras amables con la espalda.
- **Salud:** entrenamientos, sueño con fases, pasos, energía activa, FC en reposo, VFC, peso y resumen semanal, con gráficos propios en SVG.

Esto no sustituye el consejo médico. Si notas un pinchazo fuerte o que se irradia, para y consulta a un fisioterapeuta.

## Probar en local

```sh
cd hud-salud
python3 -m http.server 8000
# abre http://localhost:8000
```

Pruebas automáticas (opcionales):

```sh
node pruebas/prueba-recomendador.mjs   # todas las combinaciones del recomendador cumplen las reglas
bash pruebas/prueba-cifrado.sh         # cifra con Python (igual que la Action) y descifra con el JS de la web (necesita python3-cryptography)
node pruebas/navegador.mjs             # prueba de extremo a extremo con Chrome sin interfaz (con el servidor en el puerto 8765)
```

## Publicar en GitHub Pages

1. Sube esta carpeta al repositorio público `javimartosdev/hud-salud` (rama `main`).
2. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En un par de minutos estará en `https://javimartosdev.github.io/hud-salud/`. Todas las rutas son relativas, así que funciona bajo `/hud-salud/`.

El archivo `.gitignore` deja fuera `material/` y `ENCARGO.md` (material de trabajo con datos personales): no los subas.

## De dónde salen los datos y privacidad

```
iPhone (Salud) ──Atajo──▶ hud-salud-datos (PRIVADO, en claro)
                               │ GitHub Action: cifra con AES-256-GCM
                               ▼
                         hud-salud (PÚBLICO): data/salud.json cifrado ──▶ esta web
```

- El repositorio **`hud-salud-datos` es privado**. El Atajo deja las muestras en `data/salud-crudo.json`; una Action las normaliza a `data/salud.json`. Guía fácil: [guia-atajo.html](guia-atajo.html) ([PDF](guia-atajo.pdf), [ATAJO-IOS.md](ATAJO-IOS.md)).
- Una GitHub Action del repo privado **cifra** el archivo y lo publica aquí, en `data/salud.json`.
- Cifrado: AES-256-GCM, clave derivada de una frase de paso con PBKDF2-SHA256 (210 000 iteraciones), salt e IV aleatorios en cada publicación.
- La web **descifra en tu navegador** con Web Crypto. La frase de paso se escribe una vez y se guarda solo en el `localStorage` de ese navegador (hay un botón para olvidarla). Nunca se envía a ningún sitio.
- Mientras no haya datos reales, `data/salud.json` es un **ejemplo en claro** (`"ejemplo": true`) y la web lo indica con un aviso.

## Nada de secretos aquí

En este repositorio **no** van tokens, ni la frase de paso, ni datos de salud en claro. Los secretos viven solo en:

- el iPhone (token del Atajo, dentro del propio Atajo);
- los *secrets* de GitHub Actions del repo privado (`CLAVE_SALUD`, `TOKEN_PUBLICO`).

Si alguna vez subes un token por error: revócalo en GitHub en el momento y crea otro.

## Estructura

```
index.html              app de una página (vistas: Hoy, Rutina, Recomendador, Sesión, Salud)
css/estilos.css         estilos (mobile first)
js/app.js               vistas y navegación
js/datos-rutina.js      rutina, reglas, catálogo de extras y lista de prohibidos
js/recomendador.js      construcción de sesiones (sin DOM, probado con Node)
js/salud.js             carga, normalización y HUD
js/graficos.js          mini gráficos SVG (barras, apiladas, líneas)
js/cifrado.js           descifrado AES-GCM + PBKDF2 con Web Crypto
js/figuras.js           ilustraciones SVG de los ejercicios
js/almacen.js           localStorage con prefijo hud-salud-
data/salud.json         datos (ejemplo en claro o sobre cifrado)
manifest.webmanifest, sw.js, iconos/   PWA
atajos/                 Atajo firmado (HUD-Salud.shortcut) para instalar con un toque
ATAJO-IOS.md            guía para crear el Atajo del iPhone
pruebas/                pruebas automáticas
```

Autor: Javier Martos.
