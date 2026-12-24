// Lets the game start from the copy that page.html keeps on the phone, so it plays
// without internet, and after the web page has been taken down.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
	if (event.request.method !== "GET" || !event.request.url.startsWith(self.registration.scope)) return;
	const inFolder = event.request.url.slice(self.registration.scope.length).includes("/");
	event.respondWith(inFolder ? file(event.request) : page(event.request));
});

// The page and what's beside it come from the web when they can, or a new version would
// never arrive. Anything but a proper answer means the page isn't there now
async function page(request) {
	const kept = await caches.match(request.mode === "navigate" ? self.registration.scope : request);
	if (!kept) return fetch(request);
	const late = new Promise(resolve => setTimeout(resolve, 4000, null));
	const fresh = await Promise.race([fetch(request, { cache: "no-cache" }).catch(() => null), late]);
	return fresh && fresh.ok ? fresh : kept;
}

// Every version has a folder of its own, so a kept file is never an old one
async function file(request) {
	return await caches.match(request, { ignoreSearch: true }) || fetch(request);
}
