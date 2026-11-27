// Guardado local (localStorage) con prefijo «hud-salud-».
const PREFIJO = 'hud-salud-';

export function leer(clave, defecto = null) {
  try {
    const v = localStorage.getItem(PREFIJO + clave);
    return v === null ? defecto : JSON.parse(v);
  } catch {
    return defecto;
  }
}

export function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento lleno o bloqueado: no rompemos la app */
  }
}

export function borrar(clave) {
  try { localStorage.removeItem(PREFIJO + clave); } catch { /* nada */ }
}

// Fecha local en formato AAAA-MM-DD (sin desfase UTC).
export function fechaLocal(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
