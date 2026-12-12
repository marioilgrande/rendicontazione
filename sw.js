// Rendicontazione: serve solo per installare l'app sul telefono.
// Nessuna cache: la pagina arriva sempre aggiornata dalla rete.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
