// The OLD addresses' service worker: it exists only to remove itself.
//
// The worker installed there would go on serving the old program from its
// cache; this file is the update its check finds. It installs, takes the open
// pages, reloads them from the network (index.html beside this decides where
// to go), and unregisters.
//
// It deletes only caches whose every entry is under its own scope: the origin
// alparslansemiz.github.io is shared with that account's other pages.
//
// localStorage, where the programs are, is not touched.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        const keys = await (await caches.open(name)).keys();
        if (keys.length > 0 && keys.every((r) => r.url.startsWith(self.registration.scope))) {
          await caches.delete(name);
        }
      }
      await self.clients.claim();
      for (const client of await self.clients.matchAll({ type: 'window' })) {
        client.navigate(client.url).catch(() => undefined);
      }
      await self.registration.unregister();
    })(),
  );
});

// No fetch handler: every request goes to the network, which is the stub page.