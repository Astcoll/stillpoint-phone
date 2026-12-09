// Each break reminder is a separate visible notification so later reminders
// can alert again after an earlier banner is dismissed. iOS controls presentation.
self.addEventListener('push', event => {
  const isTest = event.data?.text() === 'Stillpoint test reminder';
  const options = {
    body: isTest ? 'Test notification: this device is connected to Stillpoint.' : 'Break time: put down your device, look far away, or go outside.'
  };
  if (isTest) options.tag = 'stillpoint-test';
  event.waitUntil(self.registration.showNotification('Stillpoint', options));
});
