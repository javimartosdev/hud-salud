# Atajos HUD Salud

Los `.shortcut` están firmados (RoutineHub). **No llevan token**: el token se pega a mano en la primera acción de Texto, en el editor de Atajos, debajo del comentario «Pega aquí tu token».

| Archivo | Qué es |
| --- | --- |
| `HUD-Salud.shortcut` | Versión actual (v5.1: igual que la v5 y el ejercicio prueba tres etiquetas). Es la del botón de la web. |
| `HUD-Salud-v44.shortcut`, `HUD-Salud-v44-prueba.shortcut` | Copia de seguridad de la v4.4 (normal y prueba). |
| `HUD-Salud-v5.shortcut`, `HUD-Salud-v5-prueba.shortcut` | v5: fechas con hora, más días, VFC, peso, ejercicio y fuente (iPhone/Watch). Copia de seguridad de la v5 validada (antes del cambio de ejercicio). |
| `HUD-Salud-prueba.shortcut` | Prueba de la v5.1: sube un JSON mínimo, sin leer Salud. |
| `HUD-Salud-diag-ejercicio.shortcut` | Cuenta muestras de ejercicio con varias etiquetas (para depurar). |
| `HUD-Salud-diag.shortcut`, `HUD-Salud-paso*.shortcut` | Atajos de diagnóstico de la depuración (se pueden borrar). |

Código fuente (Cherri + script de parcheo + plantillas): `fuente/`. Se compila con Cherri, se parchea (`parchear*.py`) y se firma.
Importante: no uses acciones de número, diccionarios anidados con listas vacías, `==` con números ni `setvalueforkey`: hacen que Atajos se cierre al instalar.
