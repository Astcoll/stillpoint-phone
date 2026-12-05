// Browser and Node Web Crypto. Pairing secrets and plaintext stay on-device.
const context = new TextEncoder().encode('stillpoint-webpush-pairing-v1');
function encode(bytes) { return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''); }
function decode(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length > 16000) throw Error('Invalid pairing data');
  const raw = atob(text.replaceAll('-','+').replaceAll('_','/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
async function keyFor(secret) {
  const bytes=decode(secret);
  if (bytes.length !== 32) throw Error('Invalid pairing secret');
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt','decrypt']);
}
export function createPairingSecret() { return encode(crypto.getRandomValues(new Uint8Array(32))); }
export async function encryptSubscription(subscription, secret) {
  const text=JSON.stringify(subscription);
  if (text.length > 8000) throw Error('Subscription too large');
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const bytes=new TextEncoder().encode(text);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context},await keyFor(secret),bytes);
  return `sp1.${encode(iv)}.${encode(new Uint8Array(ciphertext))}`;
}
export async function decryptSubscription(envelope, secret) {
  if (envelope.length > 16000) throw Error('Pairing data too large');
  const parts=envelope.split('.');
  if (parts.length !== 3 || parts[0] !== 'sp1') throw Error('Invalid pairing format');
  const iv=decode(parts[1]); if (iv.length !== 12) throw Error('Invalid pairing nonce');
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:context},await keyFor(secret),decode(parts[2]));
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
}
