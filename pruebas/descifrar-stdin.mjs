// Lee un sobre cifrado por stdin y lo descifra con js/cifrado.js. Comprueba también una frase errónea.
import { readFileSync } from 'node:fs';
import { descifrar, ErrorFrase } from '../js/cifrado.js';

const sobre = JSON.parse(readFileSync(0, 'utf8'));
const datos = await descifrar(sobre, process.env.FRASE_PRUEBA);
const original = JSON.parse(readFileSync(new URL('../data/salud.json', import.meta.url), 'utf8'));
if (JSON.stringify(datos) !== JSON.stringify(original)) throw new Error('El descifrado no coincide con el original');
console.log(`OK descifrado: ${datos.sueno.length} noches, ${datos.entrenos.length} entrenos`);
try {
  await descifrar(sobre, 'frase-equivocada');
  throw new Error('Una frase errónea no debería descifrar');
} catch (e) {
  if (!(e instanceof ErrorFrase)) throw e;
  console.log('OK frase errónea rechazada');
}
