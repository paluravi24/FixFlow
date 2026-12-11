
const CACHE_NAME = "fixflow-v1";

const FILES_TO_CACHE = [
    "./",
    "./signup.html",
    "./login.html",
    "./home.html",
    "./report.html",
    "./requests.html",
    "./notifs.html",
    "./profile.html",
    "./staff-login.html",
    "./staff-dashboard.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./images/FixFlow-logo.png",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    event.respondWith(
        caches.match(event.request).then(cached => {
            return cached || fetch(event.request);
        })
    );
});
