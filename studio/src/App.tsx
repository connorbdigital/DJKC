import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { GithubError, listRepos, whoami } from "./github";
import { clearToken, getToken, setToken } from "./token";
import { PROXY_TOKEN, probeProxy } from "./proxy";
import type { Repo } from "./types";
import { Gate } from "./components/Gate";




















import type { Command } from "./palette";
import { PROJECTS } from "./atlas";
import type { Entry } from "./everything";
import { describeSplit, readSplit, splitLabel, splitLayout, splitTitle, writeSplit } from "./splitView";
/* three.js is ~700kB; nobody pays for it until they ask for the space. */
const Atlas = lazy(() => import("./components/Atlas").then((module) => ({ default: module.Atlas })));
const City = lazy(() => import("./components/City"));
const Everything = lazy(() => import("./components/Everything").then((module) => ({ default: module.Everything })));

/* Warm the Atlas chunk on hover, focus or idle, so opening the space is a
   paint rather than a download. three.js rides in that chunk. */
const preloadAtlas = (): void => {
  void import("./components/Atlas").catch(() => undefined);
};

const Deploys = lazy(() => import("./components/Deploys").then((module) => ({ default: module.Deploys })));

const Projects = lazy(() => import("./components/Projects").then((module) => ({ default: module.Projects })));

const Features = lazy(() => import("./components/Features").then((module) => ({ default: module.Features })));

const Packs = lazy(() => import("./components/Packs").then((module) => ({ default: module.Packs })));

const Search = lazy(() => import("./components/Search").then((module) => ({ default: module.Search })));

const Draft = lazy(() => import("./components/Draft").then((module) => ({ default: module.Draft })));

const Resources = lazy(() => import("./components/Resources").then((module) => ({ default: module.Resources })));

const Standards = lazy(() => import("./components/Standards").then((module) => ({ default: module.Standards })));

const Pitch = lazy(() => import("./components/Pitch").then((module) => ({ default: module.Pitch })));

const PageAudit = lazy(() => import("./components/PageAudit"));

const Universal = lazy(() => import("./components/Universal"));

const Webmail = lazy(() => import("./components/Webmail"));

const Anything = lazy(() => import("./components/Anything").then((module) => ({ default: module.Anything })));

const StudioPane = lazy(() => import("./components/StudioPane").then((module) => ({ default: module.StudioPane })));

const Builder = lazy(() => import("./components/Builder").then((module) => ({ default: module.Builder })));

const ProjectSeo = lazy(() => import("./components/ProjectSeo").then((module) => ({ default: module.ProjectSeo })));

const Anatomy = lazy(() => import("./components/Anatomy").then((module) => ({ default: module.Anatomy })));

const Answers = lazy(() => import("./components/Answers").then((module) => ({ default: module.Answers })));

const Chalkboard = lazy(() => import("./components/Chalkboard").then((module) => ({ default: module.Chalkboard })));

const Palette = lazy(() => import("./components/Palette").then((module) => ({ default: module.Palette })));

type Tab =
  | "projects"
  | "packs"
  | "features"
  | "builder"
  | "search"
  | "draft"
  | "standards"
  | "pitch"
  | "audit"
  | "seo"
  | "universal"
  | "webmail"
  | "resources"
  | "deploys"
  | "anything"
  | "atlas"
  | "city"
  | "anatomy"
  | "answers"
  | "board";

/** `#tab=shelf` opens that tab, and `#atlas/<node>` has to open the space.
 *  A link you cannot share is a link you have to describe instead. */
function tabFromHash(hash: string): Tab {
  const wanted = hash.replace(/^#/, "");
  /* `#atlas/<node>` opens the space; `#city` and `#stars` are shouted in words. */
  if (wanted.startsWith("atlas/")) return "atlas";
  const named = (wanted.startsWith("tab=") ? wanted.slice(4) : wanted).split("&")[0]!;
  if (named === "stars") return "atlas";
  if (named === "city") return "city";
  if (named === "entrance") return "city";
  return TABS.some((entry) => entry.id === named) ? (named as Tab) : "projects";
}

/** Three groups: a list of tabs in a row is a row, not a way around. */
type Group = "build" | "ask" | "look";

const GROUPS: { id: Group; label: string }[] = [
  { id: "build", label: "Build" },
  { id: "ask", label: "Ask and read" },
  { id: "look", label: "Look around" },
];

const TABS: { id: Tab; label: string; blurb: string; group: Group; glyph: string }[] = [
  { id: "projects", label: "Projects", group: "build", glyph: "▦", blurb: "Everything on the account, newest first, with its history." },
  { id: "packs", label: "Packs", group: "build", glyph: "▤", blurb: "Whole setups — a working site in one pull request, dependencies included." },
  { id: "features", label: "Feature library", group: "build", glyph: "◈", blurb: "What already ships, ready to copy into another project." },
  {
    id: "builder",
    label: "Builder",
    group: "build",
    glyph: "▣",
    blurb: "Assemble a page out of parts, see it whole, and take it away as HTML or as a brief.",
  },
  { id: "search", label: "Search", group: "ask", glyph: "⌕", blurb: "Look inside every project, and at one public page outside them." },
  { id: "draft", label: "Agent", group: "ask", glyph: "✎", blurb: "Describe the change; the agent drafts files; you review and open the pull request." },
  {
    id: "standards",
    label: "Standards",
    group: "build",
    glyph: "✓",
    blurb: "Everything a website should have, scored against the shop and the band — with the gaps named and the two best examples of each line.",
  },
  {
    id: "pitch",
    label: "Pitch sheet",
    group: "ask",
    glyph: "◫",
    blurb: "A prospect's URL in, a one-page audit out: five faults, what each costs, what to do first, and the package that fits — kept in a list you can reopen, with the email to send and a link to the site.",
  },
  {
    id: "seo",
    label: "SEO & AEO",
    group: "ask",
    glyph: "◎",
    blurb: "Every published project against the three readers: what a search engine indexes, what an answer engine quotes, what a model can check.",
  },
  {
    id: "audit",
    label: "Page audit",
    group: "ask",
    glyph: "◎",
    blurb:
      "One address in: the page and the three files beside it, judged for a search engine, an answer engine and a generative engine — with the evidence and the fix.",
  },
  {
    id: "universal",
    label: "Universal",
    group: "ask",
    glyph: "⊞",
    blurb:
      "What every site should have, worked out from the sites the Studio has actually read — and an audit of one site against it: what it has, what it does not, and the page that proves each one.",
  },
  {
    id: "anything",
    label: "Anything",
    group: "ask",
    glyph: "✧",
    blurb: "The projects you built on anything.com, read with this deployment's key — listed, never changed.",
  },
  {
    id: "webmail",
    label: "Webmail",
    group: "look",
    glyph: "✉",
    blurb:
      "Your mail lives at Zoho, not here — but the records that make it work, the order to add them in, and a read-back of what the domain actually publishes are all here, because that is the part that goes wrong.",
  },
  {
    id: "resources",
    label: "Shelf",
    group: "look",
    glyph: "☰",
    blurb: "The todo, the sourcing links, and every key the two deployed projects read.",
  },
  {
    id: "deploys",
    label: "Deploys",
    group: "look",
    glyph: "◇",
    blurb:
      "What is serving, and from which commit: the three projects this repository deploys, read from Vercel — with a build in flight and a failed build reported separately from the commit that is live.",
  },
  {
    id: "city",
    label: "City",
    group: "look",
    glyph: "▣",
    blurb:
      "Walk the building: a corridor with a room for every district. Stand in the Projects room and open one, and its own room holds every page and the links between them. Everything in the Atlas, at the scale of a person.",
  },
  {
    id: "anatomy",
    label: "Anatomy (3D)",
    group: "look",
    glyph: "◱",
    blurb:
      "A page as the parts it is made of, standing in the room: the header as a band, the sidebar beside the content, the hero above it. Read from the HTML, not photographed, so you can turn it and see the proportions.",
  },
  {
    id: "answers",
    label: "AEO & GEO",
    group: "ask",
    glyph: "“",
    blurb:
      "The two engines that quote: what an answer engine can lift from a page, and whether a generative engine can check its facts. Works on pasted or saved HTML, with no key and no network.",
  },
  {
    id: "board",
    label: "Board",
    group: "look",
    glyph: "▨",
    blurb:
      "The todo lane on a chalkboard: drag a note between Now, Next and Later, pick up the chalk, and leave the registry itself untouched.",
  },
  {
    id: "atlas",
    label: "Atlas (3D)",
    group: "look",
    glyph: "✷",
    blurb: "Fly through every project, process, pathway and blog post at once. Works with the keyboard, and in a headset where one is attached.",
  },
];

/** The tabs that read GitHub, and so the only ones that want a key. */
const REPO_TABS = new Set<Tab>(["projects", "packs", "features", "search", "draft"]);

/**
 * The key, asked for where it is used rather than at the door: a person reading
 * the shelf should not have to produce a token to find out what the shelf is.
 */
function KeyNeeded({ onSubmit, error, tab }: { onSubmit: (token: string) => void; error: string; tab: string }) {
  const [value, setValue] = useState("");
  return (
    <div className="key-needed">
      <p className="eyebrow">{tab}</p>
      <h2>This tab reads your repositories</h2>
      <p className="muted">
        A fine-grained token with read access is enough. It lives in this tab's sessionStorage and is gone when you
        close the tab. Every other tab in the Studio works without one.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (value.trim().length < 10) return;
          onSubmit(value.trim());
        }}
      >
        <label htmlFor="inline-token">Token</label>
        <input
          id="inline-token"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="github_pat_…"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button className="btn primary" type="submit">Unlock this tab</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="muted small">
        Create one at GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens.
      </p>
    </div>
  );
}

export function App() {
  const [token, setTokenState] = useState(getToken());
  const [login, setLogin] = useState<string>("");
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<Tab>(() =>
    typeof window === "undefined" ? "projects" : tabFromHash(window.location.hash)
  );
  const [preview, setPreview] = useState(false);
  /* Everything in the Studio: the full index overlay (tabs, rooms, projects,
     parts, documents) — the counterpart to the Atlas's own Everything list.
     The atlas data and the overlay load on first open, so a closed menu
     costs nothing in the first paint. */
  const [everythingOpen, setEverythingOpen] = useState(false);
  const [everythingEntries, setEverythingEntries] = useState<Entry[]>([]);
  const [everythingNote, setEverythingNote] = useState("");
  const openEverything = (): void => {
    void (async () => {
      const [{ buildAtlas }, { studioEverything, menuLine }] = await Promise.all([
        import("./atlas"),
        import("./everything"),
      ]);
      const entries = studioEverything(buildAtlas());
      setEverythingEntries(entries);
      setEverythingNote(menuLine(entries));
      setEverythingOpen(true);
    })();
  };

  /* Warm the 3D chunk shortly after first paint: by the time a visitor asks
     for the space, it is already here. */
  useEffect(() => {
    const timer = window.setTimeout(preloadAtlas, 2500);
    return () => window.clearTimeout(timer);
  }, []);
  /* The Studio is not the gate. The Atlas, the shelf and the notes need no key,
     so a visit without one lands in the Studio on a tab that works, and the
     repository tabs ask for the key when — and only when — you reach them. */
  const [browsing, setBrowsing] = useState(false);
  const [returnTab, setReturnTab] = useState<Tab>("projects");
  /* A link that names the City ("#atlas", "#city", "#stars") opens the City, key
     or no key. Read once, at boot: the tab effect rewrites the hash afterwards. */
  const [deepCity, setDeepCity] = useState(() => /^#(atlas|city|entrance|stars)(\/|$)/.test(window.location.hash));
  const [deepWalk, setDeepWalk] = useState(() => /^#(city|entrance)(\/|$)/.test(window.location.hash));
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  /* Both at once: the space docked beside whatever tab is open. The choice is
     remembered, because a way of working that resets every visit is a way of
     working you stop using. */
  const [spaceBeside, setSpaceBeside] = useState<boolean>(() =>
    typeof window === "undefined" ? false : readSplit(window.localStorage)
  );
  const [windowWidth, setWindowWidth] = useState<number>(() =>
    typeof window === "undefined" ? 1440 : window.innerWidth
  );
  /* What the last press said, in the one place the Studio already talks to you. */
  const [splitNote, setSplitNote] = useState("");
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  /* null = still asking. A deployment with GITHUB_TOKEN set can read without a
     token, so the gate has to wait for the answer rather than flash. */
  const [proxy, setProxy] = useState<"unknown" | "yes" | "no">("unknown");
  /* "Use my token" has to survive the probe, or the server key would win it back. */
  const [wantsToken, setWantsToken] = useState(false);

  const load = useCallback(async (value: string) => {
    setLoading(true);
    setError("");
    try {
      const [me, list] = await Promise.all([whoami(value), listRepos(value)]);
      setLogin(me.login);
      setRepos(list);
    } catch (problem) {
      setRepos(null);
      setError(problem instanceof Error ? problem.message : "GitHub did not answer.");
      /* A rejected token is a token problem, and the gate is the right answer.
         A rate limit, a proxy hiccup or a dead connection is not: forgetting the
         token for those dropped people at the gate in the middle of the work,
         which is how "click anything and it asks for the token again" happened. */
      const status = problem instanceof GithubError ? problem.status : 0;
      if (status === 401) {
        clearToken();
        setTokenState("");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  /* The shell is cached, so the Studio still opens offline — and says so. */
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  /* A drawer on a phone: escape closes it, and the page behind it must not scroll. */
  useEffect(() => {
    if (!menu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [menu]);

  /* ⌘K on a Mac, Ctrl-K everywhere else, and the button in the header for thumbs. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* A link clicked while the studio is already open has to land as well. */
  useEffect(() => {
    const sync = () => {
      /* Leaving by name (`#tab=atlas`) has to let go of the space, or the space
         keeps the screen and the link looks broken. */
      const hash = window.location.hash;
      setDeepCity(/^#(atlas|city|entrance|stars)(\/|$)/.test(hash));
      setDeepWalk(/^#(city|entrance)(\/|$)/.test(hash));
      setTab((current) => {
        const named = tabFromHash(hash);
        return named === current ? current : named;
      });
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  /* The hash names the tab, so a link can point at one. The Atlas owns the hash
     while you are inside it (`#atlas/<node>`), so it is left alone there. */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace(/^#/, "");
    /* While the space is open it owns the hash (`#atlas/<node>`); leave it alone
       there, but going back to a tab has to replace the node link. */
    if (tab === "atlas" && (hash.startsWith("atlas") || hash === "stars")) return;
    if (tab === "city" && (hash === "city" || hash === "entrance")) return;
    if (hash === `tab=${tab}`) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#tab=${tab}`);
  }, [tab]);

  useEffect(() => {
    writeSplit(window.localStorage, spaceBeside);
  }, [spaceBeside]);

  /* The pane's shape depends on how wide the window is, so it is measured rather
     than assumed — and measured with a listener, because a laptop is resized. */
  useEffect(() => {
    const measure = () => setWindowWidth(window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (token) void load(token);
  }, [token, load]);

  useEffect(() => {
    if (token || wantsToken) return;
    let live = true;
    void probeProxy().then((identity) => {
      if (!live) return;
      setProxy(identity ? "yes" : "no");
      if (identity) {
        setLogin(identity.login);
        setTokenState(PROXY_TOKEN);
      }
    });
    return () => {
      live = false;
    };
  }, [token, wantsToken]);

  const unlock = (value: string) => {
    setToken(value);
    setTokenState(value);
  };

  const lock = () => {
    clearToken();
    setTokenState("");
    setRepos(null);
    setLogin("");
    /* Leaving the server key behind on purpose: the gate is the next screen. */
    if (proxy === "yes") {
      setWantsToken(true);
      setProxy("no");
    }
  };

  if (!token && proxy === "unknown") return <p className="atlas-boot">Checking this deployment…</p>;
  if (!token && !browsing && (preview || deepCity)) {
    const leave = () => (preview ? setPreview(false) : setBrowsing(true));
    return (
      <Suspense fallback={<p className="atlas-boot">Loading the space…</p>}>
        {deepWalk ? (
          <City
            onLeave={leave}
            onAtlas={() => {
              leave();
              setTab("atlas");
            }}
          />
        ) : (
          <Atlas onClose={leave} />
        )}
      </Suspense>
    );
  }
  if (!token && !browsing) {
    return (
      <Gate
        onSubmit={unlock}
        error={error}
        onPreview={() => setPreview(true)}
        onBrowse={() => {
          setBrowsing(true);
          /* A tab that reads GitHub would be a prompt with nothing behind it. */
          if (REPO_TABS.has(tab)) setTab("resources");
        }}
      />
    );
  }

  /* Everything below here renders with or without a key. */

  const active = TABS.find((t) => t.id === tab)!;

  const commands: Command[] = [
    ...TABS.map((entry) => ({
      id: `tab-${entry.id}`,
      label: entry.label,
      hint: tab === entry.id ? "you are here" : "tab",
      aliases: [entry.blurb],
      run: () => setTab(entry.id),
    })),
    ...PROJECTS.map((project) => ({
      id: `node-${project.id}`,
      label: `${project.label} — open in the space`,
      hint: "Atlas",
      run: () => {
        setTab("atlas");
        window.location.hash = `atlas/${project.id}`;
      },
    })),
    {
      id: "city",
      label: "Enter the City (walk the building)",
      hint: "the space",
      aliases: ["building", "rooms", "corridor", "walk"],
      run: () => {
        if (tab !== "city") setReturnTab(tab);
        window.location.hash = "city";
        setTab("city");
      },
    },
    {
      id: "atlas",
      label: "The Atlas (3D) — fly through the stars",
      hint: "the space",
      aliases: ["3d", "fly", "stars"],
      run: () => {
        if (tab !== "atlas") setReturnTab(tab);
        window.location.hash = "atlas";
        setTab("atlas");
      },
    },
    {
      id: "paths",
      label: "The paths — every wire, and where each one leads",
      hint: "City",
      aliases: ["paths", "wiring", "routes", "edges"],
      run: () => {
        if (tab !== "atlas") setReturnTab(tab);
        window.location.hash = "atlas/paths";
        setTab("atlas");
      },
    },
    {
      id: "stars",
      label: "The stars — every project, then inside it",
      hint: "City",
      aliases: ["projects", "pages", "links"],
      run: () => {
        if (tab !== "atlas") setReturnTab(tab);
        window.location.hash = "atlas/stars";
        setTab("atlas");
      },
    },
    { id: "lock", label: "Lock the studio", hint: "forget the token", run: lock },
  ];

  return (
    <div className={`shell${spaceBeside ? " is-split" : ""}`}>
      <div className="studio-main">
      <header className="top">
        <div>
          <p className="eyebrow">Studio</p>
          <h1>Projects, features and agents</h1>
        </div>
        <div className="top-actions">
          <button
            className="btn ghost menu-toggle"
            type="button"
            aria-expanded={menu}
            aria-controls="studio-menu"
            onClick={() => setMenu((open) => !open)}
          >
            <span aria-hidden="true">☰</span> Menu
          </button>
          <button
            className="btn ghost everything-open"
            type="button"
            aria-expanded={everythingOpen}
            onClick={openEverything}
            title="Everything in the Studio: every tab, room, project, part and document"
          >
            ☰ Everything
          </button>
          <button className="btn ghost palette-open" onClick={() => setPalette(true)} aria-label="Open the command palette">
            ⌘K
          </button>
          {/* The 3D space, from anywhere in the 2D Studio: the tab does it too,
              but a tab is a place you have to know about and this is a door. */}
          <a
            className="btn ghost space-door"
            href="#atlas"
            onPointerEnter={preloadAtlas}
            onFocus={preloadAtlas}
            onClick={() => {
              if (tab !== "atlas") setReturnTab(tab);
              setTab("atlas");
            }}
            title="The Atlas (3D) — fly through every project, process and post"
          >
            ✷ Atlas (3D)
          </a>
          <button
            className="btn ghost space-beside"
            type="button"
            aria-pressed={spaceBeside}
            onClick={() => {
              const next = !spaceBeside;
              setSpaceBeside(next);
              if (next && tab === "atlas") setTab(returnTab === "atlas" ? "anything" : returnTab);
              setSplitNote(describeSplit(next, window.innerWidth));
            }}
            title={splitTitle(spaceBeside)}
          >
            ✥ {splitLabel(spaceBeside)}
          </button>
          {!online && <span className="pill pill-offline">Offline — the space and the shelf still work</span>}
          {login && <span className="pill">{token === PROXY_TOKEN ? `${login} · server key` : login}</span>}
          {!token && <span className="pill">no key — repository tabs ask when you reach them</span>}
          <button
            className="btn city-door"
            type="button"
            onClick={() => {
              if (tab !== "city") setReturnTab(tab);
              window.location.hash = "city";
              setTab("city");
            }}
            title="The City — walk the building; every district has a room"
          >
            Enter the City
          </button>
          <button className="btn ghost" onClick={lock}>{token === PROXY_TOKEN ? "Use my token" : "Lock"}</button>
        </div>
      </header>

      {everythingOpen && (
        <Suspense fallback={null}>
        <Everything
          title="Everything in the Studio"
          note={everythingNote}
          entries={everythingEntries}
          onClose={() => setEverythingOpen(false)}
          onChoose={(entry) => {
            setEverythingOpen(false);
            if (!entry.href) return;
            if (entry.href.startsWith("#")) {
              window.location.hash = entry.href.slice(1);
              return;
            }
            window.open(entry.href, "_blank", "noopener");
          }}
        />
        </Suspense>
      )}

      <nav className="tabs" aria-label="Studio sections">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            className={`tab${tab === entry.id ? " is-on" : ""}`}
            aria-current={tab === entry.id ? "page" : undefined}
            onPointerEnter={() => { if (entry.id === "atlas") preloadAtlas(); }}
            onFocus={() => { if (entry.id === "atlas") preloadAtlas(); }}
            onClick={() => {
              if (tab !== "atlas") setReturnTab(tab);
              setTab(entry.id);
            }}
          >
            {entry.label}
          </button>
        ))}
      </nav>

      {menu && (
        <>
          <div className="menu-scrim" role="presentation" onClick={() => setMenu(false)} />
          <aside id="studio-menu" className="studio-menu" aria-label="Studio menu">
            <div className="studio-menu-head">
              <p className="eyebrow">Studio</p>
              <button className="btn ghost" type="button" onClick={() => setMenu(false)} aria-label="Close menu">
                ×
              </button>
            </div>
            {GROUPS.map((group) => (
              <div className="studio-menu-group" key={group.id}>
                <p className="studio-menu-label">{group.label}</p>
                {TABS.filter((entry) => entry.group === group.id).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className={`studio-menu-item${tab === entry.id ? " is-on" : ""}`}
                    aria-current={tab === entry.id ? "page" : undefined}
                    onClick={() => {
                      setTab(entry.id);
                      setMenu(false);
                    }}
                  >
                    <span className="studio-menu-glyph" aria-hidden="true">
                      {entry.glyph}
                    </span>
                    <span>
                      <strong>{entry.label}</strong>
                      <span className="studio-menu-blurb">{entry.blurb}</span>
                    </span>
                  </button>
                ))}
              </div>
            ))}
            <div className="studio-menu-foot">
              <button
                className="btn ghost"
                type="button"
                onClick={() => {
                  setMenu(false);
                  setPalette(true);
                }}
              >
                Search everything
              </button>
              <button className="btn ghost" type="button" onClick={lock}>
                {token === PROXY_TOKEN ? "Use my token" : "Lock"}
              </button>
            </div>
          </aside>
        </>
      )}

      <p className="lede">{active.blurb}</p>
      {splitNote && (
        <p className="split-note" role="status">
          {splitNote}
        </p>
      )}

      {loading && <p className="muted">Reading GitHub…</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {!token && REPO_TABS.has(tab) && <KeyNeeded onSubmit={unlock} error={error} tab={active.label} />}
      <Suspense fallback={<p className="muted">Opening this Studio panel…</p>}>
      {repos && tab === "projects" && <Projects token={token} repos={repos} />}
      {repos && tab === "packs" && <Packs token={token} repos={repos} />}
      {repos && tab === "features" && <Features token={token} repos={repos} />}
      {/* The builder needs no token and no repository: it is a page and a string. */}
      {tab === "builder" && <Builder />}
      {/* Neither does any of these three: HTML in, shapes and judgements out. */}
      {tab === "anatomy" && <Anatomy />}
      {tab === "answers" && <Answers />}
      {tab === "board" && <Chalkboard />}
      {repos && tab === "search" && <Search token={token} repos={repos} login={login} />}
      {repos && tab === "draft" && <Draft token={token} repos={repos} />}
      {/* The shelf needs no token and no network: it is the same on a bad day. */}
      {tab === "resources" && <Resources />}
      {tab === "standards" && <Standards />}
      {tab === "pitch" && <Pitch />}
      {tab === "audit" && <PageAudit />}
      {tab === "seo" && <ProjectSeo />}
      {tab === "universal" && <Universal />}
      {tab === "deploys" && <Deploys />}
      {tab === "webmail" && <Webmail />}
      {tab === "anything" && <Anything />}
      </Suspense>
      {tab === "atlas" && !spaceBeside && (
        <Suspense fallback={<p className="atlas-boot">Loading the space…</p>}>
          <Atlas onClose={() => setTab(token || !REPO_TABS.has(returnTab) ? returnTab : "resources")} />
        </Suspense>
      )}
      {tab === "atlas" && spaceBeside && (
        <div className="split-note-card">
          <p className="eyebrow">The space</p>
          <p>
            It is in the pane beside this tab — the same space, at the width of the pane, so the tab underneath stays
            readable while you fly.
          </p>
          <button className="btn ghost" type="button" onClick={() => setSpaceBeside(false)}>
            Give the space its own screen
          </button>
        </div>
      )}
      {tab === "city" && (
        <Suspense fallback={<p className="atlas-boot">Unlocking the doors…</p>}>
          <City onLeave={() => setTab(token || !REPO_TABS.has(returnTab) ? returnTab : "resources")} />
        </Suspense>
      )}

      {palette && <Suspense fallback={null}><Palette commands={commands} onClose={() => setPalette(false)} /></Suspense>}

      <footer className="foot">
        <p>
          {token === PROXY_TOKEN
            ? "Reading GitHub with this deployment's own key: it stays on the server, GET only, and nothing here writes to a repository without a token of your own."
            : "The token lives in this tab only — closing it locks the studio."}{" "}
          Nothing here merges a pull request, deploys, or runs your code: every change is opened for review.
        </p>
      </footer>
      </div>

      {/* Both at once, and more than one thing "both" can be: the pane beside the
          tab has four faces — the space, the notes, the lane, the account. The
          space is the same component with a different box (`docked`), so there is
          still one space, not a second one that could drift from the first. */}
      {spaceBeside && (
        <aside
          className="space-pane"
          data-direction={splitLayout(true, windowWidth).direction}
          style={{ width: splitLayout(true, windowWidth).direction === "row" ? `${splitLayout(true, windowWidth).spaceWidth}px` : undefined }}
          aria-label="The pane beside the tab"
        >
          <Suspense fallback={<p className="atlas-boot">Opening the pane…</p>}><StudioPane onClose={() => setSpaceBeside(false)} /></Suspense>
        </aside>
      )}
    </div>
  );
}
