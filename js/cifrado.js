// Descifrado en el cliente con Web Crypto.
// Formato compatible con scripts/cifrar-y-publicar.py (cryptography AESGCM):
// AES-256-GCM, PBKDF2-HMAC-SHA256, 210000 iteraciones, clave de 32 bytes,
// salt 16 bytes (base64), iv 12 bytes (base64), datos = ciphertext + tag de 16 bytes (base64).

function base64ABytes(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function estaCifrado(json) {
  return !!(json && json.cifrado === true && json.datos && json.salt && json.iv);
}

export class ErrorFrase extends Error {}

export async function descifrar(sobre, frase) {
  if (!estaCifrado(sobre)) throw new Error('El archivo no tiene el formato cifrado esperado.');
  if (sobre.alg && sobre.alg !== 'AES-256-GCM') throw new Error(`Algoritmo no soportado: ${sobre.alg}`);
  if (sobre.kdf && sobre.kdf !== 'PBKDF2-SHA256') throw new Error(`Derivación no soportada: ${sobre.kdf}`);
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) throw new Error('Este navegador no permite descifrar (Web Crypto necesita HTTPS o localhost).');

  const material = await subtle.importKey('raw', new TextEncoder().encode(frase), 'PBKDF2', false, ['deriveKey']);
  const clave = await subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: base64ABytes(sobre.salt), iterations: Number(sobre.iteraciones) || 210000 },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  let plano;
  try {
    plano = await subtle.decrypt({ name: 'AES-GCM', iv: base64ABytes(sobre.iv), tagLength: 128 }, clave, base64ABytes(sobre.datos));
  } catch {
    throw new ErrorFrase('La frase de paso no es correcta (o los datos están dañados).');
  }
  return JSON.parse(new TextDecoder('utf-8').decode(plano));
}
