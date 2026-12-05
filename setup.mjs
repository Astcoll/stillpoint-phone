import {encryptSubscription} from './pairing.mjs';
function decodePublicKey(value) {
  if (!/^[A-Za-z0-9_-]{87}$/.test(value)) throw Error('Invalid public key');
  const bytes=Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  if (bytes.length!==65 || bytes[0]!==4) throw Error('Invalid public key');
  return bytes;
}
// Invoke directly from a tap; do not await before subscribe, which may require a gesture.
export function pair(registration, publicKey, secret) {
  const key=decodePublicKey(publicKey);
  if (!/^[A-Za-z0-9_-]{43}$/.test(secret)) throw Error('Invalid pairing code');
  return registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
    .then(subscription=>encryptSubscription(subscription.toJSON(),secret));
}
