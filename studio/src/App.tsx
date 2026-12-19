import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { GithubError, listRepos, whoami } from "./github";
import { clearToken, getToken, setToken } from "./token";
import { PROXY_TOKEN, probeProxy } from "./proxy";
import type { Repo } from "./types";
import { Gate } from "./components/Gate";
import { Deploys } from "./components/Deploys";
import { Projects } from "./components/Projects";
import { Features } from "./components/Features";
import { Packs } from "./components/Packs";
import { Search } from "./components/Search";
import { Draft } from "./components/Draft";
import { Resources } from "./components/Resources";
import { Standards } from "./components/Standards";
import { Pitch } from "./components/Pitch";
import PageAudit from "./components/PageAudit";
import Universal from "./components/Universal";
import Webmail from "./components/Webmail";
import { Anything } from "./components/Anything";
import { StudioPane } from "./components/StudioPane";
import { Builder } from "./components/Builder";
import { ProjectSeo } from "./components/ProjectSeo";
import { Anatomy } from "./components/Anatomy";
import { Answers } from "./components/Answers";
import { Workbench } from "./components/Workbench";
import { IndexPage } from "./components/IndexPage";
import { Chalkboard } from "./components/Chalkboard";
import { Supplier } from "./components/Supplier";
import { Payments } from "./components/Payments";
import { Where } from "./components/Where";
import { Places } from "./components/Places";
import { Data } from "./components/Data";
import { History } from "./components/History";
import { Templates } from "./components/Templates";
import { Showcase } from "./components/Showcase";
import { Palette } from "./components/Palette";
import type { Command } from "./palette";
import { buildAtlas, PROJECTS } from "./atlas";
import { projectStates, STAGES } from "./buildState";
import { GROUPS, TABS, tabFromHash, type Tab } from "./tabs";
import { studioEverything } from "./everything";
import { describeSplit, readSplit, splitLabel, splitLayout, splitTitle, writeSplit } from "./splitView";
/* three.js is ~700kB; nobody pays for it until they ask for the space. */
const EverythingLazy = lazy(() => import("./components/Everything").then((module) => ({ default: module.Everything })));
const Car = lazy(() => import("./components/Car").then((module) => ({ default: module.Car })));
const Atlas = lazy(() => import("./components/Atlas").then((module) => ({ default: module.Atlas })));
const City = lazy(() => import("./components/City"));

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
  const [allOpen, setAllOpen] = useState(false);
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
          <button className="btn ghost palette-open" onClick={() => setPalette(true)} aria-label="Open the command palette">
            ⌘K
          </button>
          {/* The 3D space, from anywhere in the 2D Studio: the tab does it too,
              but a tab is a place you have to know about and this is a door. */}
          <a
            className="btn ghost space-door"
            href="#atlas"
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

      <nav className="tabs" aria-label="Studio sections">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            className={`tab${tab === entry.id ? " is-on" : ""}`}
            aria-current={tab === entry.id ? "page" : undefined}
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
                  setAllOpen(true);
                }}
              >
                Everything, listed
              </button>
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
      {/* The front page answers the question a building has to answer before you
          walk in: where is each thing, and what is next. It is a row, not a
          banner — it sits in the page, and it says only what the Where tab can
          prove. */}
      <div className="home-where">
        {projectStates().map((state) => (
          <a key={state.siteId} className="home-where-item" href={`#tab=where`}>
            <span className="home-where-name">{state.name.split(" — ")[0]}</span>
            <span className="home-where-stage">{STAGES.find((stage) => stage.id === state.stage)!.label}</span>
            <span className="home-where-next">{state.next}</span>
          </a>
        ))}
        <a className="home-where-item is-link" href="#tab=places">
          <span className="home-where-name">The building</span>
          <span className="home-where-stage">Every tab as a room</span>
          <span className="home-where-next">Open the Atlas of the Studio →</span>
        </a>
      </div>
      {splitNote && (
        <p className="split-note" role="status">
          {splitNote}
        </p>
      )}

      {loading && <p className="muted">Reading GitHub…</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {!token && REPO_TABS.has(tab) && <KeyNeeded onSubmit={unlock} error={error} tab={active.label} />}
      {repos && tab === "projects" && <Projects token={token} repos={repos} />}
      {repos && tab === "packs" && <Packs token={token} repos={repos} />}
      {repos && tab === "features" && <Features token={token} repos={repos} />}
      {/* The builder needs no token and no repository: it is a page and a string. */}
      {tab === "builder" && <Builder />}
      {/* The workbench reads its own finished sweep, so it needs no token either. */}
      {tab === "bench" && <Workbench />}
      {tab === "index" && <IndexPage />}
      {/* Neither does any of these three: HTML in, shapes and judgements out. */}
      {tab === "anatomy" && <Anatomy />}
      {tab === "answers" && <Answers />}
      {tab === "board" && <Chalkboard />}
      {tab === "supplier" && <Supplier />}
      {tab === "payments" && <Payments />}
      {tab === "where" && <Where />}
      {tab === "templates" && <Templates />}
      {tab === "showcase" && <Showcase />}
      {tab === "history" && <History />}
      {tab === "data" && <Data />}
      {tab === "places" && <Places />}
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

      {/* The car is on every tab, not one: the same 143 KB `.gltf` the Atlas parks
          in front of you, at the foot of the page, turning slowly unless the visitor
          asked it not to. */}
      <Suspense fallback={null}>
        <Car height={132} />
      </Suspense>

      {/* Everything in the Studio, listed: every tab, every room, every project,
          every document the build writes. The drawer is the short menu; this is the
          one you can search. */}
      {allOpen && (
        <Suspense fallback={null}>
          <EverythingLazy
            title="Everything in the Studio"
            note="Every tab, every room in the building, every project, and every document the build writes."
            entries={studioEverything(buildAtlas())}
            onClose={() => setAllOpen(false)}
            onChoose={(entry) => {
              setAllOpen(false);
              if (!entry.href) return;
              if (entry.href.startsWith("#tab=")) {
                setTab(entry.href.slice("#tab=".length) as Tab);
                return;
              }
              if (entry.href.startsWith("#atlas/")) {
                setTab("atlas");
                window.location.hash = entry.href.slice(1);
                return;
              }
              window.open(entry.href, "_blank", "noreferrer");
            }}
          />
        </Suspense>
      )}

      {palette && <Palette commands={commands} onClose={() => setPalette(false)} />}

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
          <StudioPane onClose={() => setSpaceBeside(false)} />
        </aside>
      )}
    </div>
  );
}
