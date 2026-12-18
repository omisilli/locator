// Writes index.html from ../stores.json and ../turkiye.svg — the stores a
// site's server would write. Run: node page.mjs
import { readFileSync, writeFileSync } from "node:fs";

const VERSION = "1.0.0";
const CDN = `https://cdn.jsdelivr.net/npm/@plusguard/locator@${VERSION}`;

const here = new URL("./", import.meta.url);
const stores = JSON.parse(readFileSync(new URL("../stores.json", here), "utf8"));
const pins = JSON.parse(readFileSync(new URL("../pins.json", here), "utf8"));
const svg = readFileSync(new URL("../turkiye.svg", here), "utf8").replace(/^<!--.*?-->\n/, "");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const KIND = { store: "Store", service: "Service centre" };
// The third section's tags, each with its pin.
const TAGS = {
    visit: ["To visit", '<path d="M8 3v4M16 3v4M4 10h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/>'],
    customer: ["Our customer", '<path d="m5 12.5 4.5 4.5L19 7.5"/>'],
    meet: ["To meet", '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M18.5 8v6M15.5 11h6"/>'],
};
// A store's name in a link: ?item=saltanat-atasehir.
const slug = (s) =>
    s.name
        .toLocaleLowerCase("tr")
        .replace(/ı/g, "i")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
// The store's own Google Maps link (its page: directions, hours, reviews);
// without one, directions to its point.
const directions = (s) => s.maps || `https://www.google.com/maps/dir/?api=1&amp;destination=${s.lat},${s.lng}`;

const ICON = {
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    away: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 19-9-9 19-2-8-8-2Z"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    locate: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};

// A store in the finder's list — and its popup on the map.
const finderStore = (s) => `
                            <li class="store" data-pg-locator-item data-pg-locator-id="${slug(s)}" tabindex="0" data-pg-locator-lat="${s.lat}" data-pg-locator-lng="${s.lng}" data-pg-locator-place="${esc(s.place)}" data-pg-locator-kind="${s.kind}">
                                <div class="store-head"><h3>${esc(s.name)}</h3><span class="store-kind">${KIND[s.kind]}</span></div>
                                <p class="store-place">${esc(s.place)}</p>
                                <ul class="store-info">
                                    <li class="store-away">${ICON.away}<span><span data-pg-locator-distance></span> away</span></li>
                                    <li>${ICON.phone}<a href="tel:${s.tel}">${esc(s.phone)}</a></li>
                                    <li>${ICON.pin}<span>${esc(s.address)}</span></li>
                                </ul>
                                <a class="store-go" href="${directions(s)}" target="_blank" rel="noopener">Get directions${ICON.go}</a>
                                <template data-pg-locator-popup><b>${esc(s.name)}</b><span>${esc(s.address)}</span><a href="${directions(s)}" target="_blank" rel="noopener">Get directions${ICON.go}</a></template>
                            </li>`;

// A card under the province map.
const provinceStore = (s) => `
                    <li class="card" data-pg-locator-item data-pg-locator-id="${slug(s)}" data-pg-locator-place="${esc(s.place)}" data-pg-locator-kind="${s.kind}">
                        <span class="card-place">${esc(s.place)}</span>
                        <h3>${esc(s.name)}</h3>
                        <ul class="store-info">
                            <li>${ICON.pin}<span>${esc(s.address)}</span></li>
                            <li>${ICON.phone}<a href="tel:${s.tel}">${esc(s.phone)}</a></li>
                        </ul>
                        <a class="store-go" href="${directions(s)}" target="_blank" rel="noopener">Get directions${ICON.go}</a>
                    </li>`;

const home = stores.filter((s) => !s.abroad);
const away = stores.filter((s) => s.abroad);
const sorted = (list) => [...new Set(list.map((s) => s.place))].sort((a, b) => a.localeCompare(b, "tr"));
const options = (list) => sorted(list).map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");

const html = `<!doctype html>
<!-- Written by page.mjs from ../stores.json — run node page.mjs after a
     change there. Open by double-clicking: the package and the map's
     libraries load from jsDelivr, pinned to a release. -->
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Points of sale — locator example</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@6.22.0/dist/maplibre-gl.css" />
        <link rel="stylesheet" href="${CDN}/index.css" />
        <link rel="stylesheet" href="./example.css" />
        <!-- The map's libraries are ES modules that import each other by
             name: the import map says where each name is. -->
        <script type="importmap">
            {
                "imports": {
                    "leaflet": "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet-src.esm.js",
                    "leaflet.markercluster": "https://cdn.jsdelivr.net/npm/leaflet.markercluster@2.0.0/dist/leaflet.markercluster.js",
                    "maplibre-gl": "https://cdn.jsdelivr.net/npm/maplibre-gl@6.22.0/dist/maplibre-gl.mjs",
                    "@maplibre/maplibre-gl-leaflet": "https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.4/dist/leaflet-maplibre-gl.mjs",
                    "@plusguard/locator": "${CDN}/dist/index.js"
                }
            }
        </script>
        <script>
            // Light or dark before the first paint: the switch's choice — one for
            // every example — or the system's.
            (() => {
                let choice = "system";
                try {
                    choice = localStorage.getItem("pg-example-scheme") || "system";
                } catch {}
                const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
                document.documentElement.dataset.scheme = dark ? "dark" : "light";
                // The palette, from the address: ?palette=garnet, ?palette=purple.
                const palette = new URLSearchParams(location.search).get("palette");
                if (palette === "garnet" || palette === "purple") document.documentElement.dataset.palette = palette;
            })();
        </script>
    </head>
    <body>
        <header class="intro">
            <h1>locator</h1>
            <p>
                Two ways to find a store, and pins of your own. Above: the list and the map as one — every store marked from the start, close ones
                gathered in a numbered circle; a place, a kind or a word narrows both; <b>Near me</b> puts the nearest first
                and shows it on the map. Over the map, the settings: the list as the map moves,
                how the map goes, the colours, the address. Under it: the provinces — press one with a store for its cards. Last, for an office: your customers on the map.
            </p>
            <p class="links">
                Links that open it as they say:
                <a href="?item=saltanat-atasehir#finder">a store</a> ·
                <a href="?kind=service&amp;place=%C4%B0zmir#finder">service centres in İzmir</a> ·
                <a href="?q=Bel%C3%A7ika#finder">"Belçika"</a> ·
                <a href="?map=41.02,29.03,11#finder">the map on İstanbul</a> ·
                <a href="?tr-place=Konya#provinces">Konya, below</a> ·
                <a href="?pin-kind=visit#pins">those to visit</a>
            </p>
            <div class="scheme" role="group" aria-label="Colour scheme">
                <button type="button" data-scheme-choice="system">System</button>
                <button type="button" data-scheme-choice="light">Light</button>
                <button type="button" data-scheme-choice="dark">Dark</button>
            </div>
        </header>

        <section class="finder" id="finder" data-pg-locator data-pg-locator-address="read" aria-labelledby="finder-title">
            <div class="finder-title">
                <p class="kicker">Points of sale</p>
                <h2 id="finder-title">Find your nearest store</h2>
                <span class="rule" aria-hidden="true"></span>
                <p>Search our stores and service centres by place or name, or let the browser say where you are to see the nearest first.</p>
            </div>

            <div class="bar">
                <label class="bar-place">
                    <span class="visually-hidden">Place</span>
                    <select data-pg-locator-place>
                        <option value="">All places</option>
                        <optgroup label="Türkiye">${options(home)}</optgroup>
                        <optgroup label="Abroad">${options(away)}</optgroup>
                    </select>
                </label>
                <label class="bar-search">
                    ${ICON.search}
                    <span class="visually-hidden">Search</span>
                    <input type="search" data-pg-locator-search placeholder="A country, a city or a store's name" autocomplete="off" enterkeyhint="search" />
                </label>
            </div>
            <!-- The setting — data-pg-locator-follow-map on the section:
                 absent, the list stays as it is; "live", it follows the map;
                 "button", with "Search this area". Here three buttons set it
                 at once (and the address: ?follow=live, ?follow=button). -->
            <div class="follow" role="group" aria-label="The list as the map moves">
                <span class="follow-label">The list, as the map moves:</span>
                <button type="button" data-follow="">Stays as it is</button>
                <button type="button" data-follow="live">Follows the map</button>
                <button type="button" data-follow="button">"Search this area" button</button>
            </div>
            <!-- data-pg-locator-move: how the map goes to a store or a
                 place — it glides there (the default), or "jump", at once. -->
            <div class="follow" role="group" aria-label="The map, to a store or a place">
                <span class="follow-label">The map, to a store or a place:</span>
                <button type="button" data-move="">Glides there</button>
                <button type="button" data-move="jump">Jumps there</button>
            </div>
            <!-- The colours, the page's and the map's: every one a variable
                 (example.css, its top) — a palette is those, nothing else. -->
            <div class="follow" role="group" aria-label="Colours">
                <span class="follow-label">Colours, the map's too:</span>
                <button type="button" data-palette-choice="">Saltanat</button>
                <button type="button" data-palette-choice="garnet">Garnet &amp; blue</button>
                <button type="button" data-palette-choice="purple">Purple &amp; yellow</button>
            </div>
            <!-- data-pg-locator-address: "read", a
                 link opens it as it says; "write", the address follows it all,
                 the map's view too — copy it, send it, it opens the same. -->
            <div class="follow" role="group" aria-label="The address">
                <span class="follow-label">The address:</span>
                <button type="button" data-address="read">Opens links</button>
                <button type="button" data-address="write">Follows everything — copy it, send it</button>
            </div>
            <div class="kinds" role="group" aria-label="Kind">
                <!-- "" is all of them; a kind pressed again is all too. -->
                <button type="button" data-pg-locator-kind-filter="">All</button>
                <button type="button" data-pg-locator-kind-filter="store">Stores</button>
                <button type="button" data-pg-locator-kind-filter="service">Service centres</button>
            </div>
            <!-- Near me, when the browser couldn't say. -->
            <p class="located-no" role="status">Your location couldn't be read — the browser was refused, or couldn't tell. The list is as it was.</p>

            <div class="split">
                <div class="list-box">
                    <div class="list-head">
                        <p aria-live="polite"><b data-pg-locator-count>${stores.length}</b> points of sale</p>
                        <div class="list-tools">
                            <button type="button" class="reset" data-pg-locator-reset hidden>Reset filters<span aria-hidden="true">×</span></button>
                            <button type="button" class="near" data-pg-locator-near>${ICON.locate}<span>Near me</span></button>
                        </div>
                    </div>
                    <!-- A place found by name: the nearest to it first. -->
                    <p class="found-note">Nearest to <b data-pg-locator-found-name></b> first.</p>
                    <ul class="list" data-pg-locator-list data-lenis-prevent>${stores.map(finderStore).join("")}
                    </ul>
                    <div class="empty" data-pg-locator-empty hidden>
                        <p class="empty-word">No store by that name. <b>Press Enter</b> to find it as a place — a country or a city, in any language: Belgium, Belçika, 比利时.</p>
                        <p class="empty-none">Not found as a place either. Try another spelling.</p>
                        <p class="empty-filter">No point of sale here. Try another place or kind.</p>
                    </div>
                </div>
                <div class="map-box" data-pg-locator-map-box>
                    <div class="map" data-pg-locator-map></div>
                    <!-- Following the map with a button: shown once the map is moved by hand. -->
                    <button type="button" class="map-area" data-pg-locator-search-area hidden>Search this area</button>
                    <button type="button" class="map-button map-full" data-pg-locator-fullscreen aria-pressed="false" aria-label="Full screen">${ICON.full}</button>
                    <div class="map-zoom">
                        <button type="button" class="map-button" data-pg-locator-zoom-in aria-label="Zoom in">${ICON.plus}</button>
                        <button type="button" class="map-button" data-pg-locator-zoom-out aria-label="Zoom out">${ICON.minus}</button>
                    </div>
                </div>
            </div>
            <!-- The pin and the cluster: this, the cluster with its count. -->
            <template data-pg-locator-pin><span class="pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5 12 3l9 6.5M5 8v12h14V8M9.5 20v-6h5v6" /></svg></span></template>
        </section>

        <!-- Two on one page: this one's links say ?tr-place=… -->
        <section class="provinces" id="provinces" data-pg-locator data-pg-locator-address="read" data-pg-locator-address-prefix="tr-" aria-labelledby="provinces-title">
            <div class="finder-title">
                <p class="kicker">Points of sale</p>
                <h2 id="provinces-title">Where to find us</h2>
                <span class="rule" aria-hidden="true"></span>
                <p>Across Türkiye, in our stores and service centres. Press a province on the map for its points of sale — again, or out of the provinces, for all of them.</p>
            </div>
            <div class="country">
                ${svg.trim()}
                <span class="tip" data-pg-locator-tip hidden></span>
            </div>
            <div class="bar bar-compact">
                <label class="bar-search">
                    ${ICON.search}
                    <span class="visually-hidden">Search</span>
                    <input type="search" data-pg-locator-search placeholder="A country, a city or a store's name" autocomplete="off" enterkeyhint="search" />
                </label>
                <label class="bar-place">
                    <span class="visually-hidden">Province</span>
                    <select data-pg-locator-place>
                        <option value="">All provinces</option>
                        ${options(home)}
                    </select>
                </label>
            </div>
            <div class="list-head">
                <p aria-live="polite"><b data-pg-locator-count>${home.length}</b> points of sale in Türkiye</p>
                <button type="button" class="reset" data-pg-locator-reset hidden>Reset filters<span aria-hidden="true">×</span></button>
            </div>
            <ul class="cards">${home.map(provinceStore).join("")}
            </ul>
            <div class="empty" data-pg-locator-empty hidden>
                <p class="empty-word">No store by that name. <b>Press Enter</b> to find it as a place — the nearest first.</p>
                <p class="empty-none">Not found as a place either. Try another spelling.</p>
                <p class="empty-filter">No point of sale here. Try another province.</p>
            </div>
        </section>

        <!-- The third: pins of your own — an office's customers, the places to
             visit. The package puts and shows them; keeping them is the
             site's: its server — here, this browser (the script below). -->
        <section class="finder pins" id="pins" data-pg-locator data-pg-locator-address="read" data-pg-locator-address-prefix="pin-" aria-labelledby="pins-title">
            <div class="finder-title">
                <p class="kicker">For the office</p>
                <h2 id="pins-title">Your customers on the map</h2>
                <span class="rule" aria-hidden="true"></span>
                <p>Find a company or put it on the map yourself, say what it is to you — to visit, a customer, to meet — and it is in the list.</p>
            </div>

            <div class="bar">
                <label class="bar-search">
                    ${ICON.search}
                    <span class="visually-hidden">Find a place to pin</span>
                    <input type="search" data-pg-locator-pin-search placeholder="A company, an address, a Google Maps link or 38.70, 35.35" autocomplete="off" enterkeyhint="search" />
                </label>
                <button type="button" class="bar-press" data-pg-locator-pin-press aria-pressed="false">${ICON.pin}<span class="when-off">Press on the map</span><span class="when-on">Cancel</span></button>
            </div>
            <div class="spots" data-pg-locator-pin-results hidden></div>
            <p class="pin-say say-press" role="status">Press the map where it is.</p>
            <p class="pin-say say-none" role="status">Not found: many small companies are not on OpenStreetMap. Type its street, <b>press on the map</b>, or copy its link from Google Maps' address bar.</p>
            <p class="pin-say say-short-link" role="status">A short link doesn't say where it goes. Open it, and copy the address bar's.</p>

            <div class="kinds" role="group" aria-label="Tag">
                <button type="button" data-pg-locator-kind-filter="">All <span data-pg-locator-kind-count=""></span></button>${Object.entries(TAGS)
                    .map(([tag, [label]]) => `
                <button type="button" class="tag-${tag}" data-pg-locator-kind-filter="${tag}"><i></i>${label} <span data-pg-locator-kind-count="${tag}"></span></button>`)
                    .join("")}
            </div>

            <div class="split">
                <div class="list-box">
                    <!-- Shown once there is a spot: its address and its point filled. -->
                    <form class="pin-form" data-pg-locator-pin-form hidden>
                        <label>Name<input name="name" required autocomplete="off" /></label>
                        <fieldset>
                            <legend>It is</legend>${Object.entries(TAGS)
                                .map(([tag, [label]], i) => `
                            <label class="tag-${tag}"><input type="radio" name="tag" value="${tag}"${i ? "" : " checked"} /><i></i>${label}</label>`)
                                .join("")}
                        </fieldset>
                        <label>Address<input name="address" autocomplete="off" /></label>
                        <label>Note<input name="note" autocomplete="off" placeholder="An account, a day, a name" /></label>
                        <p class="pin-hint">Drag the pin on the map to the very spot.</p>
                        <div class="pin-form-do">
                            <button type="submit">Save</button>
                            <button type="button" data-pg-locator-pin-cancel>Cancel</button>
                        </div>
                    </form>
                    <div class="list-head">
                        <p aria-live="polite"><b data-pg-locator-count>0</b> on the map</p>
                        <div class="list-tools">
                            <button type="button" class="reset" data-pg-locator-reset hidden>Reset filters<span aria-hidden="true">×</span></button>
                            <button type="button" class="near" data-pg-locator-near>${ICON.locate}<span>Near me</span></button>
                        </div>
                    </div>
                    <label class="list-search">
                        ${ICON.search}
                        <span class="visually-hidden">Search in the list</span>
                        <input type="search" data-pg-locator-search placeholder="In the list: a name, a place, a note" autocomplete="off" />
                    </label>
                    <p class="removed" role="status" hidden><span></span> removed. <button type="button">Undo</button></p>
                    <ul class="list" data-pg-locator-list data-lenis-prevent></ul>
                    <p class="no-pins">None yet. Find a company above, or press on the map.</p>
                    <div class="empty" data-pg-locator-empty hidden>
                        <p class="empty-word">None with that word. <b>Press Enter</b> to see who is nearest to it, as a place.</p>
                        <p class="empty-none">Not found as a place either.</p>
                        <p class="empty-filter">None with this tag.</p>
                    </div>
                </div>
                <div class="map-box" data-pg-locator-map-box>
                    <div class="map" data-pg-locator-map></div>
                    <button type="button" class="map-button map-full" data-pg-locator-fullscreen aria-pressed="false" aria-label="Full screen">${ICON.full}</button>
                    <div class="map-zoom">
                        <button type="button" class="map-button" data-pg-locator-zoom-in aria-label="Zoom in">${ICON.plus}</button>
                        <button type="button" class="map-button" data-pg-locator-zoom-out aria-label="Zoom out">${ICON.minus}</button>
                    </div>
                </div>
            </div>
            <!-- A pin for each tag, and the draft's; the plain one is the clusters'. -->
            <template data-pg-locator-pin><span class="pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" /></svg></span></template>
            <template data-pg-locator-pin="draft"><span class="pin pin-new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></span></template>${Object.entries(TAGS)
                .map(([tag, [, icon]]) => `
            <template data-pg-locator-pin="${tag}"><span class="pin tag-${tag}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></span></template>`)
                .join("")}
        </section>

        <footer class="credits">
            <p>
                The map: <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a> with
                <a href="https://github.com/Leaflet/Leaflet.markercluster" target="_blank" rel="noopener">Leaflet.markercluster</a>, its
                tiles <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>'s, drawn by
                <a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre GL</a> — data © OpenStreetMap contributors. No key, no
                bill. The provinces: <a href="https://github.com/dnomak/svg-turkiye-haritasi" target="_blank" rel="noopener">svg-turkiye-haritasi</a>
                (MIT). The stores and the companies are made up; the pins you put stay in this browser.
            </p>
        </footer>

        <script type="module">
            import { initLocator } from "@plusguard/locator";

            const query = new URLSearchParams(location.search);
            const finder = document.getElementById("finder");

            // The setting: the list as the map moves — set at once, kept in the
            // address (?follow=live, ?follow=button).
            const follow = (value) => {
                if (value) finder.setAttribute("data-pg-locator-follow-map", value);
                else finder.removeAttribute("data-pg-locator-follow-map");
                document.querySelectorAll("[data-follow]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.follow === value)));
                const next = new URLSearchParams(location.search);
                if (value) next.set("follow", value);
                else next.delete("follow");
                history.replaceState(history.state, "", (next.size ? \`?\${next}\` : location.pathname) + location.hash);
            };
            const asked = query.get("follow");
            follow(asked === "live" || asked === "button" ? asked : "");
            document.querySelectorAll("[data-follow]").forEach((b) => b.addEventListener("click", () => follow(b.dataset.follow)));

            // The address: links opened (read), or the address following it
            // all (write) — kept in the address too (?address=write).
            const address = (value) => {
                finder.setAttribute("data-pg-locator-address", value);
                document.querySelectorAll("[data-address]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.address === value)));
                const next = new URLSearchParams(location.search);
                if (value === "write") next.set("address", value);
                else next.delete("address");
                history.replaceState(history.state, "", (next.size ? \`?\${next}\` : location.pathname) + location.hash);
            };
            address(query.get("address") === "write" ? "write" : "read");

            // How the map goes: gliding, or at once (?move=jump).
            const move = (value) => {
                if (value) finder.setAttribute("data-pg-locator-move", value);
                else finder.removeAttribute("data-pg-locator-move");
                document.querySelectorAll("[data-move]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.move === value)));
                const next = new URLSearchParams(location.search);
                if (value) next.set("move", value);
                else next.delete("move");
                history.replaceState(history.state, "", (next.size ? \`?\${next}\` : location.pathname) + location.hash);
            };
            move(query.get("move") === "jump" ? "jump" : "");
            document.querySelectorAll("[data-move]").forEach((b) => b.addEventListener("click", () => move(b.dataset.move)));

            // The palette: Saltanat's, garnet & blue, purple & yellow — kept in
            // the address.
            const palette = (value) => {
                if (value) document.documentElement.dataset.palette = value;
                else delete document.documentElement.dataset.palette;
                document.querySelectorAll("[data-palette-choice]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.paletteChoice === value)));
                const next = new URLSearchParams(location.search);
                if (value) next.set("palette", value);
                else next.delete("palette");
                history.replaceState(history.state, "", (next.size ? \`?\${next}\` : location.pathname) + location.hash);
            };
            palette(document.documentElement.dataset.palette ?? "");
            document.querySelectorAll("[data-palette-choice]").forEach((b) => b.addEventListener("click", () => palette(b.dataset.paletteChoice)));
            document.querySelectorAll("[data-address]").forEach((b) => b.addEventListener("click", () => address(b.dataset.address)));

            // The map's style follows the page: OpenFreeMap's positron, or its dark.
            const style = () =>
                [finder, document.getElementById("pins")].forEach((section) =>
                    section.setAttribute(
                        "data-pg-locator-style",
                        \`https://tiles.openfreemap.org/styles/\${document.documentElement.dataset.scheme === "dark" ? "dark" : "positron"}\`,
                    ),
                );
            style();
            new MutationObserver(style).observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme"] });

            /* ---------- The pins: the site's part ----------
               A site keeps them on its server; here, in this browser. The
               package says what was saved (pg-locator:pin); this keeps
               it and draws it — the map follows the list. */
            const KEY = "pg-locator-example-pins";
            const TAGS = ${JSON.stringify(Object.fromEntries(Object.entries(TAGS).map(([tag, [label]]) => [tag, label])))};
            const pinsSection = document.getElementById("pins");
            const pinsList = pinsSection.querySelector(".list");
            const removed = pinsSection.querySelector(".removed");
            let pins = ${JSON.stringify(pins)};
            try {
                pins = JSON.parse(localStorage.getItem(KEY)) ?? pins;
            } catch {}
            const keepPins = () => {
                try {
                    localStorage.setItem(KEY, JSON.stringify(pins));
                } catch {}
            };
            const el = (tag, props = {}, ...children) => {
                const node = document.createElement(tag);
                for (const [name, value] of Object.entries(props)) node.setAttribute(name, value);
                node.append(...children);
                return node;
            };
            const drawPin = (pin) => {
                const go = \`https://www.google.com/maps/dir/?api=1&destination=\${pin.lat},\${pin.lng}\`;
                const directions = (props) => el("a", { href: go, target: "_blank", rel: "noopener", ...props }, "Get directions");
                const tag = el("select", { "aria-label": \`What \${pin.name} is\`, class: \`pin-tag tag-\${pin.tag}\` });
                for (const [value, label] of Object.entries(TAGS)) tag.append(el("option", { value }, label));
                tag.value = pin.tag;
                const remove = el("button", { type: "button", class: "pin-remove", "aria-label": \`Remove \${pin.name}\` }, "Remove");
                const popup = el("template", { "data-pg-locator-popup": "" });
                popup.content.append(el("b", {}, pin.name), el("span", {}, pin.address), directions());
                const item = el(
                    "li",
                    {
                        class: "store",
                        tabindex: "0",
                        "data-pg-locator-item": "",
                        "data-pg-locator-id": pin.id,
                        "data-pg-locator-lat": pin.lat,
                        "data-pg-locator-lng": pin.lng,
                        "data-pg-locator-kind": pin.tag,
                    },
                    el("div", { class: "store-head" }, el("h3", {}, pin.name), tag),
                    el("p", { class: "pin-address" }, pin.address),
                    ...(pin.note ? [el("p", { class: "pin-note" }, pin.note)] : []),
                    el("p", { class: "store-away pin-away" }, el("span", { "data-pg-locator-distance": "" }), " away"),
                    el("div", { class: "pin-do" }, directions({ class: "store-go" }), remove),
                    popup,
                );
                tag.addEventListener("change", () => {
                    pin.tag = tag.value;
                    tag.className = \`pin-tag tag-\${pin.tag}\`;
                    item.setAttribute("data-pg-locator-kind", pin.tag);
                    keepPins();
                });
                remove.addEventListener("click", () => {
                    const at = pins.indexOf(pin);
                    const next = item.nextSibling;
                    pins.splice(at, 1);
                    item.remove();
                    keepPins();
                    removed.hidden = false;
                    removed.firstElementChild.textContent = pin.name;
                    removed.querySelector("button").onclick = () => {
                        pins.splice(at, 0, pin);
                        pinsList.insertBefore(item, next);
                        keepPins();
                        removed.hidden = true;
                    };
                });
                return item;
            };
            pinsList.append(...pins.map(drawPin));
            pinsSection.addEventListener("pg-locator:pin", (e) => {
                const { name, tag, address, note, lat, lng } = e.detail;
                const pin = { id: crypto.randomUUID().slice(0, 8), name: name.trim(), tag, address: address.trim(), note: note.trim(), lat, lng };
                pins.unshift(pin);
                keepPins();
                removed.hidden = true;
                pinsList.prepend(drawPin(pin));
            });

            initLocator();
        </script>
        <script>
            // The colour-scheme switch: one choice for every example, kept in this
            // browser — an example open in another tab follows it.
            (() => {
                const key = "pg-example-scheme";
                const root = document.documentElement;
                const system = matchMedia("(prefers-color-scheme: dark)");
                const buttons = document.querySelectorAll("[data-scheme-choice]");
                let choice = "system";
                try {
                    choice = localStorage.getItem(key) || "system";
                } catch {}
                const apply = () => {
                    const dark = choice === "dark" || (choice === "system" && system.matches);
                    root.dataset.scheme = dark ? "dark" : "light";
                    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.schemeChoice === choice)));
                };
                buttons.forEach((b) =>
                    b.addEventListener("click", () => {
                        choice = b.dataset.schemeChoice;
                        try {
                            localStorage.setItem(key, choice);
                        } catch {}
                        apply();
                    }),
                );
                system.addEventListener("change", apply);
                addEventListener("storage", (e) => {
                    if (e.key !== key) return;
                    choice = e.newValue || "system";
                    apply();
                });
                apply();
            })();
        </script>
    </body>
</html>
`;

writeFileSync(new URL("./index.html", here), html);
console.log(`index.html: ${stores.length} stores, ${home.length} in Türkiye`);
