import {pair} from './setup.mjs';
const status=document.querySelector('#status'), button=document.querySelector('#enable');
if (!window.isSecureContext || !('serviceWorker' in navigator) || !('PushManager' in window)) {
  status.textContent='A secure Home Screen web app with Web Push is required.';
} else {
  try {
    await navigator.serviceWorker.register('./sw.js');
    const registration=await navigator.serviceWorker.ready;
    status.textContent='Enter the setup keys shown by Stillpoint on your Mac.';
    button.disabled=false;
    document.querySelector('#copy').addEventListener('click',async()=>{
      try {await navigator.clipboard.writeText(document.querySelector('#result').value);status.textContent='Copied. Paste the encrypted data into Stillpoint on your Mac.';}
      catch {status.textContent='Select and copy the encrypted pairing data above.';}
    });
    button.addEventListener('click',()=>{
      try {
        const pending=pair(registration,document.querySelector('#public-key').value.trim(),document.querySelector('#secret').value.trim());
        button.disabled=true;
        pending.then(envelope=>{
          document.querySelector('#result').value=envelope;
          document.querySelector('#result-label').hidden=false;
          document.querySelector('#secret').value='';
          status.textContent='Copy the encrypted pairing data to Stillpoint on your Mac.';
        }).catch(()=>{status.textContent='Pairing failed. Check notification permission and try again.';button.disabled=false;});
      } catch {status.textContent='Check the setup keys and try again.';}
    });
  } catch {status.textContent='Setup could not start on this address.';}
}
