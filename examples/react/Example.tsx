"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "@plusguard/locator/index.css";
import "../static/example.css";
import data from "../stores.json";
import pinData from "../pins.json";

/*
 * Mount once, high in the tree. The map's libraries need a window — Leaflet
 * can't be loaded on a server — so the package is brought in the browser,
 * after the page: its list is there from the first paint, for search
 * engines too, and the map's code never holds the page up.
 */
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

/* ---------- The stores: what a site's API sends ---------- */

export type Store = {
    name: string;
    kind: string;
    place: string;
    abroad: boolean;
    lat: number;
    lng: number;
    address: string;
    phone: string;
    tel: string;
    /** Its own Google Maps page: directions, hours, reviews. */
    maps?: string;
};

const STORES: Store[] = data;
const KIND: Record<string, string> = { store: "Store", service: "Service centre" };

// A store's name in a link: ?item=saltanat-atasehir.
const slug = (s: Store) =>
    s.name
        .toLocaleLowerCase("tr")
        .replace(/ı/g, "i")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
// Without a Google Maps page, directions to its point.
const directions = (s: Store) => s.maps || `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
const placesOf = (stores: Store[]) => [...new Set(stores.map((s) => s.place))].sort((a, b) => a.localeCompare(b, "tr"));

/* ---------- Icons ---------- */

const Icon = ({ children }: { children: ReactNode }) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        {children}
    </svg>
);
const PhoneIcon = () => (
    <Icon>
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </Icon>
);
const PinIcon = () => (
    <Icon>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
    </Icon>
);
const AwayIcon = () => (
    <Icon>
        <path d="m3 11 19-9-9 19-2-8-8-2Z" />
    </Icon>
);
const GoIcon = () => (
    <Icon>
        <path d="M7 17 17 7M8 7h9v9" />
    </Icon>
);
const LocateIcon = () => (
    <Icon>
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        <circle cx="12" cy="12" r="7.5" />
    </Icon>
);
const SearchIcon = () => (
    <Icon>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
    </Icon>
);

/* ---------- Pieces both sections use ---------- */

function Directions({ store, className }: { store: Store; className?: string }) {
    return (
        <a className={className} href={directions(store)} target="_blank" rel="noopener">
            Get directions
            <GoIcon />
        </a>
    );
}

function Title({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
    return (
        <div className="finder-title">
            <p className="kicker">Points of sale</p>
            <h2 id={id}>{heading}</h2>
            <span className="rule" aria-hidden="true" />
            <p>{children}</p>
        </div>
    );
}

/* The search and the select are the browser's own (uncontrolled): the
   package reads them, and writes them when a link or a reset says so. */
function Search() {
    return (
        <label className="bar-search">
            <SearchIcon />
            <span className="visually-hidden">Search</span>
            <input
                type="search"
                data-pg-locator-search
                placeholder="A country, a city or a store's name"
                autoComplete="off"
                enterKeyHint="search"
            />
        </label>
    );
}

const Options = ({ stores }: { stores: Store[] }) => placesOf(stores).map((place) => <option key={place}>{place}</option>);

function Reset() {
    return (
        <button type="button" className="reset" data-pg-locator-reset hidden>
            Reset filters<span aria-hidden="true">×</span>
        </button>
    );
}

function MapButtons() {
    return (
        <>
            <button
                type="button"
                className="map-button map-full"
                data-pg-locator-fullscreen
                aria-pressed="false"
                aria-label="Full screen"
            >
                <Icon>
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </Icon>
            </button>
            <div className="map-zoom">
                <button type="button" className="map-button" data-pg-locator-zoom-in aria-label="Zoom in">
                    <Icon>
                        <path d="M12 5v14M5 12h14" />
                    </Icon>
                </button>
                <button type="button" className="map-button" data-pg-locator-zoom-out aria-label="Zoom out">
                    <Icon>
                        <path d="M5 12h14" />
                    </Icon>
                </button>
            </div>
        </>
    );
}

/* ---------- The finder: the list and the map as one ---------- */

/** The list, as the map moves: as it is, live, or with "Search this area". */
export type Follow = "" | "live" | "button";
/** How the map goes to a store or a place: it glides, or jumps. */
export type Move = "" | "jump";
/** The address: links opened, or followed as well. */
export type Address = "read" | "write";

function FinderStore({ store }: { store: Store }) {
    return (
        <li
            className="store"
            tabIndex={0}
            data-pg-locator-item
            data-pg-locator-id={slug(store)}
            data-pg-locator-lat={store.lat}
            data-pg-locator-lng={store.lng}
            data-pg-locator-place={store.place}
            data-pg-locator-kind={store.kind}
        >
            <div className="store-head">
                <h3>{store.name}</h3>
                <span className="store-kind">{KIND[store.kind]}</span>
            </div>
            <p className="store-place">{store.place}</p>
            <ul className="store-info">
                <li className="store-away">
                    <AwayIcon />
                    <span>
                        <span data-pg-locator-distance /> away
                    </span>
                </li>
                <li>
                    <PhoneIcon />
                    <a href={`tel:${store.tel}`}>{store.phone}</a>
                </li>
                <li>
                    <PinIcon />
                    <span>{store.address}</span>
                </li>
            </ul>
            <Directions store={store} className="store-go" />
            {/* Its popup on the map, copied from here: hidden, not a
                <template> — React puts a template's children beside its
                content, where a browser doesn't look for them. */}
            <div data-pg-locator-popup hidden>
                <b>{store.name}</b>
                <span>{store.address}</span>
                <Directions store={store} />
            </div>
        </li>
    );
}

export function StoreFinder({
    stores,
    follow = "",
    move = "",
    address = "read",
    mapStyle,
    children,
}: {
    stores: Store[];
    follow?: Follow;
    move?: Move;
    address?: Address;
    /** OpenFreeMap's positron, dark, liberty… or any MapLibre style. */
    mapStyle?: string;
    /** Between the search and the kinds: the example's settings. */
    children?: ReactNode;
}) {
    return (
        <section
            className="finder"
            id="finder"
            aria-labelledby="finder-title"
            data-pg-locator
            data-pg-locator-follow-map={follow || undefined}
            data-pg-locator-move={move || undefined}
            data-pg-locator-address={address}
            data-pg-locator-style={mapStyle}
        >
            <Title id="finder-title" heading="Find your nearest store">
                Search our stores and service centres by place or name, or let the browser say where you are to see the nearest first.
            </Title>

            <div className="bar">
                <label className="bar-place">
                    <span className="visually-hidden">Place</span>
                    <select data-pg-locator-place>
                        <option value="">All places</option>
                        <optgroup label="Türkiye">
                            <Options stores={stores.filter((s) => !s.abroad)} />
                        </optgroup>
                        <optgroup label="Abroad">
                            <Options stores={stores.filter((s) => s.abroad)} />
                        </optgroup>
                    </select>
                </label>
                <Search />
            </div>
            {children}
            {/* "" is all of them; a kind pressed again is all too. */}
            <div className="kinds" role="group" aria-label="Kind">
                <button type="button" data-pg-locator-kind-filter="">
                    All
                </button>
                <button type="button" data-pg-locator-kind-filter="store">
                    Stores
                </button>
                <button type="button" data-pg-locator-kind-filter="service">
                    Service centres
                </button>
            </div>
            {/* Near me, when the browser couldn't say. */}
            <p className="located-no" role="status">
                Your location couldn&apos;t be read — the browser was refused, or couldn&apos;t tell. The list is as it was.
            </p>

            <div className="split">
                <div className="list-box">
                    <div className="list-head">
                        <p aria-live="polite">
                            <b data-pg-locator-count>{stores.length}</b> points of sale
                        </p>
                        <div className="list-tools">
                            <Reset />
                            <button type="button" className="near" data-pg-locator-near>
                                <LocateIcon />
                                <span>Near me</span>
                            </button>
                        </div>
                    </div>
                    {/* A place found by name: the nearest to it first. */}
                    <p className="found-note">
                        Nearest to <b data-pg-locator-found-name /> first.
                    </p>
                    <ul className="list" data-pg-locator-list data-lenis-prevent>
                        {stores.map((store) => (
                            <FinderStore key={slug(store)} store={store} />
                        ))}
                    </ul>
                    <div className="empty" data-pg-locator-empty hidden>
                        <p className="empty-word">
                            No store by that name. <b>Press Enter</b> to find it as a place — a country or a city, in any language: Belgium,
                            Belçika, 比利时.
                        </p>
                        <p className="empty-none">Not found as a place either. Try another spelling.</p>
                        <p className="empty-filter">No point of sale here. Try another place or kind.</p>
                    </div>
                </div>
                <div className="map-box" data-pg-locator-map-box>
                    <div className="map" data-pg-locator-map />
                    {/* Following the map with a button: shown once the map is moved by hand. */}
                    <button type="button" className="map-area" data-pg-locator-search-area hidden>
                        Search this area
                    </button>
                    <MapButtons />
                </div>
            </div>
            {/* The pin and the cluster: this, the cluster with its count. */}
            <div data-pg-locator-pin hidden>
                <span className="pin">
                    <Icon>
                        <path d="M3 9.5 12 3l9 6.5M5 8v12h14V8M9.5 20v-6h5v6" />
                    </Icon>
                </span>
            </div>
        </section>
    );
}

/* ---------- The provinces: the country as an SVG ---------- */

/** `svg`: the map's markup — each province a <g data-pg-locator-province="Ankara">. */
export function ProvinceFinder({ stores, svg }: { stores: Store[]; svg: string }) {
    return (
        <section
            className="provinces"
            id="provinces"
            aria-labelledby="provinces-title"
            data-pg-locator
            data-pg-locator-address="read"
            // Two on one page: this one's links say ?tr-place=…
            data-pg-locator-address-prefix="tr-"
        >
            <Title id="provinces-title" heading="Where to find us">
                Across Türkiye, in our stores and service centres. Press a province on the map for its points of sale — again, or out of the
                provinces, for all of them.
            </Title>
            <div className="country">
                <div dangerouslySetInnerHTML={{ __html: svg }} />
                <span className="tip" data-pg-locator-tip hidden />
            </div>
            <div className="bar bar-compact">
                <Search />
                <label className="bar-place">
                    <span className="visually-hidden">Province</span>
                    <select data-pg-locator-place>
                        <option value="">All provinces</option>
                        <Options stores={stores} />
                    </select>
                </label>
            </div>
            <div className="list-head">
                <p aria-live="polite">
                    <b data-pg-locator-count>{stores.length}</b> points of sale in Türkiye
                </p>
                <Reset />
            </div>
            <ul className="cards">
                {stores.map((store) => (
                    <li
                        key={slug(store)}
                        className="card"
                        data-pg-locator-item
                        data-pg-locator-id={slug(store)}
                        data-pg-locator-place={store.place}
                        data-pg-locator-kind={store.kind}
                    >
                        <span className="card-place">{store.place}</span>
                        <h3>{store.name}</h3>
                        <ul className="store-info">
                            <li>
                                <PinIcon />
                                <span>{store.address}</span>
                            </li>
                            <li>
                                <PhoneIcon />
                                <a href={`tel:${store.tel}`}>{store.phone}</a>
                            </li>
                        </ul>
                        <Directions store={store} className="store-go" />
                    </li>
                ))}
            </ul>
            <div className="empty" data-pg-locator-empty hidden>
                <p className="empty-word">
                    No store by that name. <b>Press Enter</b> to find it as a place — the nearest first.
                </p>
                <p className="empty-none">Not found as a place either. Try another spelling.</p>
                <p className="empty-filter">No point of sale here. Try another province.</p>
            </div>
        </section>
    );
}

/* ---------- Pins of your own: an office's customers, the places to visit ---------- */

export type Tag = "visit" | "customer" | "meet";
export type Pin = { id: string; name: string; tag: Tag; address: string; note: string; lat: number; lng: number };

const TAGS: Record<Tag, { label: string; icon: ReactNode }> = {
    visit: {
        label: "To visit",
        icon: <path d="M8 3v4M16 3v4M4 10h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
    },
    customer: { label: "Our customer", icon: <path d="m5 12.5 4.5 4.5L19 7.5" /> },
    meet: {
        label: "To meet",
        icon: (
            <>
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20a6.5 6.5 0 0 1 13 0M18.5 8v6M15.5 11h6" />
            </>
        ),
    },
};
const TAG_NAMES = Object.keys(TAGS) as Tag[];
const pinDirections = (pin: Pin) => `https://www.google.com/maps/dir/?api=1&destination=${pin.lat},${pin.lng}`;

/* The map's markup for a pin: hidden, copied by the package. No kind: the
   clusters'; "draft": the one not yet saved. */
const PinLook = ({ kind = "", className = "pin", children }: { kind?: string; className?: string; children: ReactNode }) => (
    <div data-pg-locator-pin={kind} hidden>
        <span className={className}>
            <Icon>{children}</Icon>
        </span>
    </div>
);

/**
 * The package puts a pin and shows it; keeping it is the site's. A pin
 * saved comes with onSave — send it to the API, put it in the list — and is
 * on the map once it is in `pins`. Its tag changed, or removed: the same.
 */
export function PinBoard({
    pins,
    mapStyle,
    onSave,
    onTag,
    onRemove,
    children,
}: {
    pins: Pin[];
    mapStyle?: string;
    onSave: (pin: Omit<Pin, "id">) => void;
    onTag: (pin: Pin, tag: Tag) => void;
    onRemove: (pin: Pin) => void;
    /** Over the list: the example's "removed — Undo". */
    children?: ReactNode;
}) {
    const ref = useRef<HTMLElement>(null);
    const save = useRef(onSave);
    useEffect(() => {
        save.current = onSave;
    });
    useEffect(() => {
        const section = ref.current!;
        const onPin = (e: Event) => {
            const { name, tag, address, note, lat, lng } = (e as CustomEvent<Omit<Pin, "id">>).detail;
            save.current({ name: name.trim(), tag, address: address.trim(), note: note.trim(), lat, lng });
        };
        section.addEventListener("pg-locator:pin", onPin);
        return () => section.removeEventListener("pg-locator:pin", onPin);
    }, []);

    return (
        <section
            ref={ref}
            className="finder pins"
            id="pins"
            aria-labelledby="pins-title"
            data-pg-locator
            data-pg-locator-address="read"
            data-pg-locator-address-prefix="pin-"
            data-pg-locator-style={mapStyle}
        >
            <div className="finder-title">
                <p className="kicker">For the office</p>
                <h2 id="pins-title">Your customers on the map</h2>
                <span className="rule" aria-hidden="true" />
                <p>
                    Find a company or put it on the map yourself, say what it is to you — to visit, a customer, to meet — and it is in the
                    list.
                </p>
            </div>

            <div className="bar">
                <label className="bar-search">
                    <SearchIcon />
                    <span className="visually-hidden">Find a place to pin</span>
                    <input
                        type="search"
                        data-pg-locator-pin-search
                        placeholder="A company, an address, a Google Maps link or 38.70, 35.35"
                        autoComplete="off"
                        enterKeyHint="search"
                    />
                </label>
                <button type="button" className="bar-press" data-pg-locator-pin-press aria-pressed="false">
                    <PinIcon />
                    <span className="when-off">Press on the map</span>
                    <span className="when-on">Cancel</span>
                </button>
            </div>
            <div className="spots" data-pg-locator-pin-results hidden />
            <p className="pin-say say-press" role="status">
                Press the map where it is.
            </p>
            <p className="pin-say say-none" role="status">
                Not found: many small companies are not on OpenStreetMap. Type its street, <b>press on the map</b>, or copy its link from
                Google Maps&apos; address bar.
            </p>
            <p className="pin-say say-short-link" role="status">
                A short link doesn&apos;t say where it goes. Open it, and copy the address bar&apos;s.
            </p>

            <div className="kinds" role="group" aria-label="Tag">
                <button type="button" data-pg-locator-kind-filter="">
                    All <span data-pg-locator-kind-count="" />
                </button>
                {TAG_NAMES.map((tag) => (
                    <button key={tag} type="button" className={`tag-${tag}`} data-pg-locator-kind-filter={tag}>
                        <i />
                        {TAGS[tag].label} <span data-pg-locator-kind-count={tag} />
                    </button>
                ))}
            </div>

            <div className="split">
                <div className="list-box">
                    {/* Shown once there is a spot: its address and its point
                        filled. The fields are the browser's own: the package
                        writes and reads them. */}
                    <form className="pin-form" data-pg-locator-pin-form hidden>
                        <label>
                            Name
                            <input name="name" required autoComplete="off" />
                        </label>
                        <fieldset>
                            <legend>It is</legend>
                            {TAG_NAMES.map((tag, i) => (
                                <label key={tag} className={`tag-${tag}`}>
                                    <input type="radio" name="tag" value={tag} defaultChecked={!i} />
                                    <i />
                                    {TAGS[tag].label}
                                </label>
                            ))}
                        </fieldset>
                        <label>
                            Address
                            <input name="address" autoComplete="off" />
                        </label>
                        <label>
                            Note
                            <input name="note" autoComplete="off" placeholder="An account, a day, a name" />
                        </label>
                        <p className="pin-hint">Drag the pin on the map to the very spot.</p>
                        <div className="pin-form-do">
                            <button type="submit">Save</button>
                            <button type="button" data-pg-locator-pin-cancel>
                                Cancel
                            </button>
                        </div>
                    </form>
                    <div className="list-head">
                        <p aria-live="polite">
                            <b data-pg-locator-count>{pins.length}</b> on the map
                        </p>
                        <div className="list-tools">
                            <Reset />
                            <button type="button" className="near" data-pg-locator-near>
                                <LocateIcon />
                                <span>Near me</span>
                            </button>
                        </div>
                    </div>
                    <label className="list-search">
                        <SearchIcon />
                        <span className="visually-hidden">Search in the list</span>
                        <input
                            type="search"
                            data-pg-locator-search
                            placeholder="In the list: a name, a place, a note"
                            autoComplete="off"
                        />
                    </label>
                    {children}
                    <ul className="list" data-pg-locator-list data-lenis-prevent>
                        {pins.map((pin) => (
                            <li
                                key={pin.id}
                                className="store"
                                tabIndex={0}
                                data-pg-locator-item
                                data-pg-locator-id={pin.id}
                                data-pg-locator-lat={pin.lat}
                                data-pg-locator-lng={pin.lng}
                                data-pg-locator-kind={pin.tag}
                            >
                                <div className="store-head">
                                    <h3>{pin.name}</h3>
                                    <select
                                        className={`pin-tag tag-${pin.tag}`}
                                        aria-label={`What ${pin.name} is`}
                                        value={pin.tag}
                                        onChange={(e) => onTag(pin, e.target.value as Tag)}
                                    >
                                        {TAG_NAMES.map((tag) => (
                                            <option key={tag} value={tag}>
                                                {TAGS[tag].label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <p className="pin-address">{pin.address}</p>
                                {pin.note && <p className="pin-note">{pin.note}</p>}
                                <p className="store-away pin-away">
                                    <span data-pg-locator-distance /> away
                                </p>
                                <div className="pin-do">
                                    <a className="store-go" href={pinDirections(pin)} target="_blank" rel="noopener">
                                        Get directions
                                    </a>
                                    <button
                                        type="button"
                                        className="pin-remove"
                                        aria-label={`Remove ${pin.name}`}
                                        onClick={() => onRemove(pin)}
                                    >
                                        Remove
                                    </button>
                                </div>
                                <div data-pg-locator-popup hidden>
                                    <b>{pin.name}</b>
                                    <span>{pin.address}</span>
                                    <a href={pinDirections(pin)} target="_blank" rel="noopener">
                                        Get directions
                                    </a>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <p className="no-pins">None yet. Find a company above, or press on the map.</p>
                    <div className="empty" data-pg-locator-empty hidden>
                        <p className="empty-word">
                            None with that word. <b>Press Enter</b> to see who is nearest to it, as a place.
                        </p>
                        <p className="empty-none">Not found as a place either.</p>
                        <p className="empty-filter">None with this tag.</p>
                    </div>
                </div>
                <div className="map-box" data-pg-locator-map-box>
                    <div className="map" data-pg-locator-map />
                    <MapButtons />
                </div>
            </div>
            <PinLook>
                <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" />
            </PinLook>
            <PinLook kind="draft" className="pin pin-new">
                <path d="M12 5v14M5 12h14" />
            </PinLook>
            {TAG_NAMES.map((tag) => (
                <PinLook key={tag} kind={tag} className={`pin tag-${tag}`}>
                    {TAGS[tag].icon}
                </PinLook>
            ))}
        </section>
    );
}

/* The example keeps its pins in this browser; a site, on its server. */
const PINS_KEY = "pg-locator-example-pins";

function Pins({ mapStyle }: { mapStyle: string }) {
    const [pins, setPins] = useState<Pin[]>(pinData as Pin[]);
    const [removed, setRemoved] = useState<{ pin: Pin; at: number } | null>(null);
    useLayoutEffect(() => {
        try {
            const kept = localStorage.getItem(PINS_KEY);
            if (kept) setPins(JSON.parse(kept));
        } catch {}
    }, []);
    const change = (next: Pin[]) => {
        setPins(next);
        try {
            localStorage.setItem(PINS_KEY, JSON.stringify(next));
        } catch {}
    };
    return (
        <PinBoard
            pins={pins}
            mapStyle={mapStyle}
            onSave={(pin) => {
                setRemoved(null);
                change([{ id: crypto.randomUUID().slice(0, 8), ...pin }, ...pins]);
            }}
            onTag={(pin, tag) => change(pins.map((p) => (p.id === pin.id ? { ...p, tag } : p)))}
            onRemove={(pin) => {
                setRemoved({ pin, at: pins.indexOf(pin) });
                change(pins.filter((p) => p.id !== pin.id));
            }}
        >
            {removed && (
                <p className="removed" role="status">
                    <span>{removed.pin.name}</span> removed.{" "}
                    <button
                        type="button"
                        onClick={() => {
                            change([...pins.slice(0, removed.at), removed.pin, ...pins.slice(removed.at)]);
                            setRemoved(null);
                        }}
                    >
                        Undo
                    </button>
                </p>
            )}
        </PinBoard>
    );
}

/* ---------- The example page's switches — not the package's ---------- */

type Palette = "" | "garnet" | "purple";
type Scheme = "system" | "light" | "dark";
const SCHEME_KEY = "pg-example-scheme";

/* One choice for every example, kept in this browser; an example open in
   another tab follows it. */
function savedScheme(): Scheme {
    try {
        const value = localStorage.getItem(SCHEME_KEY);
        if (value === "light" || value === "dark") return value;
    } catch {}
    return "system";
}

/* A setting kept in the address, the rest of it left alone. */
function keepInAddress(name: string, value: string) {
    const next = new URLSearchParams(location.search);
    if (value) next.set(name, value);
    else next.delete(name);
    history.replaceState(history.state, "", (next.size ? `?${next}` : location.pathname) + location.hash);
}

function Setting<T extends string>({
    label,
    value,
    choices,
    onChoose,
}: {
    label: string;
    value: T;
    choices: readonly (readonly [T, string])[];
    onChoose: (value: T) => void;
}) {
    return (
        <div className="follow" role="group" aria-label={label}>
            <span className="follow-label">{label}:</span>
            {choices.map(([choice, text]) => (
                <button key={choice} type="button" aria-pressed={value === choice} onClick={() => onChoose(choice)}>
                    {text}
                </button>
            ))}
        </div>
    );
}

export default function Example() {
    const [follow, setFollow] = useState<Follow>("");
    const [move, setMove] = useState<Move>("");
    const [palette, setPalette] = useState<Palette>("");
    const [address, setAddress] = useState<Address>("read");
    const [scheme, setScheme] = useState<Scheme>("system");
    const [dark, setDark] = useState(false);
    const [svg, setSvg] = useState("");
    const home = STORES.filter((s) => !s.abroad);
    // The map's style follows the page: OpenFreeMap's positron, or its dark.
    const mapStyle = `https://tiles.openfreemap.org/styles/${dark ? "dark" : "positron"}`;

    // What the address says: ?follow=live, ?move=jump, ?palette=garnet,
    // ?address=write — before the package starts (its own it reads itself).
    useLayoutEffect(() => {
        const query = new URLSearchParams(location.search);
        const one = <T extends string>(name: string, of: T[]) => of.find((v) => v === query.get(name));
        setFollow(one<Follow>("follow", ["live", "button"]) ?? "");
        setMove(one<Move>("move", ["jump"]) ?? "");
        setPalette(one<Palette>("palette", ["garnet", "purple"]) ?? "");
        setAddress(one<Address>("address", ["write"]) ?? "read");
        setScheme(savedScheme());
        setDark(document.documentElement.dataset.scheme === "dark");
    }, []);

    useEffect(() => {
        const system = matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const isDark = scheme === "dark" || (scheme === "system" && system.matches);
            document.documentElement.dataset.scheme = isDark ? "dark" : "light";
            setDark(isDark);
        };
        const onStorage = (e: StorageEvent) => e.key === SCHEME_KEY && setScheme(savedScheme());
        apply();
        system.addEventListener("change", apply);
        addEventListener("storage", onStorage);
        return () => {
            system.removeEventListener("change", apply);
            removeEventListener("storage", onStorage);
        };
    }, [scheme]);

    // A palette is variables on <html>: the page's colours, and the map's.
    useEffect(() => {
        if (palette) document.documentElement.dataset.palette = palette;
        else delete document.documentElement.dataset.palette;
    }, [palette]);

    // The province map comes as a file. In Next, better read on the server —
    // readFile(…/turkiye.svg) — and passed down: it is in the HTML then.
    useEffect(() => {
        let gone = false;
        fetch(new URL("../turkiye.svg", import.meta.url))
            .then((res) => res.text())
            .then((text) => !gone && setSvg(text));
        return () => {
            gone = true;
        };
    }, []);

    const chooseScheme = (choice: Scheme) => {
        try {
            localStorage.setItem(SCHEME_KEY, choice);
        } catch {}
        setScheme(choice);
    };

    return (
        <>
            <LocatorInit />
            <header className="intro">
                <h1>locator</h1>
                <p>
                    Two ways to find a store, and pins of your own. Above: the list and the map as one — every store marked from the start, close ones gathered in a
                    numbered circle; a place, a kind or a word narrows both; <b>Near me</b> puts the nearest first and shows it on the map.
                    Over the map, the settings: the list as the map moves, how the map goes, the colours, the address. Under it: the provinces
                    — press one with a store for its cards. Last, for an office: your customers on the map.
                </p>
                <p className="links">
                    Links that open it as they say: <a href="?item=saltanat-atasehir#finder">a store</a> ·{" "}
                    <a href="?kind=service&place=%C4%B0zmir#finder">service centres in İzmir</a> ·{" "}
                    <a href="?q=Bel%C3%A7ika#finder">&quot;Belçika&quot;</a> · <a href="?map=41.02,29.03,11#finder">the map on İstanbul</a> ·{" "}
                    <a href="?tr-place=Konya#provinces">Konya, below</a> · <a href="?pin-kind=visit#pins">those to visit</a>
                </p>
                <div className="scheme" role="group" aria-label="Colour scheme">
                    {(["system", "light", "dark"] as const).map((choice) => (
                        <button key={choice} type="button" aria-pressed={scheme === choice} onClick={() => chooseScheme(choice)}>
                            {choice[0].toUpperCase() + choice.slice(1)}
                        </button>
                    ))}
                </div>
            </header>

            <StoreFinder
                stores={STORES}
                follow={follow}
                move={move}
                address={address}
                mapStyle={mapStyle}
            >
                <Setting
                    label="The list, as the map moves"
                    value={follow}
                    choices={[
                        ["", "Stays as it is"],
                        ["live", "Follows the map"],
                        ["button", '"Search this area" button'],
                    ]}
                    onChoose={(v) => (setFollow(v), keepInAddress("follow", v))}
                />
                <Setting
                    label="The map, to a store or a place"
                    value={move}
                    choices={[
                        ["", "Glides there"],
                        ["jump", "Jumps there"],
                    ]}
                    onChoose={(v) => (setMove(v), keepInAddress("move", v))}
                />
                <Setting
                    label="Colours, the map's too"
                    value={palette}
                    choices={[
                        ["", "Saltanat"],
                        ["garnet", "Garnet & blue"],
                        ["purple", "Purple & yellow"],
                    ]}
                    onChoose={(v) => (setPalette(v), keepInAddress("palette", v))}
                />
                <Setting
                    label="The address"
                    value={address}
                    choices={[
                        ["read", "Opens links"],
                        ["write", "Follows everything — copy it, send it"],
                    ]}
                    onChoose={(v) => (setAddress(v), keepInAddress("address", v === "write" ? v : ""))}
                />
            </StoreFinder>

            <ProvinceFinder stores={home} svg={svg} />

            <Pins mapStyle={mapStyle} />

            <footer className="credits">
                <p>
                    The map:{" "}
                    <a href="https://leafletjs.com" target="_blank" rel="noopener">
                        Leaflet
                    </a>{" "}
                    with{" "}
                    <a href="https://github.com/Leaflet/Leaflet.markercluster" target="_blank" rel="noopener">
                        Leaflet.markercluster
                    </a>
                    , its tiles{" "}
                    <a href="https://openfreemap.org" target="_blank" rel="noopener">
                        OpenFreeMap
                    </a>
                    &apos;s, drawn by{" "}
                    <a href="https://maplibre.org" target="_blank" rel="noopener">
                        MapLibre GL
                    </a>{" "}
                    — data © OpenStreetMap contributors. No key, no bill. The provinces:{" "}
                    <a href="https://github.com/dnomak/svg-turkiye-haritasi" target="_blank" rel="noopener">
                        svg-turkiye-haritasi
                    </a>{" "}
                    (MIT). The stores and the companies are made up; the pins you put stay in this browser.
                </p>
            </footer>
        </>
    );
}
