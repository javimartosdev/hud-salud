# Conectar tu iPhone con el HUD de salud

Guía para crear el Atajo que, cada noche, coge tus datos de **Salud** del iPhone y los envía a tu repositorio privado `hud-salud-datos`. Desde ahí, GitHub los cifra y los publica en tu web.

> **Hasta que lleguen tus datos, la web enseña datos de ejemplo** (con un aviso amarillo). Cuando el Atajo funcione, el aviso desaparece y verás los tuyos.

```
 iPhone (Salud) ──Atajo 23:30──▶  hud-salud-datos (privado, en claro)
                                        │  GitHub Action: cifra con tu frase
                                        ▼
                                  hud-salud (público, cifrado) ──▶ tu web
```

**Tiempo:** unos 10 minutos con la vía rápida; 45–60 minutos si lo montas a mano la primera vez. Tómatelo con calma, con el iPhone cargando y sin prisas.

**Índice**

1. [Antes de empezar](#1-antes-de-empezar)
2. [Crear el token de GitHub (con cuidado)](#2-crear-el-token-de-github-con-cuidado)
3. [Vía rápida: instalar el Atajo con un toque](#3-vía-rápida-instalar-el-atajo-con-un-toque)
4. [Vía manual: crear el Atajo paso a paso](#4-vía-manual-crear-el-atajo-paso-a-paso)
5. [Probarlo por primera vez](#5-probarlo-por-primera-vez)
6. [Que se ejecute solo cada noche (automatización)](#6-que-se-ejecute-solo-cada-noche-automatización)
7. [Si algo falla](#7-si-algo-falla)

---

## 1. Antes de empezar

Necesitas:

- Tu iPhone con la app **Atajos** (viene instalada; si la borraste, búscala en la App Store: «Atajos», de Apple).
- Tu cuenta de GitHub `javimartosdev`, abierta en **Safari o en el ordenador** (mejor que la app de GitHub: los menús del token solo están en la web).
- Los dos repositorios creados: `hud-salud` (público) y `hud-salud-datos` (privado).

Las reglas de oro del token (léelas aunque sea una vez):

| ✅ Sí | ❌ Nunca |
| --- | --- |
| Pegarlo **solo** dentro del Atajo (o en la pregunta que hace al instalarlo). | Enviarlo por WhatsApp, correo o Telegram. |
| Darle acceso **solo** a `hud-salud-datos`. | Guardarlo en Notas, en una captura o en un archivo. |
| Si lo pierdes o dudas, **revocarlo** y crear otro. | Subirlo a un repositorio o pegarlo en un chat (tampoco a una IA). |
| | Darle acceso a Tribu, a otros repos o permisos de administración. |
| | Compartir tu Atajo ya configurado con nadie (llevaría tu token dentro). |

---

## 2. Crear el token de GitHub (con cuidado)

El token es como una llave que solo abre **un cajón**: el archivo de datos de tu repositorio privado. Lo vas a crear en la web de GitHub.

1. Abre Safari (o el navegador del ordenador) y entra en **github.com**. Inicia sesión como `javimartosdev`.
2. Toca tu **foto de perfil** (arriba a la derecha).
3. Toca **Settings**.
4. Baja del todo en el menú de la izquierda y toca **Developer settings**.
5. Toca **Personal access tokens**.
6. Toca **Fine-grained tokens**.
7. Toca el botón verde **Generate new token**. (Si GitHub te pide la contraseña o un código, escríbelo.)
8. En **Token name**, escribe: `Atajo iPhone HUD Salud`.
9. En **Expiration**, elige **90 days** (o la caducidad que prefieras). Apúntate en el calendario renovarlo ese día.
10. En **Resource owner**, comprueba que pone **javimartosdev** (tu cuenta, no una organización).
11. En **Repository access**, marca **Only select repositories**.
12. Toca el desplegable **Select repositories** y elige **solo** `javimartosdev/hud-salud-datos`. Nada más: ni `hud-salud`, ni Tribu, ni ningún otro.
13. En **Permissions**, abre **Repository permissions**.
14. Busca **Contents** y cámbialo a **Read and write**.
15. No toques nada más. (GitHub añade solo «Metadata: Read-only»; es obligatorio y no pasa nada.)
16. Baja y toca **Generate token**.
17. Verás una pantalla así:

    ```
    ┌──────────────────────────────────────────────┐
    │  ✓ Make sure to copy your personal access     │
    │    token now. You won't be able to see it     │
    │    again!                                     │
    │                                               │
    │  github_pat_11AB...............  [ ⧉ ]        │
    └──────────────────────────────────────────────┘
    ```

18. Toca el icono de **copiar** ( ⧉ ). El token se ve **una sola vez**: si cierras la página sin copiarlo, no pasa nada, bórralo y crea otro.
19. Ve directamente al Atajo (sección 3 o 4) y pégalo allí. No lo pegues en ningún otro sitio.

**Si lo pierdes, crees que alguien lo ha visto o caduca:** vuelve a *Settings → Developer settings → Personal access tokens → Fine-grained tokens*, toca el token, pulsa **Revoke** (o **Delete**), crea uno nuevo con los mismos pasos y pégalo en el Atajo (paso 4.A.1).

---

## 3. Vía rápida: instalar el Atajo con un toque

> Esta vía existe cuando en la web (pestaña **Salud → Conecta tu iPhone**) aparece el botón **«Instalar el Atajo (un toque)»**. Si no aparece, usa la [vía manual](#4-vía-manual-crear-el-atajo-paso-a-paso).

1. En el iPhone, abre tu web del HUD en **Safari** y ve a la pestaña **Salud**.
2. Toca **Instalar el Atajo (un toque)**.
3. Se abre la app Atajos con una ficha del Atajo «HUD Salud». Toca **Añadir atajo** (o **Configurar atajo**).
4. El Atajo te hace una pregunta: **«Pega tu token de GitHub»**. Mantén el dedo en el campo, toca **Pegar** y luego **Añadir atajo** (o **Siguiente**).
5. Listo. El archivo del Atajo **no** trae ningún token: el tuyo solo vive en tu iPhone.
6. Sigue en [5. Probarlo por primera vez](#5-probarlo-por-primera-vez) y luego en [6. Automatización](#6-que-se-ejecute-solo-cada-noche-automatización) (la automatización no se puede meter dentro del archivo: hay que crearla a mano, son 2 minutos).

---

## 4. Vía manual: crear el Atajo paso a paso

### Cómo se hace cada cosa (léelo una vez)

- **Añadir una acción:** abajo del todo verás una barra **«Buscar acciones»**. Tócala, escribe el nombre (por ejemplo `Texto`) y toca la acción en la lista. Se añade al final del Atajo.
- **Meter una variable en un campo:** toca el campo; encima del teclado aparece una fila con sugerencias y el botón **Seleccionar variable**. Elige la variable que diga el paso (por ejemplo `Token`). Las variables aparecen como «pastillas» azules.
- **Ver las propiedades de una variable** (por ejemplo, la *Fecha de inicio* de una muestra): toca la pastilla azul ya insertada y elige la propiedad en la lista.
- **Cambiar opciones de una acción:** toca la flecha **›** o **Mostrar más** de la propia acción.
- **Si te equivocas:** mantén pulsada la acción → **Eliminar**. O usa la flecha de **deshacer** abajo.
- **Duplicar** (para no repetir trabajo): mantén pulsada una acción → **Duplicar**.
- En iOS, «Repetir con cada» y «Si» añaden solos su final («Fin de la repetición», «Otro», «Fin de si»). Lo que pongas **entre** el principio y el final se repite o depende de la condición. Arrastra las acciones (mantener pulsado y mover) para colocarlas dentro.

> Nombres: este documento usa los nombres de iOS en español de España. Según tu versión, alguno puede variar un poco (por ejemplo «Buscar entrenamientos» puede aparecer como «Buscar entrenamientos en Salud»). Si no encuentras uno, busca una palabra clave: `muestras`, `entrenamientos`, `diccionario`, `URL`.

### Crear el Atajo vacío

1. Abre la app **Atajos**.
2. Abajo, toca la pestaña **Atajos**.
3. Arriba a la derecha, toca **+**.
4. Arriba, toca el nombre («Nuevo atajo») → **Renombrar** → escribe `HUD Salud` → **OK**.

```
┌──────────────────────────────┐
│ ‹        HUD Salud ⌄     ⓘ  ▶ │
│                              │
│   (aquí irán las acciones)   │
│                              │
│ ┌──────────────────────────┐ │
│ │ 🔍 Buscar acciones        │ │  ◀── barra de abajo
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### A. El token

1. Añade la acción **Texto**. Toca dentro del cuadro y **pega tu token** (mantén el dedo → **Pegar**).
2. Añade la acción **Establecer variable**. Toca «Nombre de variable» y escribe `Token`. En «a», debe estar **Texto** (la acción de arriba).

### B. Pasos (plantilla de series diarias)

Esta plantilla vale para cinco datos. La haces una vez completa para **Pasos** y luego la duplicas.

3. Añade **Buscar muestras de Salud**. Verás: «Buscar **Todas las muestras de Salud** donde **Tipo** es **…**». Toca el valor del tipo y elige **Pasos**.
4. En esa misma acción, toca **Añadir filtro**. Cambia el filtro nuevo a **Fecha de inicio** · **está en los últimos** · **30** · **días**.
5. En esa misma acción, en **Agrupar por**, elige **Día**.
6. En esa misma acción, **Ordenar por**: **Fecha de inicio**; **Orden**: **De más reciente a más antiguo**. Deja **Limitar** desactivado.

   ```
   ┌ Buscar muestras de Salud ───────────────────┐
   │ Buscar [Todas las muestras de Salud] donde   │
   │   Tipo            es             Pasos       │
   │   Fecha de inicio está en los últimos 30 días│
   │ Agrupar por:  Día                            │
   │ Ordenar por:  Fecha de inicio                │
   │ Orden:        De más reciente a más antiguo  │
   └──────────────────────────────────────────────┘
   ```

7. Añade **Repetir con cada**. Debe decir «Repetir con cada elemento de **Muestras de Salud**».
8. Dentro de la repetición, añade **Formatear fecha**. En la fecha, mete la variable **Elemento de repetición** y tócala para elegir **Fecha de inicio**. En **Formato de fecha** elige **Personalizado** y en **Cadena de formato** escribe exactamente `yyyy-MM-dd`.
9. Dentro de la repetición, añade **Diccionario**. Toca **Añadir nuevo elemento** → **Texto**: clave `fecha`, valor: variable **Fecha formateada**.
10. En el mismo diccionario, **Añadir nuevo elemento** → **Número**: clave `pasos`, valor: variable **Elemento de repetición** → propiedad **Valor**.
11. Dentro de la repetición, añade **Añadir a variable**. Nombre: `ListaPasos`. (Esto va guardando cada día en una lista.)

Ya tienes pasos. Ahora **duplica** los pasos 3 a 11 cuatro veces (o repítelos) y cambia solo lo de esta tabla:

| Dato | Tipo en «Buscar muestras de Salud» | Clave del número (paso 10) | Variable (paso 11) |
| --- | --- | --- | --- |
| Energía activa | **Energía activa** | `kcal` | `ListaEnergia` |
| FC en reposo | **Frecuencia cardíaca en reposo** | `lpm` | `ListaFC` |
| VFC | **Variabilidad de la frecuencia cardíaca** | `ms` | `ListaVFC` |
| Peso | **Peso** | `kg` | `ListaPeso` |

> Al agrupar por **Día**, Salud suma los pasos y la energía de cada día y hace la media de la FC y la VFC. Si tu peso sale en libras, cambia la unidad en *Salud → Peso → Unidad* a kg.

### C. Entrenamientos

12. Añade **Buscar entrenamientos**. Toca **Añadir filtro** → **Fecha de inicio** · **está en los últimos** · **30** · **días**. Ordenar por **Fecha de inicio**, **De más reciente a más antiguo**.
13. Añade **Repetir con cada** (sobre **Entrenamientos**).
14. Dentro, añade **Formatear fecha**: **Elemento de repetición › Fecha de inicio**, formato **Personalizado** `yyyy-MM-dd`.
15. Dentro, añade **Formatear fecha** otra vez: **Elemento de repetición › Fecha de inicio**, formato **Personalizado** `HH:mm`.
16. Dentro, añade **Obtener tiempo entre fechas**: «Obtener tiempo entre **Elemento de repetición › Fecha de inicio** y **Elemento de repetición › Fecha de finalización** en **Minutos**».
17. Dentro, añade **Diccionario** con estos elementos:
    - **Texto** `fecha` → la primera **Fecha formateada** (la de `yyyy-MM-dd`).
    - **Texto** `horaInicio` → la segunda **Fecha formateada** (la de `HH:mm`).
    - **Texto** `tipo` → **Elemento de repetición › Tipo** (o «Tipo de entrenamiento»).
    - **Número** `minutos` → **Tiempo entre fechas**.
    - **Número** `kcal` → **Elemento de repetición › Energía activa** (o «Calorías activas»).
18. Dentro, añade **Añadir a variable**: `ListaEntrenos`.

### D. Sueño (el bloque más largo; ve despacio)

Aquí se suman las fases de cada noche. Primero preparas dos «tablas de traducción».

19. Añade **Diccionario** con estos elementos, todos de tipo **Texto** (izquierda = clave, derecha = valor):

    | Clave (como lo llama Salud) | Valor |
    | --- | --- |
    | `Profundo` | `profundo` |
    | `Sueño profundo` | `profundo` |
    | `REM` | `rem` |
    | `Sueño REM` | `rem` |
    | `Core` | `core` |
    | `Sueño ligero` | `core` |
    | `Ligero` | `core` |
    | `Dormido` | `indeterminado` |
    | `Despierto` | `despierto` |

20. Añade **Establecer variable**: `Mapa`.
21. Añade **Diccionario** de tipo **Número**: `profundo` = 1, `rem` = 1, `core` = 1, `indeterminado` = 1, `despierto` = 0.
22. Añade **Establecer variable**: `CuentaDormido`.
23. Añade **Diccionario** vacío (sin elementos).
24. Añade **Establecer variable**: `Noches`.
25. Añade **Diccionario** vacío (sin elementos).
26. Añade **Establecer variable**: `HorasPorNoche`.
27. Añade **Buscar muestras de Salud**: Tipo **Análisis del sueño**; filtro **Fecha de inicio** · **está en los últimos** · **31** · **días**; **Añadir filtro** → **Valor** · **no es** · **En cama**; ordenar por **Fecha de inicio**, **De más antiguo a más reciente**.
28. Añade **Repetir con cada** (sobre **Muestras de Salud**).

Todo lo que sigue, hasta el paso 55, va **dentro** de esta repetición:

29. **Formatear fecha**: **Elemento de repetición › Fecha de finalización**, **Personalizado** `yyyy-MM-dd`. (La noche cuenta para el día en que te despiertas.)
30. **Establecer variable**: `FechaNoche`.
31. **Obtener tiempo entre fechas**: entre **Elemento de repetición › Fecha de inicio** y **Elemento de repetición › Fecha de finalización** en **Minutos**.
32. **Calcular**: **Tiempo entre fechas** **÷** `60`.
33. **Establecer variable**: `Horas`.
34. **Obtener valor del diccionario**: «Obtener **Valor** para **Elemento de repetición › Valor** en **Mapa**».
35. **Establecer variable**: `Fase`.
36. **Obtener valor del diccionario**: «Obtener **Valor** para **Fase** en **CuentaDormido**».
37. **Establecer variable**: `EsSueno`.
38. **Obtener valor del diccionario**: «Obtener **Valor** para **FechaNoche** en **Noches**».
39. **Establecer variable**: `Noche`.
40. **Si**: «Si **Noche** **no tiene ningún valor**». (Borra el «Otro» si aparece; no hace falta.)
41. Dentro del **Si**: **Diccionario** de tipo **Número**: `profundo` = 0, `rem` = 0, `core` = 0, `indeterminado` = 0, `despierto` = 0.
42. Dentro del **Si**: **Establecer variable**: `Noche`.
43. Dentro del **Si**: **Establecer valor del diccionario**: «Establecer **FechaNoche** en `0` en **HorasPorNoche**».
44. Dentro del **Si**: **Establecer variable**: `HorasPorNoche`.
45. Después de **Fin de si**: **Obtener valor del diccionario**: «Obtener **Valor** para **Fase** en **Noche**».
46. **Calcular**: **Valor del diccionario** (el del paso 45) **+** **Horas**.
47. **Establecer valor del diccionario**: «Establecer **Fase** en **Resultado del cálculo** en **Noche**».
48. **Establecer valor del diccionario**: «Establecer **FechaNoche** en **Diccionario** (el del paso 47) en **Noches**».
49. **Establecer variable**: `Noches`.
50. **Calcular**: **Horas** **×** **EsSueno**.
51. **Establecer variable**: `HorasSumar`.
52. **Obtener valor del diccionario**: «Obtener **Valor** para **FechaNoche** en **HorasPorNoche**».
53. **Calcular**: **Valor del diccionario** (el del paso 52) **+** **HorasSumar**.
54. **Establecer valor del diccionario**: «Establecer **FechaNoche** en **Resultado del cálculo** en **HorasPorNoche**».
55. **Establecer variable**: `HorasPorNoche`.

Ahora, **después** de «Fin de la repetición», se monta la lista de noches:

56. **Obtener valor del diccionario**: «Obtener **Todas las claves** en **Noches**».
57. **Repetir con cada** (sobre **Claves**).
58. Dentro: **Obtener valor del diccionario**: «Obtener **Valor** para **Elemento de repetición** en **Noches**».
59. Dentro: **Establecer variable**: `Fases`.
60. Dentro: **Obtener valor del diccionario**: «Obtener **Valor** para **Elemento de repetición** en **HorasPorNoche**».
61. Dentro: **Diccionario**: **Texto** `fecha` → **Elemento de repetición**; **Número** `horas` → **Valor del diccionario** (el del paso 60).
62. Dentro: **Establecer valor del diccionario**: «Establecer `fases` en **Fases** en **Diccionario**».
63. Dentro: **Añadir a variable**: `ListaSueno`.

> Si tu reloj no registra fases, todo cuenta como «Dormido» y las horas salen igual.

### E. Resumen de la semana

64. **Ajustar fecha**: «Restar `6` **días** a **Fecha actual**».
65. **Formatear fecha**: **Fecha ajustada**, **Personalizado** `yyyy-MM-dd`.
66. **Establecer variable**: `Desde`.
67. **Formatear fecha**: **Fecha actual**, **Personalizado** `yyyy-MM-dd`.
68. **Establecer variable**: `Hasta`.
69. **Diccionario** vacío.
70. **Establecer variable**: `DiasSemana`.
71. **Buscar entrenamientos**: filtro **Fecha de inicio** · **está en los últimos** · **7** · **días**.
72. **Repetir con cada** (sobre **Entrenamientos**).
73. Dentro: **Obtener tiempo entre fechas**: **Fecha de inicio** y **Fecha de finalización** del **Elemento de repetición**, en **Minutos**.
74. Dentro: **Añadir a variable**: `MinutosSemana`.
75. Dentro: **Formatear fecha**: **Elemento de repetición › Fecha de inicio**, **Personalizado** `yyyy-MM-dd`.
76. Dentro: **Establecer valor del diccionario**: «Establecer **Fecha formateada** en `1` en **DiasSemana**».
77. Dentro: **Establecer variable**: `DiasSemana`.
78. Después del fin: **Calcular estadísticas**: **Suma** de **MinutosSemana**.
79. **Establecer variable**: `MinSemana`.
80. **Obtener valor del diccionario**: **Todas las claves** en **DiasSemana**.
81. **Contar**: **Elementos** en **Claves**.
82. **Establecer variable**: `DiasEntrenados`.
83. **Buscar muestras de Salud**: Tipo **Pasos**, **Fecha de inicio** en los últimos **7** días.
84. **Calcular estadísticas**: **Suma** de **Muestras de Salud**.
85. **Establecer variable**: `PasosSemana`.
86. Duplica los pasos 83–85 con Tipo **Energía activa** y variable `KcalSemana`.
87. **Buscar muestras de Salud**: Tipo **Análisis del sueño**, **Fecha de inicio** en los últimos **7** días, **Valor** **no es** **En cama**, y **Añadir filtro** → **Valor** **no es** **Despierto**.
88. **Repetir con cada** (sobre **Muestras de Salud**).
89. Dentro: **Obtener tiempo entre fechas**: **Fecha de inicio** y **Fecha de finalización** en **Minutos**.
90. Dentro: **Añadir a variable**: `MinSuenoSemana`.
91. Después del fin: **Calcular estadísticas**: **Suma** de **MinSuenoSemana**.
92. **Calcular**: **Estadísticas** **÷** `60`.
93. **Establecer variable**: `HorasSuenoSemana`.

### F. Montar el archivo y comprobar que hay datos

94. **Si**: «Si **ListaPasos** **no tiene ningún valor**».
95. Dentro del **Si**: **Mostrar notificación**: `Salud no ha dado datos (¿iPhone bloqueado?). No envío nada.`
96. Dentro del **Si**: **Detener este atajo**. (Así nunca se machacan tus datos con un archivo vacío.)
97. Después de **Fin de si**: **Formatear fecha**: **Fecha actual**, formato **ISO 8601**, activa **Incluir hora**.
98. **Diccionario** con:
    - **Número** `version` = `2`
    - **Texto** `actualizado` → **Fecha formateada** (la del paso 97)
    - **Texto** `zonaHoraria` = `Europe/Madrid`
    - **Diccionario** `resumenSemana`, y dentro: **Texto** `desde` → **Desde**; **Texto** `hasta` → **Hasta**; **Número** `minutosEntrenados` → **MinSemana**; **Número** `diasEntrenados` → **DiasEntrenados**; **Número** `horasSueno` → **HorasSuenoSemana**; **Número** `pasosTotales` → **PasosSemana**; **Número** `kcalActivas` → **KcalSemana**.
99. **Establecer valor del diccionario**: «Establecer `entrenos` en **ListaEntrenos** en **Diccionario**».
100. **Establecer valor del diccionario**: `sueno` → **ListaSueno** (en el diccionario de la acción de arriba).
101. **Establecer valor del diccionario**: `pasos` → **ListaPasos**.
102. **Establecer valor del diccionario**: `energiaActiva` → **ListaEnergia**.
103. **Establecer valor del diccionario**: `frecuenciaCardiacaReposo` → **ListaFC**.
104. **Establecer valor del diccionario**: `vfc` → **ListaVFC**.
105. **Establecer valor del diccionario**: `peso` → **ListaPeso**.
106. **Establecer variable**: `Salud`.

> Las claves van **exactamente** así, con mayúsculas y minúsculas (`energiaActiva`, `frecuenciaCardiacaReposo`). Es el formato que lee la web: [FORMATO.md](https://github.com/javimartosdev/hud-salud-datos/blob/main/FORMATO.md) (en tu repo privado). No añadas `ejemplo`.

### G. Enviarlo a GitHub

107. **Obtener contenido de URL**. URL: `https://api.github.com/repos/javimartosdev/hud-salud-datos/contents/data/salud.json`
108. En esa acción, toca **Mostrar más**. **Método**: **GET**. En **Encabezados**, toca **Añadir nuevo encabezado** tres veces:

     | Clave | Valor |
     | --- | --- |
     | `Authorization` | `Bearer ` + variable **Token** (escribe `Bearer`, un espacio, y mete la variable) |
     | `Accept` | `application/vnd.github+json` |
     | `X-GitHub-Api-Version` | `2022-11-28` |

109. **Obtener valor del diccionario**: «Obtener **Valor** para `sha` en **Contenido de URL**».
110. **Establecer variable**: `Sha`.
111. **Texto**: dentro, mete solo la variable **Salud**. (Así el diccionario se convierte en el texto JSON.)
112. **Codificar** con **Base64** (la acción se llama «Codificar» o «Codificar con Base64»): entrada **Texto**. Toca **Mostrar más** → **Saltos de línea**: **Ninguno**.
113. **Establecer variable**: `Contenido`.
114. **Obtener contenido de URL** otra vez, con la **misma URL** del paso 107.
115. En esa acción, **Mostrar más** → **Método**: **PUT**. Encabezados: los **mismos tres** del paso 108.
116. En esa acción, **Cuerpo de la solicitud**: **JSON**. Añade tres campos de tipo **Texto**:
     - `message` → `Datos de Salud desde el iPhone`
     - `content` → variable **Contenido**
     - `sha` → variable **Sha**
117. **Obtener valor del diccionario**: «Obtener **Valor** para `message` en **Contenido de URL**» (el del paso 114). GitHub solo devuelve `message` cuando hay un error.
118. **Si**: «Si **Valor del diccionario** **tiene algún valor**».
119. Dentro del **Si**: **Mostrar notificación**: `Error al enviar a GitHub: ` + **Valor del diccionario**.
120. En **Otro**: **Mostrar notificación**: `Salud enviada ✅`.

Toca **OK** (arriba a la derecha) para guardar el Atajo.

---

## 5. Probarlo por primera vez

1. En la pestaña **Atajos**, toca la tarjeta **HUD Salud**.
2. iOS te preguntará si el Atajo puede acceder a **Salud**. Toca **Permitir** y activa **todos** los tipos que pide (pasos, energía activa, frecuencia cardíaca en reposo, VFC, peso, sueño, entrenamientos). Luego **Permitir**.
3. Te preguntará si puede conectarse a **api.github.com**. Toca **Permitir siempre** (si eliges «Permitir una vez», la automatización nocturna se quedará parada esperando).
4. Debe salir la notificación **«Salud enviada ✅»**.
5. Comprueba en GitHub (web) → `hud-salud-datos` → `data/salud.json` que tiene fecha de hoy.
6. En **Actions** de `hud-salud-datos` verás «Cifrar y publicar» en marcha. En 1–2 minutos termina con ✅.
7. Abre la web, pestaña **Salud**. La primera vez te pedirá tu **frase de paso** (la que pusiste en el secret `CLAVE_SALUD`). Escríbela y toca **Desbloquear**. Se queda guardada solo en ese navegador.

**Truco para depurar:** si algo no cuadra, añade temporalmente una acción **Vista rápida** con la variable **Salud** justo después del paso 106 y ejecuta. Verás el JSON. Quítala cuando funcione.

---

## 6. Que se ejecute solo cada noche (automatización)

1. Abre **Atajos** y toca la pestaña **Automatización** (abajo, en el centro).
2. Toca **Nueva automatización** (o el **+** de arriba a la derecha si ya tienes alguna).
3. Toca **Hora del día**.
4. Pon la hora **23:30**.
5. En **Repetir**, elige **Diariamente** (todos los días).
6. Marca **Ejecutar de inmediato** (no «Preguntar al ejecutar»). Si aparece **Notificar al ejecutar**, puedes desactivarlo.

   ```
   ┌──────────────────────────────────┐
   │  Hora del día                     │
   │  ( ) Amanecer  ( ) Atardecer      │
   │  (•) Hora del día      23:30      │
   │  Repetir:         Diariamente  ›  │
   │                                   │
   │  ( ) Ejecutar tras confirmación   │
   │  (•) Ejecutar de inmediato        │
   │  [ ] Notificar al ejecutar        │
   │                       [Siguiente] │
   └──────────────────────────────────┘
   ```

7. Toca **Siguiente**.
8. Elige **HUD Salud** de la lista de tus atajos.
9. Toca **OK** / **Listo**.

> **Importante:** con el iPhone **bloqueado**, iOS a veces no deja leer Salud. Si una noche no hay datos, el Atajo se para solo (paso 96) y no estropea nada; al día siguiente vuelve a intentarlo. Si pasa a menudo, cambia la hora a una en la que sueles usar el móvil (por ejemplo, 22:45).

---

## 7. Si algo falla

| Lo que ves | Qué hacer |
| --- | --- |
| `Error al enviar a GitHub: Bad credentials` | El token está mal copiado o ha caducado. Crea uno nuevo (sección 2) y pégalo en el paso 1 del Atajo. |
| `... Not Found` | El token no tiene acceso a `hud-salud-datos`, o la URL tiene una errata. Revisa el paso 12 del token y la URL del paso 107. |
| `... sha wasn't supplied` o `does not match` | El paso 109 no está cogiendo el `sha`. Revisa que la clave sea `sha` en minúsculas. |
| Los minutos salen negativos | En «Obtener tiempo entre fechas», intercambia el orden de las fechas. |
| La web sigue con «Datos de ejemplo» | Mira en GitHub → `hud-salud-datos` → **Actions** si «Cifrar y publicar» ha fallado. Revisa los secrets `CLAVE_SALUD` y `TOKEN_PUBLICO` (ver README de `hud-salud-datos`). |
| La web dice que la frase no es correcta | Escribe exactamente la misma frase que en `CLAVE_SALUD` (mayúsculas, espacios y tildes cuentan). |
| No llega nada por la noche | Abre Atajos → Automatización y comprueba que está activada y en «Ejecutar de inmediato». Y que en el paso 3 de la prueba elegiste **Permitir siempre**. |

**Privacidad:** tus datos van del iPhone a tu repositorio **privado**. A la web pública solo llega la versión **cifrada**; sin tu frase de paso no se puede leer. El token solo puede tocar `hud-salud-datos` y caduca solo.
