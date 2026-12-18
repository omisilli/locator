/// <reference path="./modules.d.ts" />
/*
 * locator — a list and a map as one: stores, dealers, customers, visits,
 * anything with a place. Each is an item here.
 *
 * <section data-pg-locator>
 *     <select data-pg-locator-place>…</select>               optional
 *     <input data-pg-locator-search />                       optional
 *     <button data-pg-locator-near>Near me</button>          optional
 *     <button data-pg-locator-kind-filter="showroom">        optional
 *     <b data-pg-locator-count>22</b> items
 *     <ul data-pg-locator-list>
 *         <li data-pg-locator-item data-pg-locator-lat="41.11"
 *             data-pg-locator-lng="29.02" data-pg-locator-place="İstanbul"
 *             data-pg-locator-kind="showroom">
 *             <h3>…</h3> … <span data-pg-locator-distance></span>
 *             <template data-pg-locator-popup>…</template>
 *         </li>
 *     </ul>
 *     <p data-pg-locator-empty hidden>No item here.</p>
 *     <div data-pg-locator-map></div>                    optional
 *     <svg data-pg-locator-provinces>                    optional
 *         <g data-pg-locator-province="Ankara">…</g>
 *     </svg>
 * </section>
 *
 * The map — Leaflet, its tiles OpenFreeMap's (vector, drawn by MapLibre),
 * the items clustered when close: every item marked from the start, the
 * map fitting them. An item pressed in the list: the map goes to it, its
 * popup opens. A pin pressed: its item is the current one in the list,
 * scrolled to in the list's own scroll. The pin and the cluster: the
 * section's <template data-pg-locator-pin> if it has one (a cluster
 * is the pin with its count in a <b>), a dot if not.
 *
 * Filters — the place (a select, or a province pressed), the kind (the
 * buttons: pressed again, all), the search (name, address, any text in the
 * item; ı/i, ş/s… alike): the list keeps what is left, the pins too, and
 * the map fits them. data-pg-locator-count is the number left,
 * data-pg-locator-empty is shown when none is.
 *
 * Near me — the browser asks where you are: every item's distance is
 * written into its data-pg-locator-distance, the list goes nearest
 * first (CSS order: the markup is never moved), you are a dot on the map,
 * and the map shows you and the nearest, its popup open.
 * data-pg-locator-located on the section: "true", or why not —
 * "denied", "unavailable", "timeout"; aria-busy on the button meanwhile.
 *
 * A word no item has — a country, a city, in any language: "Belçika",
 * "比利时", "Istanbul" — data-pg-locator-unfound on the section, and
 * Enter — or a data-pg-locator-find button — finds it as a place (OpenStreetMap's Nominatim, or the address in
 * data-pg-locator-geocoder; "off": never): every item again, the
 * nearest to it first, its distance written, the map on the place and the
 * nearest item. data-pg-locator-found: "true" — its name in
 * data-pg-locator-found-name — or "none"; aria-busy on the search
 * meanwhile. Typing again leaves it.
 *
 * data-pg-locator-follow-map on the section — off by default: the
 * list follows the map, only the items in its view listed, as it is moved
 * and zoomed. ="button": not at once — once the map is moved by hand, the
 * data-pg-locator-search-area button (hidden till then) shows; pressed,
 * the list is what is in that view, till a filter changes. Set, changed or
 * taken away at any time.
 *
 * The provinces — an SVG of the country's provinces: a province with a
 * item has data-pg-locator-has; pressed, the place filter is it
 * (pressed again, or out of them — the sea, a province with no item — all
 * places); the chosen one has data-pg-locator-current.
 * data-pg-locator-tip, if there is one, follows the mouse with the
 * province's name — at --pg-locator-tip-x / -y, with
 * data-pg-locator-has if it has an item; not for a finger.
 *
 * data-pg-locator-reset — a button: back to the page as it opened —
 * every filter off, Near me undone, no item chosen, the map fitting all.
 * Hidden till something changes (a filter, Near me, an item chosen, the
 * map moved by hand).
 *
 * The map's own buttons are the site's, anywhere in the section:
 * data-pg-locator-zoom-in, -zoom-out, -fullscreen (aria-pressed).
 * Full screen is data-pg-locator-map-box — the map and its buttons
 * — or the map alone.
 *
 * data-pg-locator-style: the map's style — OpenFreeMap's liberty by
 * default; positron, bright, dark, fiord, or any MapLibre style's address.
 * Changed at any time: a dark page, a dark map.
 *
 * The address — data-pg-locator-address on the section (none by
 * default): "read" — a link opens it as it says: ?item= (an item's
 * data-pg-locator-id: chosen, its popup open, scrolled to), ?place=,
 * ?kind=, ?q= (a word no item has: the place found), ?map=lat,lng,zoom;
 * "write" — that too, and as it changes the address says so (replaced, not
 * a new history step): copied and sent, it opens the same.
 * data-pg-locator-address-prefix — two on one page: "tr-" reads and
 * writes ?tr-place=…
 *
 * The map's own colours — its land, water, roads, words — are the site's
 * too: --pg-locator-map-land, -green, -water, -building, -road,
 * -road-edge, -border, -text, -text-halo, on the section or above; a part
 * without one is the style's. They follow the page's as it changes.
 *
 * data-pg-locator-move: how the map goes to an item, a place, what
 * the filters leave. It glides — out, across, in — by default; "jump": at
 * once. Read at each trip: changed at any time.
 *
 * Reduced motion: the map jumps, it doesn't glide.
 *
 * The items can come later, or change — an API, React: the pins, the
 * counts and the provinces follow. The popup's and the pin's markup: a
 * <template>, or any element with hidden (React).
 *
 * Pins of your own — customers, places to visit: the visitor puts them.
 * data-pg-locator-pin-search (an input): Enter finds a place — its
 * choices written into data-pg-locator-pin-results — or reads a
 * Google Maps or OpenStreetMap link, or "38.70, 35.35";
 * data-pg-locator-pin-press (a button): the next press on the map is
 * the spot. A draft stands there, to be dragged, and the site's
 * <form data-pg-locator-pin-form hidden> shows, its name, address,
 * lat and lng filled. Submitted: pg-locator:pin on the section, its
 * detail the form's fields — the site keeps it (its server) and draws the
 * item. -pin-cancel, or Esc: none. On the section:
 * data-pg-locator-pinning, -draft, -pin-found ("true", "none",
 * "short-link": it says nothing of where it goes).
 *
 * A pin by kind: data-pg-locator-pin="visit" is that kind's,
 * "draft" the one not yet saved; the plain one is the rest's; how
 * many of a kind: data-pg-locator-kind-count="visit".
 *
 * Leaflet, Leaflet.markercluster, MapLibre GL and MapLibre GL Leaflet are
 * the site's to load — npm, or an import map in a static page; see the
 * README.
 */

import * as Leaflet from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";

const L: any = (Leaflet as any).default ?? Leaflet;

const ROOT = "data-pg-locator";
const LIST = "data-pg-locator-list";
const ITEM = "data-pg-locator-item";
const LAT = "data-pg-locator-lat";
const LNG = "data-pg-locator-lng";
const PLACE = "data-pg-locator-place";
const KIND = "data-pg-locator-kind";
const KIND_FILTER = "data-pg-locator-kind-filter";
const SEARCH = "data-pg-locator-search";
const NEAR = "data-pg-locator-near";
const COUNT = "data-pg-locator-count";
const EMPTY = "data-pg-locator-empty";
const DISTANCE = "data-pg-locator-distance";
const POPUP = "data-pg-locator-popup";
const PIN = "data-pg-locator-pin";
const MAP = "data-pg-locator-map";
const STYLE = "data-pg-locator-style";
const PROVINCES = "data-pg-locator-provinces";
const PROVINCE = "data-pg-locator-province";
const HAS = "data-pg-locator-has";
const TIP = "data-pg-locator-tip";
const CURRENT = "data-pg-locator-current";
const LOCATED = "data-pg-locator-located";
const FOLLOW = "data-pg-locator-follow-map";
const OUTSIDE = "data-pg-locator-outside";
const ZOOM_IN = "data-pg-locator-zoom-in";
const ZOOM_OUT = "data-pg-locator-zoom-out";
const FULLSCREEN = "data-pg-locator-fullscreen";
const MAP_BOX = "data-pg-locator-map-box";
const SEARCH_AREA = "data-pg-locator-search-area";
const GEOCODER = "data-pg-locator-geocoder";
const RESET = "data-pg-locator-reset";
const FIND = "data-pg-locator-find";
const ID = "data-pg-locator-id";
const MOVE = "data-pg-locator-move";
const KIND_COUNT = "data-pg-locator-kind-count";
const PIN_SEARCH = "data-pg-locator-pin-search";
const PIN_RESULTS = "data-pg-locator-pin-results";
const PIN_RESULT = "data-pg-locator-pin-result";
const PIN_FOUND = "data-pg-locator-pin-found";
const PIN_PRESS = "data-pg-locator-pin-press";
const PIN_FORM = "data-pg-locator-pin-form";
const PIN_CANCEL = "data-pg-locator-pin-cancel";
const PINNING = "data-pg-locator-pinning";
const DRAFT = "data-pg-locator-draft";
const ADDRESS = "data-pg-locator-address";
const ADDRESS_PREFIX = "data-pg-locator-address-prefix";
const UNFOUND = "data-pg-locator-unfound";
const FOUND = "data-pg-locator-found";
const FOUND_NAME = "data-pg-locator-found-name";

/* Places found by name — any language: Nominatim, OpenStreetMap's. One
   search a press, never as you type (its rules); a site with many visitors
   points data-pg-locator-geocoder at its own proxy or service. */
const DEFAULT_GEOCODER = "https://nominatim.openstreetmap.org/search";

type Place = { name: string; at: [number, number]; bounds: [[number, number], [number, number]] | null };
const places = new Map<string, Place | null>();

async function geocode(base: string, query: string, lang: string, signal: AbortSignal): Promise<Place | null> {
    const key = `${base}|${lang}|${fold(query)}`;
    if (places.has(key)) return places.get(key)!;
    const url = new URL(base, location.href);
    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    if (lang) url.searchParams.set("accept-language", lang);
    const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`geocoder ${res.status}`);
    const hit = (await res.json())?.[0];
    const place: Place | null = hit
        ? {
              name: hit.name || String(hit.display_name ?? query).split(",")[0],
              at: [parseFloat(hit.lat), parseFloat(hit.lon)],
              bounds: Array.isArray(hit.boundingbox)
                  ? [
                        [parseFloat(hit.boundingbox[0]), parseFloat(hit.boundingbox[2])],
                        [parseFloat(hit.boundingbox[1]), parseFloat(hit.boundingbox[3])],
                    ]
                  : null,
          }
        : null;
    places.set(key, place);
    return place;
}

/* ---------- Where to put a pin ---------- */
type Spot = { name: string; address: string; at: [number, number]; street?: boolean };

/* The places a word may mean, with their addresses. */
async function findSpots(base: string, query: string, lang: string, signal: AbortSignal): Promise<Spot[]> {
    const url = new URL(base, location.href);
    for (const [k, v] of Object.entries({ q: query, format: "jsonv2", limit: "6", ...(lang && { "accept-language": lang }) })) url.searchParams.set(k, v);
    const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`geocoder ${res.status}`);
    const hits: any[] = (await res.json()) ?? [];
    return hits.map((h) => ({
        name: h.name || "",
        address: String(h.display_name ?? ""),
        at: [parseFloat(h.lat), parseFloat(h.lon)],
        // A street, a district, a town: an address, not who is there.
        street: ["highway", "place", "boundary", "landuse", "natural"].includes(h.category),
    }));
}

/* The address of a point — Nominatim's /reverse, beside its /search. */
async function addressOf(base: string, at: [number, number], lang: string, signal: AbortSignal): Promise<string> {
    const url = new URL(base, location.href);
    if (!/\/search\/?$/.test(url.pathname)) return "";
    url.pathname = url.pathname.replace(/\/search\/?$/, "/reverse");
    for (const [k, v] of Object.entries({ lat: String(at[0]), lon: String(at[1]), format: "jsonv2", ...(lang && { "accept-language": lang }) })) url.searchParams.set(k, v);
    const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
    return res.ok ? String((await res.json())?.display_name ?? "") : "";
}

/* "38.7000, 35.3501", or a map's link with the point in it: Google Maps'
   (the place's own point, !3d…!4d…, before the view's @…), with the name it
   says; OpenStreetMap's. A short link says nothing of where it goes: "short". */
function readSpot(text: string): Spot | "short" | null {
    const t = text.trim();
    const spot = (lat: string, lng: string, name = ""): Spot | null => {
        const at: [number, number] = [parseFloat(lat), parseFloat(lng)];
        return Math.abs(at[0]) <= 90 && Math.abs(at[1]) <= 180 ? { name, address: "", at } : null;
    };
    const pair = /^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(t);
    if (pair) return spot(pair[1], pair[2]);
    if (!/^https?:\/\//i.test(t)) return null;
    if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(t)) return "short";
    let link = t;
    try {
        link = decodeURIComponent(t);
    } catch {}
    const n = "(-?\\d{1,3}(?:\\.\\d+)?)";
    const hit =
        new RegExp(`!3d${n}!4d${n}`).exec(link) ??
        new RegExp(`[?&](?:q|query|ll|destination|center)=${n},\\s*${n}`).exec(link) ??
        new RegExp(`@${n},${n}`).exec(link) ??
        new RegExp(`[?&]mlat=${n}&mlon=${n}`).exec(link) ??
        new RegExp(`#map=[\\d.]+/${n}/${n}`).exec(link);
    const name = /\/place\/([^/@]+)/.exec(link)?.[1].replace(/\+/g, " ") ?? "";
    return hit ? spot(hit[1], hit[2], /^-?\d/.test(name) ? "" : name) : null;
}

export const VERSION = "1.0.0";

/* OpenFreeMap's styles: liberty, bright, positron, dark, fiord. */
const DEFAULT_STYLE = "https://tiles.openfreemap.org/styles/liberty";

/* ---------- The map's own colours ----------
   The tiles are drawn here, in the browser: the land, the water, the roads,
   the words are each a layer, and each can have the site's colour —
   --pg-locator-map-<part>, on the section or above. A part without
   one keeps the style's. Any OpenMapTiles style has these layers;
   OpenFreeMap's all do. */
const MAP_PARTS = ["land", "green", "water", "building", "road", "road-edge", "border", "text", "text-halo"] as const;
type MapColours = Partial<Record<(typeof MAP_PARTS)[number], string>>;
type Paint = Record<string, unknown>;

/* Any CSS colour — var(), color-mix(), light-dark() — as rgba(), the one
   the map reads. */
let pixel: CanvasRenderingContext2D | null = null;
function readColours(root: HTMLElement): MapColours {
    const css = getComputedStyle(root);
    const probe = document.createElement("span");
    probe.hidden = true;
    const out: MapColours = {};
    for (const part of MAP_PARTS) {
        const value = css.getPropertyValue(`--pg-locator-map-${part}`).trim();
        if (!value || !CSS.supports("color", value)) continue;
        if (!probe.isConnected) root.append(probe);
        probe.style.color = value;
        pixel ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
        if (!pixel) continue;
        pixel.clearRect(0, 0, 1, 1);
        pixel.fillStyle = getComputedStyle(probe).color;
        pixel.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
        out[part] = `rgba(${r},${g},${b},${+(a / 255).toFixed(3)})`;
    }
    probe.remove();
    return out;
}

/* What a layer of the style is painted with, in these colours. */
function paintOf(layer: any, c: MapColours): Paint {
    const id = String(layer.id);
    const of = layer["source-layer"];
    const paint: Paint = {};
    const set = (prop: string, value?: string): void => void (value && (paint[prop] = value));
    if (layer.type === "background") set("background-color", c.land);
    else if (layer.type === "symbol") {
        // A road's number sits on its own sign: left as it is.
        if (!/shield/.test(id) && layer.layout?.["text-field"]) {
            set("text-color", c.text);
            set("text-halo-color", c["text-halo"]);
        }
    } else if (layer.type === "fill") {
        const green = of === "park" || /wood|park|grass|forest/.test(id);
        const part = of === "water" ? c.water : of === "building" ? c.building : green ? c.green : c.land;
        set("fill-color", part);
        if (part && layer.paint?.["fill-pattern"]) paint["fill-pattern"] = null;
        if (of === "building") set("fill-outline-color", c["road-edge"] ?? c.building);
    } else if (layer.type === "line") {
        const part =
            of === "waterway" ? c.water
            : of === "boundary" ? c.border
            : /pier|dashline/.test(id) ? c.land
            : /casing|railway/.test(id) ? c["road-edge"]
            : of === "transportation" || of === "aeroway" ? c.road
            : undefined;
        set("line-color", part);
    }
    return paint;
}

const reduced = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Lower case, Turkish letters and accents folded: "Sarıyer" is "sariyer". */
const fold = (text: string): string =>
    text
        .toLocaleLowerCase("tr")
        .replace(/ı/g, "i")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/\s+/g, " ")
        .trim();

/* As the crow flies, km. */
function km(a: [number, number], b: [number, number]): number {
    const rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad;
    const dLng = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

type Item = {
    el: HTMLElement;
    id: string;
    at: [number, number] | null;
    place: string;
    kind: string;
    text: string;
    marker: any;
    km: number | null;
    shown: boolean;
};

type Locator = {
    root: HTMLElement;
    list: HTMLElement | null;
    items: Item[];
    place: string;
    kind: string;
    query: string;
    map: any;
    cluster: any;
    you: any;
    current: Item | null;
    sync: () => void;
    stop: () => void;
};

function readItems(root: HTMLElement): Item[] {
    return [...root.querySelectorAll<HTMLElement>(`[${ITEM}]`)]
        .filter((el) => el.closest(`[${ROOT}]`) === root)
        .map((el) => {
            const lat = parseFloat(el.getAttribute(LAT) ?? "");
            const lng = parseFloat(el.getAttribute(LNG) ?? "");
            const copy = el.cloneNode(true) as HTMLElement;
            copy.querySelectorAll(`template, script, style, [${POPUP}]`).forEach((n) => n.remove());
            return {
                el,
                id: el.getAttribute(ID) ?? "",
                at: Number.isFinite(lat) && Number.isFinite(lng) ? ([lat, lng] as [number, number]) : null,
                place: el.getAttribute(PLACE) ?? "",
                kind: el.getAttribute(KIND) ?? "",
                text: fold(copy.textContent ?? ""),
                marker: null,
                km: null,
                shown: true,
            };
        });
}

/* A copy of what is in a <template> — or in any element, hidden: React puts
   a template's children beside its content, not in it. */
function contentOf(el: Element): DocumentFragment {
    const from = el instanceof HTMLTemplateElement && el.content.childNodes.length ? el.content : el;
    const out = document.createDocumentFragment();
    from.childNodes.forEach((n) => out.append(n.cloneNode(true)));
    return out;
}

/* A pin's or a cluster's look: the section's template, or a dot. */
function pinIcon(root: HTMLElement, count?: number, kind = ""): any {
    // A kind's own — data-pg-locator-pin="service" — or the section's.
    const all = [...root.querySelectorAll(`[${PIN}]`)];
    const template = (kind && all.find((t) => t.getAttribute(PIN) === kind)) || all.find((t) => ["", "true"].includes(t.getAttribute(PIN)!));
    const box = document.createElement("div");
    if (template) box.append(contentOf(template));
    else box.innerHTML = '<span class="pg-locator-dot"></span>';
    if (count !== undefined) {
        const b = document.createElement("b");
        b.textContent = String(count);
        box.append(b);
    }
    const size = count === undefined ? 40 : 48;
    return L.divIcon({
        html: box.innerHTML,
        className: count === undefined ? "pg-locator-pin" : "pg-locator-cluster",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2],
    });
}

function setUp(root: HTMLElement): Locator {
    const list = root.querySelector<HTMLElement>(`[${LIST}]`);
    const select = root.querySelector<HTMLSelectElement>(`select[${PLACE}]`);
    const search = root.querySelector<HTMLInputElement>(`input[${SEARCH}]`);
    const tip = root.querySelector<HTMLElement>(`[${TIP}]`);
    const box = root.querySelector<HTMLElement>(`[${MAP}]`);
    const self: Locator = {
        root,
        list,
        items: readItems(root),
        place: select?.value ?? "",
        kind: root.querySelector(`[${KIND_FILTER}][aria-pressed="true"]`)?.getAttribute(KIND_FILTER) ?? "",
        query: search ? fold(search.value) : "",
        map: null,
        cluster: null,
        you: null,
        current: null,
        sync: () => {},
        stop: () => {},
    };
    const off: (() => void)[] = [];
    const on = (target: EventTarget, type: string, fn: (e: any) => void, opts?: AddEventListenerOptions): void => {
        target.addEventListener(type, fn, opts);
        off.push(() => target.removeEventListener(type, fn, opts));
    };
    const animate = (): boolean => !reduced();
    let addMarker: (s: Item) => void = () => {};
    let widest = 280;
    let stopped = false;
    let gl: any = null;
    // The style as it came, for a part given its own colour back.
    let plain: any[] = [];
    let painted: MapColours = {};
    const transformStyle = (_: unknown, next: any): any => {
        plain = next.layers;
        painted = readColours(root);
        return {
            ...next,
            layers: plain.map((layer) => {
                const paint: Paint = { ...layer.paint, ...paintOf(layer, painted) };
                for (const prop in paint) if (paint[prop] === null) delete paint[prop];
                return { ...layer, paint };
            }),
        };
    };
    const repaint = (): void => {
        const map = gl?.getMaplibreMap?.();
        const colours = readColours(root);
        if (!map || !plain.length || JSON.stringify(colours) === JSON.stringify(painted)) return;
        const before = painted;
        painted = colours;
        plain.forEach((layer) => {
            if (!map.getLayer(layer.id)) return;
            const paint = paintOf(layer, colours);
            for (const prop in { ...paintOf(layer, before), ...paint }) map.setPaintProperty(layer.id, prop, prop in paint ? paint[prop] : layer.paint?.[prop]);
        });
    };

    /* ---------- The map ---------- */
    if (box) {
        // Lenis leaves the wheel to the map.
        box.setAttribute("data-lenis-prevent", "");
        self.map = L.map(box, {
            zoomControl: false,
            attributionControl: true,
            zoomSnap: 0.5,
            // The clusters need the map's bounds of zoom.
            minZoom: 2,
            maxZoom: 18,
            worldCopyJump: true,
        });
        gl = maplibreGL({ style: root.getAttribute(STYLE) || DEFAULT_STYLE, transformStyle }).addTo(self.map);
        self.cluster = new MarkerClusterGroup({
            showCoverageOnHover: false,
            spiderfyOnMaxZoom: true,
            maxClusterRadius: 56,
            animate: animate(),
            iconCreateFunction: (c: any) => pinIcon(root, c.getChildCount()),
        });
        addMarker = (s) => {
            if (!s.at) return;
            s.marker = L.marker(s.at, { icon: pinIcon(root, undefined, s.kind), keyboard: true, title: s.el.querySelector("h2, h3, h4")?.textContent?.trim() ?? "" });
            s.marker.bindPopup(() => popupOf(s), { maxWidth: widest, autoPanPadding: [24, 24] });
            s.marker.on("click", () => choose(s, "map"));
            s.marker.on("popupclose", () => {
                if (self.current === s) mark(null);
            });
        };
        self.items.forEach(addMarker);
        self.map.addLayer(self.cluster);
        self.map.on("moveend", () => follow());
        // A hand on the map: what moves it next is the visitor's.
        for (const type of ["pointerdown", "wheel", "dblclick", "keydown"]) {
            const mark = (): void => void (byHand = true);
            box.addEventListener(type, mark, { passive: true });
            off.push(() => box.removeEventListener(type, mark));
        }
        // A hand takes the map on its way: what was to open at the end doesn't.
        self.map.on("zoomend", () => (underway = false));
        self.map.on("dragstart", () => settle());
        on(box, "wheel", () => settle(), { passive: true, capture: true });
        // The section resized — a phone turned, the layout changed: the map
        // fills its box again.
        // Its popups no wider than it: Leaflet's margins (44px) and the room
        // kept around one (24px a side) taken off.
        const size = new ResizeObserver(() => {
            self.map.invalidateSize({ pan: false });
            widest = Math.min(280, Math.max(140, self.map.getSize().x - 92));
            self.items.forEach((s) => {
                const popup = s.marker?.getPopup();
                if (popup) popup.options.maxWidth = widest;
            });
        });
        size.observe(box);
        off.push(() => size.disconnect());
    }

    const popupOf = (s: Item): HTMLElement => {
        const template = s.el.querySelector(`[${POPUP}]`);
        const div = document.createElement("div");
        div.className = "pg-locator-popup";
        if (template) div.append(contentOf(template));
        else div.textContent = s.el.querySelector("h2, h3, h4")?.textContent?.trim() ?? "";
        return div;
    };

    /* ---------- Which items ---------- */
    const matches = (s: Item): boolean =>
        (!self.place || s.place === self.place) && (!self.kind || s.kind === self.kind) && (!self.query || s.text.includes(self.query));

    // How the list follows the map: not at all; "live" — as it moves; or
    // "button" — when its "search this area" button is pressed.
    const followMode = (): "" | "live" | "button" => {
        if (!root.hasAttribute(FOLLOW) || !self.map) return "";
        return root.getAttribute(FOLLOW) === "button" ? "button" : "live";
    };
    // The area searched with the button: kept until a filter changes.
    let area: any = null;
    // The map moved by a hand — a drag, a wheel, a pinch, the zoom buttons —
    // not by a filter fitting it.
    let byHand = false;
    // The map moved by hand since the page opened (or the last reset).
    let moved = false;
    const areaButtons = (): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(`[${SEARCH_AREA}]`)];
    const clearArea = (): void => {
        area = null;
        areaButtons().forEach((b) => (b.hidden = true));
    };

    // The list: what matches — and, following the map, what is in its view,
    // or in the area searched.
    const paint = (): void => {
        const mode = followMode();
        // Live, once the map has a view — before its first fit it has none.
        const bounds = mode === "live" ? (self.map._loaded ? self.map.getBounds() : null) : mode === "button" ? area : null;
        let count = 0;
        self.items.forEach((s) => {
            const outside = !!bounds && (!s.at || !bounds.contains(s.at));
            s.el.toggleAttribute(OUTSIDE, outside);
            const show = s.shown && !outside;
            s.el.hidden = !show;
            if (show) count++;
        });
        root.querySelectorAll<HTMLElement>(`[${COUNT}]`).forEach((c) => (c.textContent = String(count)));
        showReset();
        root.querySelectorAll<HTMLElement>(`[${KIND_COUNT}]`).forEach((c) => {
            const kind = c.getAttribute(KIND_COUNT) ?? "";
            c.textContent = String(self.items.filter((s) => !kind || s.kind === kind).length);
        });
        // A word no item has: Enter finds it as a place.
        root.toggleAttribute(UNFOUND, !!self.query && !self.items.some((s) => s.shown));
        root.querySelectorAll<HTMLElement>(`[${EMPTY}]`).forEach((e) => (e.hidden = count > 0 || !self.items.length));
    };
    // Anything changed since the page opened — a filter, Near me, an item
    // chosen, the map moved: the reset buttons show.
    const showReset = (): void => {
        const changed = !!(self.place || self.kind || self.query || area || found || you || moved || self.current);
        root.querySelectorAll<HTMLElement>(`[${RESET}]`).forEach((b) => (b.hidden = !changed));
        writeAddress();
    };

    /* ---------- The address: a link that opens it as it was ----------
       data-pg-locator-address on the section: "read" — a link's
       ?item= ?place= ?kind= ?q= ?map= are opened; "write" — and, as it
       changes, the address says so: the item chosen, the filters, the
       map's centre and zoom — copied and sent, it opens the same. */
    let restoring = true;
    const addressMode = (): "" | "read" | "write" => {
        const v = root.getAttribute(ADDRESS);
        return v === null ? "" : v === "write" ? "write" : "read";
    };
    const key = (name: string): string => (root.getAttribute(ADDRESS_PREFIX) ?? "") + name;
    const writeAddress = (): void => {
        if (restoring || addressMode() !== "write") return;
        const params = new URLSearchParams(location.search);
        const put = (name: string, value: string): void => {
            if (value) params.set(key(name), value);
            else params.delete(key(name));
        };
        put("item", self.current?.id ?? "");
        put("place", self.place);
        put("kind", self.kind);
        put("q", search?.value.trim() ?? "");
        if (self.map) {
            const c = self.map.getCenter();
            put("map", moved || self.current || found || you ? `${c.lat.toFixed(5)},${c.lng.toFixed(5)},${+self.map.getZoom().toFixed(1)}` : "");
        }
        const next = params.toString();
        if (next !== location.search.slice(1)) history.replaceState(history.state, "", next ? `?${next}${location.hash}` : `${location.pathname}${location.hash}`);
    };

    const follow = (): void => {
        if (byHand) moved = true;
        if (followMode() === "button" && byHand) areaButtons().forEach((b) => (b.hidden = false));
        byHand = false;
        paint();
    };

    // The filters changed: the pins too, and the map fits them.
    const filter = (fit = true): void => {
        clearArea();
        const add: any[] = [];
        const remove: any[] = [];
        self.items.forEach((s) => {
            const show = matches(s);
            if (s.marker && self.cluster) {
                const has = self.cluster.hasLayer(s.marker);
                if (show && !has) add.push(s.marker);
                else if (!show && has) remove.push(s.marker);
            }
            s.shown = show;
        });
        if (self.cluster) {
            if (remove.length) self.cluster.removeLayers(remove);
            if (add.length) self.cluster.addLayers(add);
        }
        if (self.current && !self.current.shown) {
            self.map?.closePopup();
            mark(null);
        }
        paintProvinces();
        if (fit) fitShown();
        paint();
    };

    /* ---------- Where the map goes ----------
       To an item, a place, what is left by the filters: it glides — out,
       across, in — or jumps (data-pg-locator-move="jump"). One trip
       at a time: a new one takes over from where the map is, and what was
       to happen at the end of the old one doesn't. */
    const glides = (): boolean => animate() && root.getAttribute(MOVE) !== "jump";
    let trip = 0;
    // On its way: a glide stopped short says nothing of its end — the
    // clusters and the tiles wait for it.
    let underway = false;
    // A hand takes the map: the glide ends here.
    const settle = (): void => {
        trip++;
        if (!underway) return;
        self.map._stop();
        self.map._moveEnd(true);
    };
    // A long way takes longer, but not by much: the flight's length, as
    // Leaflet's flyTo has it, in half to two and a half seconds.
    const glideTime = (center: any, zoom: number): number => {
        const map = self.map;
        const size = map.getSize();
        const w0 = Math.max(size.x, size.y) || 1;
        const w1 = w0 * map.getZoomScale(map.getZoom(), zoom);
        const u = map.project(map.getCenter()).distanceTo(map.project(center)) || 1;
        const rho2 = 1.42 ** 2;
        const b = (w: number, sign: number): number => (w1 * w1 - w0 * w0 + sign * rho2 * rho2 * u * u) / (2 * w * rho2 * u);
        const length = Math.abs(Math.asinh(b(w0, 1)) - Math.asinh(b(w1, -1))) / 1.42;
        return Math.min(2.5, Math.max(0.5, length * 0.55));
    };
    const travel = (center: any, zoom: number, then?: () => void): void => {
        const map = self.map;
        const mine = ++trip;
        const start = (): void => {
            if (mine !== trip) return;
            map._stop();
            byHand = false;
            if (underway && !glides()) map._moveEnd(true);
            const there = Math.abs(map.getZoom() - zoom) < 0.01 && map.project(map.getCenter(), zoom).distanceTo(map.project(center, zoom)) < 2;
            if (there && !underway) return then?.();
            map.once("moveend", () => {
                if (mine === trip) then?.();
            });
            if (glides()) {
                underway = true;
                map.flyTo(center, zoom, { duration: glideTime(center, zoom) });
                return;
            }
            map.setView(center, zoom, { animate: animate() });
        };
        // A zoom still being drawn ends first.
        if (map._animatingZoom) map.once("moveend", start);
        else start();
    };
    const travelTo = (bounds: any, pad: number, maxZoom: number, then?: () => void): void => {
        const map = self.map;
        const zoom = Math.min(maxZoom, map.getBoundsZoom(bounds, false, L.point(pad * 2, pad * 2)));
        const corner = (at: any): any => map.project(at, zoom);
        travel(map.unproject(corner(bounds.getSouthWest()).add(corner(bounds.getNorthEast())).divideBy(2), zoom), zoom, then);
    };

    const fitShown = (): void => {
        if (!self.map) return;
        const points = self.items.filter((s) => s.shown && s.at).map((s) => s.at!);
        if (points.length) travelTo(L.latLngBounds(points), 40, 13);
    };

    /* ---------- The current item ---------- */
    const mark = (s: Item | null): void => {
        self.current = s;
        self.items.forEach((x) => x.el.toggleAttribute(CURRENT, x === s));
        showReset();
    };

    // In the list's own scroll — the page is left where it is.
    const scrollListTo = (s: Item): void => {
        if (!list || list.scrollHeight <= list.clientHeight + 1) return;
        const top = s.el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
        list.scrollTo({ top: Math.max(0, top - 8), behavior: animate() ? "smooth" : "auto" });
    };

    // Its popup, where the map is — brought out of its cluster if in one.
    const open = (s: Item): void => {
        if (!s.marker || !self.cluster) return;
        self.cluster.zoomToShowLayer(s.marker, () => s.marker.openPopup());
    };
    // To it, near enough to see its streets — nearer, if the map was.
    const goTo = (s: Item): void => {
        if (!s.marker || !self.map) return;
        if (!glides()) {
            settle();
            byHand = false;
            return open(s);
        }
        self.map.closePopup();
        travel(s.at, Math.round(Math.max(12, Math.min(self.map.getZoom(), 16)) * 2) / 2, () => open(s));
    };

    const choose = (s: Item, from: "list" | "map"): void => {
        mark(s);
        if (from === "map") scrollListTo(s);
        else goTo(s);
    };

    /* ---------- Near me ---------- */
    const format = (n: number): string => {
        const lang = root.closest("[lang]")?.getAttribute("lang") || undefined;
        try {
            return n < 1
                ? new Intl.NumberFormat(lang, { style: "unit", unit: "meter", maximumFractionDigits: 0 }).format(Math.round(n * 100) * 10)
                : new Intl.NumberFormat(lang, { style: "unit", unit: "kilometer", maximumFractionDigits: n < 10 ? 1 : 0 }).format(n);
        } catch {
            return `${Math.round(n)} km`;
        }
    };

    // Every item's distance from a point, the list nearest first — in
    // CSS's order, the markup unmoved. null: back as written.
    let you: [number, number] | null = null;
    const rank = (from: [number, number] | null): Item[] => {
        self.items.forEach((s) => (s.km = from && s.at ? km(from, s.at) : null));
        const ranked = from ? [...self.items].sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity)) : self.items;
        ranked.forEach((s, i) => {
            s.el.style.order = from ? String(i) : "";
            s.el.querySelectorAll<HTMLElement>(`[${DISTANCE}]`).forEach((d) => (d.textContent = s.km === null ? "" : format(s.km)));
        });
        list?.scrollTo({ top: 0 });
        return ranked;
    };

    const located = (at: [number, number]): void => {
        if (stopped) return;
        you = at;
        leavePlace(false);
        const ranked = rank(at);
        root.setAttribute(LOCATED, "true");
        clearArea();
        const nearest = ranked.find((s) => s.shown && s.at);
        if (self.map) {
            if (self.you) self.you.setLatLng(at);
            else
                self.you = L.marker(at, {
                    icon: L.divIcon({ className: "pg-locator-you", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }),
                    interactive: false,
                    keyboard: false,
                    zIndexOffset: 1000,
                }).addTo(self.map);
        }
        if (!nearest) return;
        mark(nearest);
        if (self.map && nearest.marker) {
            travelTo(L.latLngBounds([at, nearest.at!]), 60, 14, () => open(nearest));
        }
    };

    /* ---------- A place, by name ---------- */
    let found: Place | null = null;
    let finding: AbortController | null = null;
    const lang = (): string => root.closest("[lang]")?.getAttribute("lang") || navigator.language || "";

    // Out of the place: the order is back — from you, if you were found.
    const leavePlace = (reorder = true): void => {
        finding?.abort();
        finding = null;
        search?.removeAttribute("aria-busy");
        if (!found && !root.hasAttribute(FOUND)) return;
        found = null;
        root.removeAttribute(FOUND);
        if (reorder) rank(you);
    };

    const findPlace = async (query: string): Promise<void> => {
        const base = root.getAttribute(GEOCODER) ?? DEFAULT_GEOCODER;
        if (base === "off" || !query.trim()) return;
        finding?.abort();
        const controller = (finding = new AbortController());
        search?.setAttribute("aria-busy", "true");
        let place: Place | null = null;
        try {
            place = await geocode(base, query.trim(), lang(), controller.signal);
        } catch {
            if (controller.signal.aborted) return;
        }
        if (stopped || finding !== controller) return;
        finding = null;
        search?.removeAttribute("aria-busy");
        if (!place) {
            root.setAttribute(FOUND, "none");
            return;
        }
        // The place found: every item again, nearest to it first; the map
        // on the place and the nearest item.
        found = place;
        self.query = "";
        root.removeAttribute(UNFOUND);
        root.setAttribute(FOUND, "true");
        root.querySelectorAll<HTMLElement>(`[${FOUND_NAME}]`).forEach((n) => (n.textContent = place!.name));
        filter(false);
        const ranked = rank(place.at);
        const nearest = ranked.find((s) => s.shown && s.at);
        if (nearest) mark(nearest);
        if (self.map) {
            const box = place.bounds ? L.latLngBounds(place.bounds) : L.latLngBounds([place.at, place.at]);
            if (nearest?.at) box.extend(nearest.at);
            travelTo(box, 50, 13, () => {
                if (nearest) open(nearest);
            });
        }
    };

    const locate = (button: HTMLElement): void => {
        if (!("geolocation" in navigator)) {
            root.setAttribute(LOCATED, "unavailable");
            return;
        }
        button.setAttribute("aria-busy", "true");
        root.removeAttribute(LOCATED);
        navigator.geolocation.getCurrentPosition(
            (p) => {
                button.removeAttribute("aria-busy");
                located([p.coords.latitude, p.coords.longitude]);
            },
            (e) => {
                button.removeAttribute("aria-busy");
                root.setAttribute(LOCATED, e.code === e.PERMISSION_DENIED ? "denied" : e.code === e.TIMEOUT ? "timeout" : "unavailable");
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
        );
    };

    /* ---------- The provinces ---------- */
    const provinces = (): HTMLElement[] =>
        [...root.querySelectorAll<HTMLElement>(`[${PROVINCES}] [${PROVINCE}]`)].filter((p) => p.closest(`[${ROOT}]`) === root);
    const paintProvinces = (): void => {
        const places = new Set(self.items.filter((s) => (!self.kind || s.kind === self.kind)).map((s) => s.place));
        provinces().forEach((p) => {
            const name = p.getAttribute(PROVINCE) ?? "";
            const has = places.has(name);
            p.toggleAttribute(HAS, has);
            // A province with an item is a button: the keyboard reaches it.
            p.setAttribute("role", has ? "button" : "presentation");
            if (has) p.setAttribute("tabindex", "0");
            else p.removeAttribute("tabindex");
            p.toggleAttribute(CURRENT, !!self.place && name === self.place);
        });
    };

    // Every filter off: the place, the kind, the words, the place found, the
    // area searched — the list as it was (nearest you first, if found).
    const reset = (): void => {
        // Near me undone: no distances, the list's own order, no dot.
        you = null;
        self.you?.remove();
        self.you = null;
        root.removeAttribute(LOCATED);
        rank(null);
        self.map?.closePopup();
        mark(null);
        moved = false;
        self.kind = "";
        root.querySelectorAll(`[${KIND_FILTER}]`).forEach((b) => b.setAttribute("aria-pressed", String((b.getAttribute(KIND_FILTER) ?? "") === "")));
        if (search) search.value = "";
        self.query = "";
        leavePlace();
        root.removeAttribute(FOUND);
        setPlace("");
    };

    const setPlace = (place: string): void => {
        self.place = place;
        if (select) select.value = [...select.options].some((o) => o.value === place) ? place : "";
        filter();
    };

    /* ---------- Presses and typing ---------- */
    on(root, "click", (event: MouseEvent) => {
        const t = event.target as Element;
        const kindButton = t.closest<HTMLElement>(`[${KIND_FILTER}]`);
        if (kindButton) {
            const kind = kindButton.getAttribute(KIND_FILTER) ?? "";
            self.kind = self.kind === kind ? "" : kind;
            root.querySelectorAll(`[${KIND_FILTER}]`).forEach((b) => b.setAttribute("aria-pressed", String((b.getAttribute(KIND_FILTER) ?? "") === self.kind)));
            filter();
            return;
        }
        const near = t.closest<HTMLElement>(`[${NEAR}]`);
        if (near) return locate(near);
        if (t.closest(`[${ZOOM_IN}]`)) {
            settle();
            byHand = true;
            return self.map?.zoomIn(1, { animate: animate() });
        }
        if (t.closest(`[${ZOOM_OUT}]`)) {
            settle();
            byHand = true;
            return self.map?.zoomOut(1, { animate: animate() });
        }
        if (t.closest(`[${SEARCH_AREA}]`) && self.map) {
            area = self.map.getBounds();
            areaButtons().forEach((b) => (b.hidden = true));
            return paint();
        }
        const full = t.closest<HTMLElement>(`[${FULLSCREEN}]`);
        if (full) return fullscreen();
        if (t.closest(`[${RESET}]`)) return reset();
        if (t.closest(`[${PIN_PRESS}]`)) return root.hasAttribute(PINNING) ? giveUp() : pressing(true);
        if (t.closest(`[${PIN_CANCEL}]`)) return giveUp();
        const result = t.closest(`[${PIN_RESULT}]`);
        if (result) {
            const spot = spots[[...result.parentElement!.children].indexOf(result)];
            return spot && setDraft(spot, true);
        }
        // The search's button: as Enter — the place, when no item has the word.
        if (t.closest(`[${FIND}]`)) {
            if (search && root.hasAttribute(UNFOUND)) void findPlace(search.value);
            return;
        }
        // A province: it, or again all; out of them — the sea, a province
        // with no item — all places again.
        if (t.closest(`[${PROVINCES}]`)) {
            const province = t.closest<HTMLElement>(`[${PROVINCE}]`);
            const name = province?.hasAttribute(HAS) ? province.getAttribute(PROVINCE) ?? "" : "";
            return setPlace(name && self.place !== name ? name : "");
        }
        // An item pressed — not its links or buttons, they do their own.
        const item = t.closest<HTMLElement>(`[${ITEM}]`);
        if (item && !t.closest("a, button, input, select, textarea, summary")) {
            const s = self.items.find((x) => x.el === item);
            if (s) choose(s, "list");
        }
    });
    on(root, "keydown", (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const t = event.target as HTMLElement;
        if (t.matches(`[${ITEM}]`)) {
            event.preventDefault();
            const s = self.items.find((x) => x.el === t);
            if (s) choose(s, "list");
        } else if (t.matches(`[${PROVINCES}] [${PROVINCE}]`)) {
            event.preventDefault();
            t.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        }
    });
    if (select)
        on(select, "change", () => {
            self.place = select.value;
            filter();
        });
    if (search) {
        on(search, "input", () => {
            leavePlace();
            root.removeAttribute(FOUND);
            self.query = fold(search.value);
            filter();
        });
        // Enter: no item by that name — the place, found by name in any
        // language: "Belçika", "比利时", "Istanbul" or "İstanbul".
        on(search, "keydown", (event: KeyboardEvent) => {
            if (event.key !== "Enter" || event.isComposing) return;
            event.preventDefault();
            if (root.hasAttribute(UNFOUND)) void findPlace(search.value);
        });
        const form = search.form;
        if (form)
            on(form, "submit", (event: Event) => {
                event.preventDefault();
                if (root.hasAttribute(UNFOUND)) void findPlace(search.value);
            });
    }

    // The province under the pointer: its name in the tip.
    if (tip) {
        on(root, "pointermove", (event: PointerEvent) => {
            // A finger has no hover: the name is the mouse's.
            const p = event.pointerType === "touch" ? null : (event.target as Element).closest?.(`[${PROVINCES}] [${PROVINCE}]`);
            if (!p) return void (tip.hidden = true);
            tip.hidden = false;
            tip.toggleAttribute(HAS, p.hasAttribute(HAS));
            tip.textContent = p.getAttribute("aria-label") || p.getAttribute(PROVINCE) || "";
            tip.style.setProperty("--pg-locator-tip-x", `${event.clientX}px`);
            tip.style.setProperty("--pg-locator-tip-y", `${event.clientY}px`);
        });
        on(root, "pointerleave", () => (tip.hidden = true));
    }

    /* ---------- Full screen ---------- */
    const fullTarget = (): HTMLElement | null => box?.closest<HTMLElement>(`[${MAP_BOX}]`) ?? box;
    const fullscreen = (): void => {
        const target = fullTarget();
        if (!target) return;
        if (document.fullscreenElement) void document.exitFullscreen();
        else if (target.requestFullscreen) void target.requestFullscreen().catch(() => {});
    };
    on(document, "fullscreenchange", () => {
        const target = fullTarget();
        const isFull = !!target && document.fullscreenElement === target;
        root.querySelectorAll(`[${FULLSCREEN}]`).forEach((b) => b.setAttribute("aria-pressed", String(isFull)));
        self.map?.invalidateSize({ pan: false });
    });

    // Following the map, the map's style — set or changed at any time.
    const watch = new MutationObserver((records) => {
        if (records.some((r) => r.attributeName === STYLE)) gl?.getMaplibreMap?.()?.setStyle(root.getAttribute(STYLE) || DEFAULT_STYLE, { transformStyle });
        if (records.some((r) => r.attributeName === FOLLOW)) clearArea();
        paint();
    });
    watch.observe(root, { attributes: true, attributeFilter: [FOLLOW, STYLE, ADDRESS] });
    off.push(() => watch.disconnect());

    // The map's colours change with the page's: a class, a data attribute or
    // a style set on <html>, <body> or the section; the system's scheme.
    if (box) {
        const colours = new MutationObserver(() => repaint());
        for (const el of [document.documentElement, document.body, root]) colours.observe(el, { attributes: true });
        off.push(() => colours.disconnect());
        on(matchMedia("(prefers-color-scheme: dark)"), "change", () => repaint());
    }

    clearArea();
    root.querySelectorAll(`[${KIND_FILTER}]`).forEach((b) => b.setAttribute("aria-pressed", String((b.getAttribute(KIND_FILTER) ?? "") === self.kind)));
    /* ---------- A pin of your own ----------
       Where: a place searched, a map's link or a point pasted, or a press
       on the map. Then a draft — dragged to the very spot — and the site's
       form, its name, address, lat and lng filled. Saved: the event
       pg-locator:pin, with the form's fields; the site keeps it and
       draws the item, and it is on the map. */
    const pinSearch = root.querySelector<HTMLInputElement>(`input[${PIN_SEARCH}]`);
    const form = root.querySelector<HTMLFormElement>(`form[${PIN_FORM}]`);
    const results = root.querySelector<HTMLElement>(`[${PIN_RESULTS}]`);
    let draft: any = null;
    let pinned: [number, number] | null = null;
    let looking: AbortController | null = null;
    let spots: Spot[] = [];
    let went = false;
    const field = (name: string): HTMLInputElement | null => form?.querySelector(`[name="${name}"]`) ?? null;
    const fill = (name: string, value: string): void => {
        const el = field(name);
        if (el) el.value = value;
    };
    const geocoder = (): string => root.getAttribute(GEOCODER) ?? DEFAULT_GEOCODER;
    const showSpots = (list: Spot[]): void => {
        spots = list;
        results?.replaceChildren(
            ...list.map((spot) => {
                const b = document.createElement("button");
                b.type = "button";
                b.setAttribute(PIN_RESULT, "");
                const name = document.createElement("b");
                name.textContent = spot.name || spot.address.split(",")[0];
                const address = document.createElement("span");
                address.textContent = spot.address;
                b.append(name, address);
                return b;
            }),
        );
        if (results) results.hidden = !list.length;
    };
    const pressing = (on: boolean): void => {
        root.toggleAttribute(PINNING, on);
        root.querySelectorAll(`[${PIN_PRESS}]`).forEach((b) => b.setAttribute("aria-pressed", String(on)));
    };
    const place = (at: [number, number]): void => {
        fill("lat", at[0].toFixed(6));
        fill("lng", at[1].toFixed(6));
    };
    // The point's address, unless one was typed.
    let written = "";
    const findAddress = async (at: [number, number]): Promise<void> => {
        const el = field("address");
        if (geocoder() === "off" || !el || (el.value && el.value !== written)) return;
        looking?.abort();
        const mine = (looking = new AbortController());
        const address = await addressOf(geocoder(), at, lang(), mine.signal).catch(() => "");
        if (looking !== mine || stopped || (el.value && el.value !== written)) return;
        looking = null;
        if (address) fill("address", (written = address));
    };
    const setDraft = (spot: Spot, go: boolean): void => {
        if (!self.map) return;
        showSpots([]);
        self.map.closePopup();
        if (draft) draft.setLatLng(spot.at);
        else {
            draft = L.marker(spot.at, { icon: draftIcon(), draggable: true, autoPan: true, zIndexOffset: 2000, keyboard: false }).addTo(self.map);
            draft.on("dragend", () => {
                const { lat, lng } = draft.getLatLng().wrap();
                place([lat, lng]);
                void findAddress([lat, lng]);
            });
        }
        root.setAttribute(DRAFT, "");
        if (form) form.hidden = false;
        if (spot.name && !spot.street) fill("name", spot.name);
        if (spot.address) fill("address", (written = spot.address));
        place(spot.at);
        if (!spot.address) void findAddress(spot.at);
        if (go) {
            went = true;
            travel(spot.at, Math.max(16, self.map.getZoom()));
        }
        list?.scrollTo({ top: 0 });
        form?.scrollIntoView({ block: "nearest", behavior: animate() ? "smooth" : "auto" });
        const name = field("name");
        if (name && !name.value) name.focus({ preventScroll: true });
    };
    const draftIcon = (): any => {
        const icon = pinIcon(root, undefined, "draft");
        icon.options.className += " pg-locator-draft";
        return icon;
    };
    const dropDraft = (): void => {
        looking?.abort();
        looking = null;
        draft?.remove();
        draft = null;
        written = "";
        root.removeAttribute(DRAFT);
        root.removeAttribute(PIN_FOUND);
        pinSearch?.removeAttribute("aria-busy");
        showSpots([]);
        pressing(false);
        form?.reset();
        if (form) form.hidden = true;
        went = false;
    };
    // None after all: the map back where it shows them, if it was taken away.
    const giveUp = (): void => {
        const back = went;
        dropDraft();
        if (back) fitShown();
    };
    const lookFor = async (text: string): Promise<void> => {
        looking?.abort();
        looking = null;
        root.removeAttribute(PIN_FOUND);
        showSpots([]);
        if (!text.trim()) return;
        const read = readSpot(text);
        if (read === "short") return root.setAttribute(PIN_FOUND, "short-link");
        if (read) return setDraft(read, true);
        if (geocoder() === "off") return;
        const mine = (looking = new AbortController());
        pinSearch?.setAttribute("aria-busy", "true");
        const list = await findSpots(geocoder(), text.trim(), lang(), mine.signal).catch(() => [] as Spot[]);
        if (looking !== mine || stopped) return;
        looking = null;
        pinSearch?.removeAttribute("aria-busy");
        root.setAttribute(PIN_FOUND, list.length ? "true" : "none");
        // One: there. More: the visitor says which.
        if (list.length === 1 || (list.length && !results)) setDraft(list[0], true);
        else showSpots(list);
    };
    if (pinSearch) {
        on(pinSearch, "keydown", (event: KeyboardEvent) => {
            if (event.key !== "Enter" || event.isComposing) return;
            event.preventDefault();
            void lookFor(pinSearch.value);
        });
        on(pinSearch, "input", () => {
            root.removeAttribute(PIN_FOUND);
            if (!pinSearch.value) showSpots([]);
        });
    }
    self.map?.on("click", (event: any) => {
        if (!root.hasAttribute(PINNING)) return;
        const { lat, lng } = event.latlng.wrap();
        setDraft({ name: "", address: "", at: [lat, lng] }, false);
    });
    if (form)
        on(form, "submit", (event: Event) => {
            event.preventDefault();
            if (!draft) return;
            const { lat, lng } = draft.getLatLng().wrap();
            const at: [number, number] = [+lat.toFixed(6), +lng.toFixed(6)];
            pinned = at;
            root.dispatchEvent(new CustomEvent("pg-locator:pin", { bubbles: true, detail: { ...Object.fromEntries(new FormData(form)), lat: at[0], lng: at[1] } }));
            if (pinSearch) pinSearch.value = "";
            dropDraft();
        });
    on(root, "keydown", (event: KeyboardEvent) => {
        if (event.key === "Escape" && (draft || root.hasAttribute(PINNING))) giveUp();
    });

    // How it opens — a link's way, or all the items. Once it has items: a
    // list that comes later (an API, React) opens it when it comes.
    const start = (): void => {
        // A link opened: what it says — before the first fit.
        const params = addressMode() ? new URLSearchParams(location.search) : null;
        const asked = (name: string): string => params?.get(key(name))?.trim() ?? "";
        if (params) {
            const kind = asked("kind");
            if (kind && self.items.some((x) => x.kind === kind)) {
                self.kind = kind;
                root.querySelectorAll(`[${KIND_FILTER}]`).forEach((b) => b.setAttribute("aria-pressed", String((b.getAttribute(KIND_FILTER) ?? "") === kind)));
            }
            const place = asked("place");
            if (place && self.items.some((x) => x.place === place)) {
                self.place = place;
                if (select) select.value = [...select.options].some((o) => o.value === place) ? place : "";
            }
            const q = asked("q");
            if (q && search) {
                search.value = q;
                self.query = fold(q);
            }
        }
        filter(false);
        const view = asked("map").split(",").map(Number);
        const hasView = view.length === 3 && view.every(Number.isFinite);
        if (self.map) {
            const points = self.items.filter((s) => s.shown && s.at).map((s) => s.at!);
            if (hasView) self.map.setView([view[0], view[1]], view[2], { animate: false });
            else if (points.length) self.map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 13, animate: false });
            else self.map.setView([39, 35], 5);
            if (hasView) moved = true;
            paint();
        }
        const linked = asked("item") ? self.items.find((x) => x.id && x.id === asked("item")) : undefined;
        if (linked) {
            mark(linked);
            scrollListTo(linked);
            // Its popup open — on the view the link gave, or at it, no trip:
            // the page opens there.
            if (linked.marker && self.cluster) {
                if (hasView) self.cluster.zoomToShowLayer(linked.marker, () => linked.marker.openPopup());
                else open(linked);
            }
            root.scrollIntoView({ block: "start" });
        }
        restoring = false;
        // A word no item has, from the link: the place, found by name.
        if (asked("q") && root.hasAttribute(UNFOUND)) void findPlace(asked("q"));
        showReset();
    };
    if (self.items.length) start();
    else {
        self.map?.setView([39, 35], 5);
        filter(false);
    }

    // The items changed — drawn again, added, taken away: the pins too.
    // The map fits them, unless it has been taken somewhere.
    self.sync = () => {
        const before = new Map(self.items.map((s) => [s.el, s]));
        let changed = false;
        const now = readItems(root).map((s) => {
            const was = before.get(s.el);
            if (!was) return s;
            // Another place, another kind: the same item, its pin anew.
            const moves = String(was.at) !== String(s.at);
            const turns = was.kind !== s.kind;
            changed ||= moves || turns || was.place !== s.place || was.id !== s.id;
            if (moves) {
                if (was.marker) self.cluster?.removeLayer(was.marker);
                was.marker = null;
            } else if (turns) was.marker?.setIcon(pinIcon(root, undefined, s.kind));
            Object.assign(was, { id: s.id, at: s.at, place: s.place, kind: s.kind, text: s.text });
            if (moves) addMarker(was);
            return was;
        });
        const gone = self.items.filter((s) => !now.includes(s));
        const came = now.filter((s) => !before.has(s.el));
        if (!gone.length && !came.length && !changed) return paintProvinces();
        if (self.current && gone.includes(self.current)) {
            self.map?.closePopup();
            mark(null);
        }
        self.cluster?.removeLayers(gone.flatMap((s) => s.marker ?? []));
        came.forEach(addMarker);
        self.items = now;
        // The pin just saved, drawn by the site: shown, its popup open.
        const saved = pinned && came.find((s) => s.at && Math.abs(s.at[0] - pinned![0]) < 1e-4 && Math.abs(s.at[1] - pinned![1]) < 1e-4);
        if (saved) pinned = null;
        if (restoring) {
            if (!now.length) return filter(false);
            start();
        } else {
            if (you || found) rank(found?.at ?? you);
            filter(!(saved || changed || moved || self.current || found || you));
        }
        if (saved && saved.shown) {
            mark(saved);
            scrollListTo(saved);
            goTo(saved);
        }
    };

    self.stop = () => {
        // What is still on its way — a place searched, your location, the
        // map — comes to nothing.
        stopped = true;
        trip++;
        finding?.abort();
        dropDraft();
        off.forEach((fn) => fn());
        self.map?.remove();
        self.items.forEach((s) => {
            s.el.hidden = false;
            s.el.style.order = "";
            s.el.removeAttribute(CURRENT);
            s.el.removeAttribute(OUTSIDE);
        });
        root.removeAttribute(LOCATED);
    };
    return self;
}

const live = new Map<HTMLElement, Locator>();

/* Every item locator on the page, and those added later — React, a page
   part that arrives. Returns a function that takes them all down. */
export function initLocator(): () => void {
    if (typeof document === "undefined") return () => {};
    const look = (): void => {
        live.forEach((l, root) => {
            if (!root.isConnected) {
                l.stop();
                live.delete(root);
            }
        });
        document.querySelectorAll<HTMLElement>(`[${ROOT}]`).forEach((root) => {
            if (live.has(root)) return;
            // One that fails leaves the others working.
            try {
                live.set(root, setUp(root));
            } catch (error) {
                console.error("locator:", error);
            }
        });
    };
    const said = [LAT, LNG, PLACE, KIND, ID];
    const mo = new MutationObserver((records) => {
        if (records.some((r) => [...r.addedNodes, ...r.removedNodes].some((n) => n instanceof Element && (n.matches(`[${ROOT}]`) || !!n.querySelector(`[${ROOT}]`))))) look();
        // Items, or the province map, drawn into one that is there.
        const inside = `[${ITEM}], [${PROVINCES}]`;
        const changed = new Set<Locator>();
        for (const r of records) {
            const root = (r.target as Element).closest?.<HTMLElement>(`[${ROOT}]`);
            const l = root && live.get(root);
            if (l && r.type === "attributes") {
                if ((r.target as Element).hasAttribute(ITEM)) changed.add(l);
            } else if (l && !changed.has(l) && [...r.addedNodes, ...r.removedNodes].some((n) => n instanceof Element && (n.matches(inside) || !!n.querySelector(inside)))) changed.add(l);
        }
        changed.forEach((l) => l.sync());
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: said });
    look();
    return () => {
        mo.disconnect();
        live.forEach((l) => l.stop());
        live.clear();
    };
}
