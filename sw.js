const files=["/ColonyCounter/icon.svg","/ColonyCounter/index.html","/ColonyCounter/manifest.webmanifest","/ColonyCounter/assets/analysis.worker-B_Poa9Ah.js","/ColonyCounter/assets/display.worker-BzX9HkIS.js","/ColonyCounter/assets/index-7a257b39e691.css","/ColonyCounter/assets/index-b8a8080138a2.js","/ColonyCounter/assets/whiteDots.worker-DUaL8tsz.js","/ColonyCounter/favicon.svg","/ColonyCounter/horizontal.svg","/ColonyCounter/icon-192.png","/ColonyCounter/icon-512.png","/ColonyCounter/install.css","/ColonyCounter/install.js","/ColonyCounter/cfu-ui.css","/ColonyCounter/cfu-ui.js"],version="colonycounter-github-442fcc5928ed3914";
self.addEventListener("install", (event) =>
	event.waitUntil(caches.open(version).then((c) => c.addAll(files)).then(() => self.skipWaiting())),
);
self.addEventListener("activate", (event) =>
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys()) {
				if (/^colonycounter-github-[a-f0-9]{16}$/.test(key) && key !== version)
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
	if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith("/ColonyCounter/"))
		return;
	const path = event.request.mode === "navigate" ? "/ColonyCounter/index.html" : url.pathname;
	if (files.includes(path))
		event.respondWith(
			caches
				.open(version)
				.then(async (c) => (await c.match(path)) || fetch(event.request)),
		);
});
