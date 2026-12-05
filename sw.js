// Experimental receiver, not registered by the prototype page yet.
self.addEventListener('push', event => {
  const isTest = event.data?.text() === 'Stillpoint test reminder';
  event.waitUntil(self.registration.showNotification('Stillpoint', {
    body: isTest ? 'Test notification: your phone is connected to Stillpoint.' : 'Break time: put down your phone, look far away, or go outside.',
    tag: isTest ? 'stillpoint-test' : 'stillpoint-break'
  }));
});
