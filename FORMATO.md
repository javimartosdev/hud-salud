# Formato de `salud.json`

Archivo de datos de salud de Javier Martos en **texto plano** (sin cifrar).
Este es el formato canónico que leen:

- el repositorio privado `javimartosdev/hud-salud-datos` (fuente de verdad);
- el Atajo de iPhone, que lo sube cada noche;
- este directorio en la box (`/workspace/salud/salud.json`), para que Syl y otros agentes lo consulten en solo lectura;
- la Action de cifrado, que publica una versión cifrada en el repo público `hud-salud` para GitHub Pages.

Codificación: UTF-8. Horas y fechas en zona `Europe/Madrid` (CET/CEST). Decimales con punto.

Si `"ejemplo": true`, los valores son **datos de ejemplo**, no datos reales de Apple Salud.

## Raíz

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `version` | número | Versión del esquema. Actual: `2`. |
| `ejemplo` | boolean | `true` si son datos de muestra. Omitir o `false` cuando lleguen datos reales. |
| `actualizado` | string ISO-8601 | Momento en que el Atajo generó el archivo, con offset. |
| `zonaHoraria` | string | Siempre `Europe/Madrid`. |
| `resumenSemana` | objeto | Totales de la semana natural en curso (lunes a domingo) o de los últimos 7 días, según `desde` / `hasta`. |
| `entrenos` | array | Entrenamientos (Apple Salud / Workouts). Del más reciente al más antiguo. |
| `sueno` | array | Noches de sueño, un objeto por noche (fecha de despertar). |
| `pasos` | array | Pasos por día. |
| `energiaActiva` | array | Energía activa (kcal) por día. |
| `frecuenciaCardiacaReposo` | array | Frecuencia cardíaca en reposo (lpm) por día. Si hay varias muestras, usar la media del día. |
| `vfc` | array | Variabilidad de la frecuencia cardíaca (SDNN, ms) por día. Si hay varias, usar la media. |
| `peso` | array | Peso (kg) cuando haya medición. Puede estar vacío. |

El Atajo debe incluir **los últimos 30 días** de cada serie (o lo que haya). Los campos de series que no existan en Salud se envían como array vacío, nunca se omiten.

## `resumenSemana`

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `desde` | `YYYY-MM-DD` | Inicio del periodo. |
| `hasta` | `YYYY-MM-DD` | Fin del periodo (inclusive). |
| `minutosEntrenados` | número | Suma de minutos de `entrenos` en el periodo. |
| `diasEntrenados` | número entero | Días distintos con al menos un entreno. |
| `horasSueno` | número | Suma de horas de sueño (fase dormido, no tiempo en cama) en el periodo. |
| `pasosTotales` | número entero | Suma de pasos. |
| `kcalActivas` | número | Suma de kcal activas. |

## `entrenos[]`

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `fecha` | `YYYY-MM-DD` | Día del entreno. |
| `horaInicio` | `HH:MM` o `null` | Hora de inicio, si está disponible. |
| `tipo` | string | Tipo de Apple Salud, en español si el Atajo puede traducirlo (p. ej. `Fuerza`, `Caminar`, `HIIT`). Si no, el nombre original. |
| `minutos` | número | Duración en minutos. |
| `kcal` | número o `null` | Energía activa del entreno, si existe. |

## `sueno[]`

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `fecha` | `YYYY-MM-DD` | Día de despertar. |
| `horas` | número | Horas dormido (suma de profundo + rem + core + indeterminado). No incluye despierto ni «en cama». |
| `inicio` | string ISO-8601 o `null` | Inicio del tramo principal. |
| `fin` | string ISO-8601 o `null` | Fin del tramo principal. |
| `fases` | objeto o `null` | Si Salud no aporta fases, usar `null`. |

### `fases`

Valores en **horas** (decimales). Si una fase no aparece, `0`.

| Campo | Descripción | Tipo de muestra en Salud |
| --- | --- | --- |
| `profundo` | Sueño profundo | Asleep Deep / Sueño profundo |
| `rem` | Sueño REM | Asleep REM / Sueño REM |
| `core` | Sueño core / ligero | Asleep Core / Sueño core |
| `indeterminado` | Dormido sin fase | Asleep Unspecified / Dormido |
| `despierto` | Despierto durante la noche | Awake / Despierto |

## Series diarias

Todas siguen `{ "fecha": "YYYY-MM-DD", ... }`:

- `pasos[]`: `{ "fecha", "pasos" }` (entero).
- `energiaActiva[]`: `{ "fecha", "kcal" }`.
- `frecuenciaCardiacaReposo[]`: `{ "fecha", "lpm" }` (latidos por minuto).
- `vfc[]`: `{ "fecha", "ms" }` (SDNN en milisegundos).
- `peso[]`: `{ "fecha", "kg" }`. Si no hay mediciones, `[]`.

## Versión cifrada (solo repo público / GitHub Pages)

El archivo público `data/salud.json` del repo `hud-salud` puede ser el texto plano de ejemplo (`ejemplo: true`) o un sobre cifrado:

```json
{
  "version": 2,
  "cifrado": true,
  "alg": "AES-256-GCM",
  "kdf": "PBKDF2-SHA256",
  "iteraciones": 210000,
  "salt": "<base64>",
  "iv": "<base64>",
  "datos": "<base64 del ciphertext>",
  "actualizado": "<ISO-8601>"
}
```

- Clave: frase de paso de Javier, derivada con PBKDF2-HMAC-SHA256, 210000 iteraciones, 32 bytes, salt de 16 bytes aleatorio, IV/nonce de 12 bytes aleatorio.
- El plaintext es exactamente este JSON en texto plano, UTF-8, compacto o pretty-print válido.
- AES-256-GCM (tag de 16 bytes, normalmente concatenado al final del ciphertext según Web Crypto / `cryptography.AESGCM`).
- La frase de paso **no** se guarda en ningún repositorio. Está en un secret de GitHub Actions (`CLAVE_SALUD`) y Javier la escribe una vez en la web (se queda solo en `localStorage` de su navegador).

Syl y los agentes de la box **no** tienen que descifrar nada: leen `/workspace/salud/salud.json` en texto plano, actualizado por `sync.sh`.


## Archivo crudo del Atajo (`data/salud-crudo.json`)

El Atajo de iPhone no agrega por días: sube las muestras tal cual a `data/salud-crudo.json` en el repo privado. El script `scripts/normalizar.py` las convierte a este formato canónico y las guarda en `data/salud.json`.

Estructura resumida del crudo:

```json
{
  "version": 2,
  "origen": "atajo-ios",
  "ejemplo": false,
  "actualizado": "2026-11-27T23:30:00+01:00",
  "zonaHoraria": "Europe/Madrid",
  "muestras": {
    "entrenos": [{"inicio": "ISO-8601", "fin": "ISO-8601", "tipo": "Fuerza", "nombre": "", "valor": "220", "duracion": "45"}],
    "sueno": [{"inicio": "ISO-8601", "fin": "ISO-8601", "tipo": "Asleep Core", "valor": "", "duracion": "3600"}],
    "pasos": [{"inicio": "ISO-8601", "valor": "8000"}],
    "energiaActiva": [{"inicio": "ISO-8601", "valor": "512"}],
    "frecuenciaCardiacaReposo": [{"inicio": "ISO-8601", "valor": "58"}],
    "vfc": [{"inicio": "ISO-8601", "valor": "42"}],
    "peso": [{"inicio": "ISO-8601", "valor": "78.5"}]
  }
}
```

`duracion` puede venir en segundos, en minutos o en formato reloj (`mm:ss` / `h:mm:ss`). El normalizador lo interpreta. Las fases de sueño se deducen de `tipo` o `valor` (Asleep Deep, Asleep REM, Asleep Core, Awake, etc.).
