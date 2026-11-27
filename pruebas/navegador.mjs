// Prueba de extremo a extremo con Chrome sin interfaz (protocolo DevTools, sin dependencias).
// Uso: sirve la carpeta (python3 -m http.server 8765) y ejecuta: node pruebas/navegador.mjs [url]
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const dirTmp = join(dirname(fileURLToPath(import.meta.url)), 'tmp');
mkdirSync(dirTmp, { recursive: true });
const perfil = mkdtempSync(join(dirTmp, 'perfil-'));
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9333', `--user-data-dir=${perfil}`, '--window-size=390,844', 'about:blank'], { stdio: 'ignore' });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let fallos = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK   ' : 'FALLO'} ${msg}`); if (!cond) fallos++; };

try {
  let destino;
  for (let i = 0; i < 40 && !destino; i++) {
    await espera(250);
    try { destino = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page'); } catch { /* aún arrancando */ }
  }
  const ws = new WebSocket(destino.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pend = new Map(); const errores = [];
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map((a) => a.value || a.description).join(' '));
  });
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evalua = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Page.handleJavaScriptDialog', {});
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.method === 'Page.javascriptDialogOpening') cdp('Page.handleJavaScriptDialog', { accept: true }); });
  const ir = async (hash) => { await cdp('Page.navigate', { url: URL_BASE + hash }); await espera(1500); };

  await ir('#/hoy');
  await evalua('localStorage.clear()');
  await ir('#/hoy');
  ok(await evalua("document.querySelector('h1').textContent.includes('Javier')"), 'Hoy carga y saluda');
  await evalua("document.querySelector('#b-empezar-hoy').click()");
  await espera(600);
  ok(await evalua("location.hash === '#/sesion'"), 'Empezar lleva a la sesión');
  const total = await evalua("document.querySelectorAll('.serie').length");
  ok(total > 10, `La sesión tiene ${total} botones de serie`);
  await evalua("[...document.querySelectorAll('.serie')].slice(0, 6).forEach(b => b.click())");
  await evalua("document.querySelector('[data-uid*=\"press-suelo\"] [data-peso]').value='14'; document.querySelector('[data-uid*=\"press-suelo\"] [data-peso]').dispatchEvent(new Event('change'))");
  ok(await evalua("!document.querySelector('#descanso').hidden"), 'El temporizador de descanso aparece');
  await cdp('Page.reload'); await espera(1500);
  ok(await evalua("document.querySelectorAll('.serie[aria-pressed=\"true\"]').length") === 6, 'Tras recargar siguen tachadas 6 series');
  ok(await evalua("document.querySelectorAll('.item-sesion.hecho').length") >= 4, 'El calentamiento aparece tachado tras recargar');
  ok(await evalua("document.querySelector('[data-uid*=\"press-suelo\"] [data-peso]').value") === '14', 'El peso guardado se mantiene');
  await evalua("document.querySelector('#b-terminar').click()"); await espera(800);
  ok(await evalua("location.hash === '#/hoy' && document.querySelectorAll('.historial li').length === 1"), 'Terminar guarda en el historial');
  ok(await evalua("document.querySelector('.tarjeta-toca h2').textContent") === 'Pierna', 'Después del Día 1 toca Pierna');
  await cdp('Page.reload'); await espera(1500);
  ok(await evalua("JSON.parse(localStorage.getItem('hud-salud-historial')).length") === 1, 'El historial sobrevive a la recarga');

  await ir('#/recomendador');
  await evalua("document.querySelector('[data-minutos=\"15\"]').click()");
  ok(await evalua("document.querySelectorAll('.plan')[2].children.length") <= 2, 'Recomendador de 15 min: 1 o 2 principales');
  await evalua("document.querySelector('[data-minutos=\"60\"]').click()");
  ok(await evalua("document.querySelectorAll('.plan').length") === 4, 'Recomendador de 60 min añade extras');
  ok(await evalua("/fisioterapeuta/.test(document.body.textContent)"), 'Nota de fisioterapeuta visible');

  await ir('#/salud'); await espera(800);
  ok(await evalua("!!document.querySelector('.aviso-ejemplo')"), 'Aviso de datos de ejemplo visible');
  ok(await evalua("document.querySelectorAll('svg.grafico').length") >= 6, 'El HUD pinta los gráficos');
  ok(await evalua("!!document.querySelector('link[rel=manifest]') && navigator.serviceWorker.getRegistration().then(r => !!r)"), 'Manifest y service worker registrados');
  ok(errores.length === 0, `Sin errores de JavaScript${errores.length ? ': ' + errores.join(' | ') : ''}`);
  ws.close();
} finally {
  chrome.kill();
  await espera(300);
  rmSync(perfil, { recursive: true, force: true });
}
console.log(fallos ? `${fallos} fallos` : 'Todo correcto');
process.exit(fallos ? 1 : 0);
