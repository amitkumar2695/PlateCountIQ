const scope=new URL(self.registration.scope).pathname,cachePrefix="platecountiq-github-"+encodeURIComponent(scope)+"-",files=["icon.svg","index.html","manifest.webmanifest","assets/analysis.worker-B_Poa9Ah.js","assets/display.worker-BzX9HkIS.js","assets/index-7a257b39e691.css","assets/index-1bab09bbd199.js","assets/whiteDots.worker-DUaL8tsz.js","favicon.svg","horizontal.svg","icon-192.png","icon-512.png","install.css","install.js","cfu-ui.css","cfu-ui.js"].map(p=>scope+p),version=cachePrefix+"8adba747194bea1b";
self.addEventListener("install", (event) =>
	event.waitUntil(caches.open(version).then((c) => c.addAll(files)).then(() => self.skipWaiting())),
);
self.addEventListener("activate", (event) =>
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys()) {
				if (key.startsWith(cachePrefix) && key !== version)
					await caches.delete(key);
			}
			await self.clients.claim();
		})(),
	),
);
self.addEventListener("message", (event) =>
	event.waitUntil(
		(async () => {
			const cache = await caches.open(version);
			const entries = await Promise.all(files.map((path) => cache.match(path)));
			event.ports[0]?.postMessage(entries.every(Boolean));
		})(),
	),
);
self.addEventListener("fetch", (event) => {
	const url = new URL(event.request.url);
	if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(scope))
		return;
	const path = event.request.mode === "navigate" ? scope+"index.html" : url.pathname;
	if (files.includes(path))
		event.respondWith(
			caches
				.open(version)
				.then(async (c) => (await c.match(path)) || fetch(event.request)),
		);
});
