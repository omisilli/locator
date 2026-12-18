# locator

A list and a map as one, for anything with a place: a brand's stores and
service centres, a firm's dealers, an office's customers, a team's visits.

Every item is marked from the start, close ones gathered in a numbered
circle. A place, a kind or a word narrows the list and the map together; a
country or a city typed in any language finds the place and puts the
nearest first; **Near me** does the same from where you are. If asked, the
list follows the map — as it moves, or with a "Search this area" button.
A link opens it as it was. A country drawn as an SVG can stand in for the
map, and the map itself takes your colours. And **pins of your own**: put
on the map by the person using it, tagged, listed, filtered.

In this page each thing listed is an **item**; the examples are stores,
and an office's customers.

```sh
npm install @plusguard/locator leaflet leaflet.markercluster maplibre-gl @maplibre/maplibre-gl-leaflet
```

```ts
import { initLocator } from "@plusguard/locator";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "@plusguard/locator/index.css";

initLocator(); // every locator on the page, those rendered later too
```

In React and Next, [brought in the browser](#react-next).

## The map: Leaflet + OpenFreeMap

We use these two together — no Google Maps, no key, no bill:

| | What it does | Version | Licence |
| --- | --- | --- | --- |
| [Leaflet](https://leafletjs.com) | The map: pins, popups, zoom | 1.9.4 | BSD-2-Clause |
| [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster) | Close pins in one numbered circle | 2.0.0 | MIT |
| [OpenFreeMap](https://openfreemap.org) | The map's tiles, from OpenStreetMap | — | free, no key, no limit |
| [MapLibre GL](https://maplibre.org) + [MapLibre GL Leaflet](https://github.com/maplibre/maplibre-gl-leaflet) | Draws OpenFreeMap's tiles in Leaflet — they are vector tiles | 6.22.0 / 0.1.4 | BSD-3-Clause / ISC |
| [Nominatim](https://nominatim.org) | Finds a place typed by name, in any language | — | OpenStreetMap's, its own rules (below) |

They are the site's to load — the package imports them by name (peer
dependencies), it doesn't bundle them. Why not Google's embed (an
`<iframe>`): it shows one place at a time — every item can't be marked,
gathered or filtered, and a pin can't talk to the list.

**Attribution stays:** the map's corner says "Leaflet | OpenFreeMap ©
OpenMapTiles Data from OpenStreetMap" — written by the map itself, and the
data's licence asks for it. Don't hide `.leaflet-control-attribution`.

### Without a build step

MapLibre GL 6 comes only as ES modules, and the plugins import Leaflet by
name: an import map says where each name is.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@6.22.0/dist/maplibre-gl.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/locator@1.0.0/index.css" />
<script type="importmap">
    {
        "imports": {
            "leaflet": "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet-src.esm.js",
            "leaflet.markercluster": "https://cdn.jsdelivr.net/npm/leaflet.markercluster@2.0.0/dist/leaflet.markercluster.js",
            "maplibre-gl": "https://cdn.jsdelivr.net/npm/maplibre-gl@6.22.0/dist/maplibre-gl.mjs",
            "@maplibre/maplibre-gl-leaflet": "https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.4/dist/leaflet-maplibre-gl.mjs",
            "@plusguard/locator": "https://cdn.jsdelivr.net/npm/@plusguard/locator@1.0.0/dist/index.js"
        }
    }
</script>
<script type="module">
    import { initLocator } from "@plusguard/locator";
    initLocator();
</script>
```

## The markup

The items are in the HTML — the site's server writes them, search engines
read them. Each with its place, its kind and where it is:

```html
<section data-pg-locator>
    <select data-pg-locator-place>
        <option value="">All places</option>
        <option value="İstanbul">İstanbul</option>
        …
    </select>
    <input type="search" data-pg-locator-search enterkeyhint="search" />

    <button type="button" data-pg-locator-kind-filter="">All</button>
    <button type="button" data-pg-locator-kind-filter="store">Stores</button>
    <button type="button" data-pg-locator-kind-filter="service">Service centres</button>

    <p><b data-pg-locator-count>26</b> points of sale</p>
    <button type="button" data-pg-locator-near>Near me</button>
    <p>Nearest to <b data-pg-locator-found-name></b> first.</p>
    <ul data-pg-locator-list>
        <li data-pg-locator-item data-pg-locator-id="saltanat-flagship" tabindex="0"
            data-pg-locator-lat="41.1106" data-pg-locator-lng="29.0203"
            data-pg-locator-place="İstanbul" data-pg-locator-kind="store">
            <h3>Saltanat Flagship Store</h3>
            <span data-pg-locator-distance></span> away
            …the address, the phone, its Google Maps link
            <template data-pg-locator-popup>
                <b>Saltanat Flagship Store</b> <span>Maslak…</span> <a href="…">Get directions</a>
            </template>
        </li>
        …
    </ul>
    <div data-pg-locator-empty hidden>No store here.</div>

    <div data-pg-locator-map-box>
        <div data-pg-locator-map></div>
        <button type="button" data-pg-locator-search-area hidden>Search this area</button>
        <button type="button" data-pg-locator-fullscreen aria-pressed="false">⤢</button>
        <button type="button" data-pg-locator-zoom-in>+</button>
        <button type="button" data-pg-locator-zoom-out>−</button>
    </div>

    <template data-pg-locator-pin><span class="pin">…an icon…</span></template>
</section>
```

Everything but the items is optional: no map, a list that filters; no
select, no kind buttons — none of those filters. The look is the site's;
the package writes attributes and the pins.

## Search: any language, never a dead end

**A customer who types and sees nothing goes away.** So the search is two
steps:

1. **As you type, the items themselves** — name, address, place, any text
   in the item's markup. Letters are folded: `Istanbul`, `istanbul`,
   `İSTANBUL`, `İstanbul` are one; `Sarıyer` is `sariyer`; accents go
   (`Köln` is `koln`).
2. **No item has the word — Enter finds the place.** (A phone's keyboard
   shows it as its search key — `enterkeyhint="search"`. A site that wants
   a button too gives it `data-pg-locator-find`.) A country, a city, a
   district, in **any language**: on a Turkish site `Belçika`, on a Chinese
   one `比利时`, anywhere `Belgium`, `Bruxelles`, `Almanya`, `Cologne`. The
   map goes to the place and the nearest item; **every item comes back,
   nearest to the place first**, each with its distance — so there is
   always an answer. The place's name is written in the page's language
   (`<html lang>`): "Belçika" on a Turkish page, "Belgium" on an English
   one.

Meanwhile:

| On the section | When |
| --- | --- |
| `data-pg-locator-unfound` | A word no item has — show "Press Enter to find the place" |
| `data-pg-locator-found="true"` | A place found — its name in `data-pg-locator-found-name` |
| `data-pg-locator-found="none"` | Not found as a place either |
| `aria-busy="true"` on the input | Looking for it |

Typing again leaves the place; the list is back as it was (or nearest to
you, after Near me).

**The place finder is Nominatim, OpenStreetMap's** — the one that knows a
place by every name it has. Its public server's rules: at most one search a
second for the whole site, **never as you type** (that's why it is a
press: the Search button or Enter),
the site identifiable (a browser sends its Referer), and the service
switchable without a new release. The package keeps to them: one search a
press, each answer remembered for the page's life. A site with many
visitors points `data-pg-locator-geocoder` at its own proxy (which
caches) or another Nominatim-compatible service (its `?q=…&format=jsonv2`
search); `"off"` turns it off.

## Links: open it as it was

**A link sent to someone opens on what it says** — an item, a place, a
kind, a search, the map's view. A setting — `data-pg-locator-address`
on the section:

| Value | |
| --- | --- |
| *(absent — the default)* | The address is left alone |
| `read` | A link is opened as it says |
| `write` | That too — and as it changes, the address says so: the item chosen, the filters, the map's centre and zoom. Copy it, send it: it opens the same |

What a link can say:

| In the address | Opens |
| --- | --- |
| `?item=saltanat-atasehir` | That item — its `data-pg-locator-id` — chosen, its popup open, scrolled to in the list, the page at the section |
| `?place=İzmir` | The place filter |
| `?kind=service` | The kind |
| `?q=Belçika` | The search — a word no item has is found as a place, as Enter would |
| `?map=41.02,29.03,11` | The map's centre and zoom (lat, lng, zoom) |

They go together: `?kind=service&place=İzmir`, `?item=…&map=…`. `write`
replaces the address as it changes (no new step in the history: Back
leaves the page, as before). Only its own keys are touched — the page's
other parameters stay. Two locators on one page:
`data-pg-locator-address-prefix="tr-"` gives one its own keys —
`?tr-place=Konya`.

Give every item a `data-pg-locator-id` — short, lasting, in the
address's letters (`saltanat-atasehir`): it is what a link names. An item
without one can't be linked to.

**Directions:** the example's "Get directions" is each store's own Google
Maps link (`https://maps.app.goo.gl/…`, from the store's page in Google
Maps → Share) — its page: directions, hours, reviews, the name the
customer knows. Without one, a directions link to the item's point works
too: `https://www.google.com/maps/dir/?api=1&destination=<lat>,<lng>`.

## Near me

The browser asks where you are: every item's distance is written in its
`data-pg-locator-distance` (`11 km`, `850 m` — in the page's
language), the list goes nearest first, you are a blue dot on the map, and
the map shows you and the nearest item, its popup open.

`data-pg-locator-located` on the section: `"true"`, or why not —
`"denied"`, `"unavailable"`, `"timeout"` — for the site to say so.
`aria-busy` on the button while it waits. Only on a secure page (HTTPS, or
localhost) — the browser's rule.

The list's order is CSS's (`order` on each item): it lays its items in a
column of its own — flex or grid. The markup is never moved (React's
stays React's).

## The list and the map

- **An item pressed** (or Enter on it): the map goes to it, its popup
  opens; the item has `data-pg-locator-current`.
- **A pin pressed:** its item is the current one, scrolled to in the
  list's own scroll — the page stays where it is.
- **Filters** — the place, the kind (pressed again: all), the search: the
  list and the pins keep what is left, the map fits them.
  `data-pg-locator-count` is how many, `data-pg-locator-empty`
  shows when none.

### How the map goes there

A setting — `data-pg-locator-move` on the section — for every trip
the map makes by itself: to an item pressed in the list, a place searched,
the nearest after Near me, what a filter leaves, back after a reset.

| Value | The map |
| --- | --- |
| *(absent — the default)* | Glides: out, across, in again — half a second to two and a half, by how far it is. An item's popup opens once it is there |
| `jump` | At once |

Another item pressed on the way: the map turns to it from where it is.
Dragged or zoomed on the way: it is the visitor's, the popup doesn't open.
Read at each trip, so it can be changed at any time. A link opens the page
at its view, without a trip; with reduced motion asked for, the map always
jumps.

### Should the list follow the map?

A setting — `data-pg-locator-follow-map` on the section:

| Value | The list |
| --- | --- |
| *(absent — the default)* | Stays as it is; the map moves on its own |
| `live` (or empty) | Only the items in the map's view, as it moves and zooms |
| `button` | Once the map is moved by hand, `data-pg-locator-search-area` (hidden till then) shows — "Search this area"; pressed, the list is what is in that view, till a filter changes |

Set, changed or taken away at any time.

## The provinces

A country by province, as an SVG — each province an element with the name
the items use:

```html
<section data-pg-locator>
    <svg data-pg-locator-provinces viewBox="…">
        <g data-pg-locator-province="Ankara" aria-label="Ankara">…</g>
        <g data-pg-locator-province="İstanbul" aria-label="İstanbul (Avrupa)">…</g>
        <g data-pg-locator-province="İstanbul" aria-label="İstanbul (Asya)">…</g>
        …
    </svg>
    <span data-pg-locator-tip hidden></span>
    <select data-pg-locator-place>…</select>
    <ul data-pg-locator-list>…the stores, no map needed…</ul>
</section>
```

A province with an item has `data-pg-locator-has` (the colour, a
button for the keyboard); pressed, the place filter is it — pressed again,
or a press out of the provinces (the sea, a province with no item), all
places. The chosen one has `data-pg-locator-current` — its own
colour, `--pg-locator-chosen`, kept under the mouse. No box round a
pressed province; the keyboard's is a line round it. Two shapes with one
name (İstanbul's two sides) are one province. The tip follows the mouse
with the province's `aria-label` (with `data-pg-locator-has` when it
has an item) — not a finger: a phone has no hover.

A `data-pg-locator-reset` button takes it all back to how the page
opened: every filter off (the place, the kind, the words, the place found,
the area searched), Near me undone (no distances, the list's own order, no
dot), no item chosen, the map fitting every item. It shows after any
change — a filter, Near me, an item chosen, the map moved by hand — and
hides again once reset. The example's Türkiye is
[svg-turkiye-haritasi](https://github.com/dnomak/svg-turkiye-haritasi)
(MIT, © Doğukan Güven Nomak).

## Pins of your own

Not only a company's stores: an office's customers, the places to visit,
who to meet — put on the map by the person using it, tagged, listed,
filtered. The same list and map as above; what is new is putting a pin.
**The package puts and shows it; keeping it is the site's** — its server.

```html
<section data-pg-locator>
    <input type="search" data-pg-locator-pin-search enterkeyhint="search" />
    <button type="button" data-pg-locator-pin-press aria-pressed="false">Press on the map</button>
    <div data-pg-locator-pin-results hidden></div>

    <button type="button" data-pg-locator-kind-filter="">All <span data-pg-locator-kind-count=""></span></button>
    <button type="button" data-pg-locator-kind-filter="visit">To visit <span data-pg-locator-kind-count="visit"></span></button>
    …

    <form data-pg-locator-pin-form hidden>
        <input name="name" required />
        <label><input type="radio" name="tag" value="visit" checked /> To visit</label>
        <label><input type="radio" name="tag" value="customer" /> Our customer</label>
        <input name="address" />
        <input name="note" />
        <button type="submit">Save</button>
        <button type="button" data-pg-locator-pin-cancel>Cancel</button>
    </form>

    <ul data-pg-locator-list>…one store each, its data-pg-locator-kind the tag…</ul>
    <div data-pg-locator-map></div>

    <template data-pg-locator-pin>…the clusters'…</template>
    <template data-pg-locator-pin="visit">…this tag's…</template>
    <template data-pg-locator-pin="draft">…the one not yet saved…</template>
</section>
```

1. **Where.** Three ways:
   - **searched** — a name, an address; Enter. One found: there. More: the
     choices, as buttons, in `data-pg-locator-pin-results`;
   - **pasted** into the same box — a Google Maps or OpenStreetMap link
     (from the address bar), or `38.70, 35.35`. Google's link gives the
     name too;
   - **pressed** — the button, then the spot on the map.
2. **A draft** stands there, to be dragged to the very spot, and the form
   shows: `name`, `address`, `lat`, `lng` filled where it has fields of
   those names. The address is found from the point, and again after a
   drag, unless one was typed. A street searched fills the address, not the
   name. Cancel, or Esc: none, the map back.
3. **Saved** — the form submitted: the event `pg-locator:pin` on the
   section, its `detail` the form's fields with `lat` and `lng` as numbers.
   The site keeps it and draws the item in the list: it is on the map, its
   popup open.

```js
section.addEventListener("pg-locator:pin", async (e) => {
    const pin = await api.post("/pins", e.detail); // { name, tag, address, note, lat, lng }
    list.prepend(drawItem(pin)); // a data-pg-locator-item
});
```

A tag changed later is the item's `data-pg-locator-kind` changed,
a pin taken away is its item removed: the map and the counts follow.

**The free search doesn't know every company.** OpenStreetMap has the
streets, the towns and many known places; a small firm is often not on it.
That is what the other two ways are for — say so when
`data-pg-locator-pin-found="none"`. For company names throughout,
point `data-pg-locator-geocoder` at your own address that asks a
paid service (Google Places, say) and answers as Nominatim does. A short
link (`maps.app.goo.gl/…`) says nothing of where it goes, and a page can't
open it to see: `pin-found="short-link"` — open it, copy the address bar's.

| On the section | When |
| --- | --- |
| `data-pg-locator-pinning` | Waiting for a press on the map |
| `data-pg-locator-draft` | A draft is there |
| `data-pg-locator-pin-found` | `true`, `none`, `short-link` |

## Colours

**Every colour is a variable — change them and everything changes.** The
package's own are below (`--pg-locator-…`: the pins, the clusters,
you, the provinces, and the map itself); the rest is the site's look, and the example keeps it
in variables too — the list at the top of `examples/static/example.css`:

| Variable | Colours |
| --- | --- |
| `--bg`, `--surface`, `--fg`, `--muted` | The page, the boxes, the text |
| `--line`, `--line-hover` | The borders |
| `--brand` | Headings, the kind chosen, the counts |
| `--accent`, `--accent-dark` | The kicker, Near me, Reset, the settings |
| `--current` | The item chosen in the list |
| `--ink-brand`, `--ink-accent` | On the white popup and the tip |
| `--pin`, `--pin-ink` | The pins, when not the package's colour |

### The map itself

The map is not a picture: its tiles are drawn in the browser, so its land,
its water, its streets and its words each take the site's colour — purple
land and yellow streets, if that is the brand. Set on the section or above:

| Variable | Colours |
| --- | --- |
| `--pg-locator-map-land` | The land |
| `--pg-locator-map-green` | Parks and woods |
| `--pg-locator-map-water` | Seas, lakes, rivers |
| `--pg-locator-map-building` | Buildings |
| `--pg-locator-map-road` | The streets |
| `--pg-locator-map-road-edge` | Their edges, the railways |
| `--pg-locator-map-border` | Borders |
| `--pg-locator-map-text` | The words |
| `--pg-locator-map-text-halo` | The edge round the words |

```css
:root {
    --pg-locator-map-land: #6a35b5;
    --pg-locator-map-road: #ffd400;
}
```

A part without one keeps the style's colour (`data-pg-locator-style`)
— set two, or all nine. On a dark or a strong land set the words and their
halo too, or they can't be read. Any CSS colour: `var()`, `color-mix()`.
They follow the page at once — a class, a data attribute or a style changed
on `<html>`, `<body>` or the section, the system's light or dark.

### The example's palettes

Three, each light and dark, switched over the map (`?palette=garnet`,
`?palette=purple`): Saltanat's — teal and gold, the default, the map as its
style has it; garnet & blue — garnet land, blue sea, gold streets; purple &
yellow — purple land, yellow streets, yellow pins. A palette is only these
variables: `:root[data-palette="purple"] { … }`. A site sets its own the
same way — its brand's colours, nothing else to touch.

## CSS

| Variable | Default | What |
| --- | --- | --- |
| `--pg-locator-colour` | `#1f4e4a` | The pins, the clusters, the provinces with an item |
| `--pg-locator-ink` | `#fff` | On it |
| `--pg-locator-you` | `#2f7cf6` | You on the map |
| `--pg-locator-land` | `#dfe3e2` | The provinces without an item |
| `--pg-locator-chosen` | the colour, darker | The province chosen |
| `--pg-locator-tip-x`, `-y` | — | Written: where the tip is |

The map's height is the site's — its box's. The pin: the section's
`<template data-pg-locator-pin>`, a dot if there is none; a cluster
is the pin with its count in a `<b>` (classes `pg-locator-pin`,
`pg-locator-cluster`). You: `.pg-locator-you`. The popup's
content: `.pg-locator-popup`.

`data-pg-locator-style` — the map's style: OpenFreeMap's `liberty` by
default; `positron`, `bright`, `dark`, `fiord`
(`https://tiles.openfreemap.org/styles/<name>`) or any MapLibre style.
Changed at any time — a dark page, a dark map.

## Attributes

| Attribute | On | |
| --- | --- | --- |
| `data-pg-locator` | the section | |
| `data-pg-locator-list` | the list | Its own scroll, a column (flex or grid) |
| `data-pg-locator-item` | each item | |
| `data-pg-locator-id` | an item | Its name in a link — `?item=…` |
| `data-pg-locator-address` | the section | `read`, `write` — see Links |
| `data-pg-locator-address-prefix` | the section | Its own keys in the address |
| `data-pg-locator-lat`, `-lng` | an item | Where it is |
| `data-pg-locator-place` | an item; the `<select>` | Its place — the select's values |
| `data-pg-locator-kind` | an item | Its kind — `store`, `service`, any |
| `data-pg-locator-kind-filter` | buttons | That kind; `""` all of them; a kind pressed again, all — `aria-pressed` written |
| `data-pg-locator-search` | the `<input>` | The items' text; Enter, the place |
| `data-pg-locator-geocoder` | the section | The place finder's address (Nominatim's by default); `off` |
| `data-pg-locator-find` | a button | The search's: as Enter — the place, when no item has the word |
| `data-pg-locator-near` | a button | Near me |
| `data-pg-locator-reset` | a button | Back to the page as it opened — shown after any change |
| `data-pg-locator-distance` | in an item | Written: how far |
| `data-pg-locator-popup` | in an item: a `<template>`, or any element with `hidden` | The popup's content (its first heading, if none) |
| `data-pg-locator-count` | anywhere in it | Written: how many are listed |
| `data-pg-locator-empty` | anywhere in it | Shown when none is |
| `data-pg-locator-map` | the map's box | |
| `data-pg-locator-map-box` | around the map and its buttons | Full screen is this |
| `data-pg-locator-pin` | a `<template>`, or any element with `hidden` | The pin and the cluster; with a value, that kind's pin; `draft`, the one being put |
| `data-pg-locator-kind-count` | an element | Written: how many of that kind; `""` all |
| `data-pg-locator-pin-search`, `-pin-press`, `-pin-results`, `-pin-form`, `-pin-cancel` | an input, a button, an element, a form, a button | A pin of your own — see above |
| `data-pg-locator-zoom-in`, `-zoom-out`, `-fullscreen` | buttons | The map's |
| `data-pg-locator-follow-map` | the section | `live`, `button` — see above |
| `data-pg-locator-move` | the section | `jump`: the map goes at once; without it, it glides |
| `data-pg-locator-search-area` | a button | Search this area |
| `data-pg-locator-style` | the section | The map's style |
| `data-pg-locator-provinces`, `-province` | the SVG, each province | |
| `data-pg-locator-tip` | an element | The province under the pointer |
| `data-pg-locator-current` | an item, a province | Written: the chosen one |
| `data-pg-locator-has` | a province | Written: it has an item |
| `data-pg-locator-outside` | an item | Written: out of the map's view, following it |
| `data-pg-locator-located`, `-unfound`, `-found`, `-found-name` | the section | Written — see above |

Reduced motion: the map jumps, it doesn't glide. Lenis: the map has
`data-lenis-prevent`, the wheel is the map's.

## React (Next)

```tsx
"use client";

import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "@plusguard/locator/index.css";

export function LocatorInit() {
    useEffect(() => {
        let stop: (() => void) | undefined;
        let gone = false;
        import("@plusguard/locator").then(({ initLocator }) => {
            if (!gone) stop = initLocator();
        });
        return () => {
            gone = true;
            stop?.();
        };
    }, []);
    return null;
}
```

Mount it once, high in the tree. **`import()` inside the effect, not an
import at the top:** Leaflet needs a `window` and stops a server that loads
it ("window is not defined"). It is better for the page too — the items
are in the HTML from the server, for search engines and the first paint,
and the map's code comes after.

- **The items are React's**, drawn from an API's answer; the package only
  marks them. A list that comes later, or changes — items added, taken
  away — the pins, the counts and the provinces follow, and a link
  (`?item=…`) opens once its item is there.
- **The settings are props:** `data-pg-locator-follow-map={follow ||
  undefined}`, `-move`, `-address`, `-style`. Changed, they work at once.
- **The search and the select stay the browser's own** (no `value` from
  state): the package reads them, and writes them when a link or a reset
  says so.
- **The popup and the pin** are an element with `hidden`, not a
  `<template>`: React puts a template's children beside its content, where
  a browser doesn't look for them.

  ```tsx
  <div data-pg-locator-popup hidden>
      <b>{store.name}</b> …
  </div>
  ```

- **The province map** is an SVG in a file: read on the server
  (`readFile`) and passed down, it is in the HTML.

[`examples/react/Example.tsx`](examples/react/Example.tsx): the same page
as the static example — `LocatorInit`, `StoreFinder`,
`ProvinceFinder`, `PinBoard` (`pins`, `onSave`, `onTag`, `onRemove`), and
the page's switches.

## Example

`examples/static/index.html` — written by `page.mjs` from
`examples/stores.json` (`node page.mjs` after a change there). Above, the
finder; under it, Türkiye's provinces; last, an office's customers — its
pins (`examples/pins.json` to begin with) kept in this browser.

The switches: the colour scheme; over the map, the list as it moves
(`?follow=live`, `?follow=button`), how it goes (`?move=jump`), the colours
(`?palette=garnet`, `?palette=purple`) and the address (`?address=write`).
Under the title, links that open it as they say. The items and the
companies are made up; the items' "Get directions" are all one Google Maps
page.

## Licence

MIT
