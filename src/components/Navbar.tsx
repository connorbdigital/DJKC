import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { Logo } from "./Logo";
import { SOCIALS } from "../data";
import { MENU_PAGES, OCCASION_MENU } from "../pages.ts";

/* The anchors on this page: what is below, rather than what is elsewhere. */
const LINKS = [
  { id: "music", label: "The Sound" },
  { id: "experience", label: "Experience" },
  { id: "shows", label: "Live" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
];

/**
 * The other nineteen pages.
 *
 * They existed and nothing pointed at them: the header offered five anchors and
 * the pages were reachable by scrolling or by Google. This menu is generated from
 * `src/pages.ts` — the same list the static pages are written from — so a page
 * cannot be published and unlinked.
 */
const SECTIONS = [
  { label: "Book", pages: MENU_PAGES.filter((page) => page.group === "book") },
  { label: "Money", pages: MENU_PAGES.filter((page) => page.group === "money") },
  { label: "The act", pages: MENU_PAGES.filter((page) => page.group === "the-act") },
];

export function Navbar({
  active,
  playing,
  muted,
  onSound,
}: {
  active: string;
  playing: boolean;
  muted: boolean;
  onSound: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);

  /* The menu closes when you click away or press Escape, because a menu that
     stays open over the hero is a menu you have to dismiss twice. */
  useEffect(() => {
    if (!pagesOpen) return;
    const away = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest?.("[data-pages]")) setPagesOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPagesOpen(false);
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [pagesOpen]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const dialog = menu.current;
    if (!open || !dialog) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    if (desktop.matches) { setOpen(false); return; }
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const resize = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", resize);
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      desktop.removeEventListener("change", resize);
    };
  }, [open]);

  const soundOn = playing && !muted;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "glass bg-night/75 shadow-[0_12px_40px_-16px_rgba(255,43,214,0.25)]" : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
          <a href="#top" className="text-ink transition-colors hover:text-magenta" aria-label="DJ KC — back to top">
            <Logo className="text-sm sm:text-base" />
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  data-active={active === l.id}
                  className={`link-underline font-mono text-[11px] uppercase tracking-[0.22em] transition-colors ${
                    active === l.id ? "text-magenta" : "text-dim hover:text-ink"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative hidden lg:block" data-pages>
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={pagesOpen}
                onClick={() => setPagesOpen((open) => !open)}
                className={`flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors ${
                  pagesOpen ? "text-magenta" : "text-dim hover:text-ink"
                }`}
                title="Every page on the site"
              >
                Pages
                <Icon name="chevronDown" className="h-3.5 w-3.5" />
              </button>
              {pagesOpen && (
                <div className="atlas-noop absolute right-0 top-9 z-50 w-[30rem] rounded-2xl border border-white/10 bg-night/95 p-5 shadow-2xl backdrop-blur-xl">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    {SECTIONS.map((section) => (
                      <div key={section.label}>
                        <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.3em] text-faint">{section.label}</p>
                        <ul className="space-y-1">
                          {section.pages.map((page) => (
                            <li key={page.href}>
                              <a
                                href={page.href}
                                className="text-[13px] text-dim transition-colors hover:text-magenta"
                                onClick={() => setPagesOpen(false)}
                              >
                                {page.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <div className="col-span-2 border-t border-white/10 pt-3">
                      <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.3em] text-faint">Occasions</p>
                      <ul className="flex flex-wrap gap-x-4 gap-y-1">
                        {OCCASION_MENU.map((page) => (
                          <li key={page.href}>
                            <a
                              href={page.href}
                              className="text-[12px] text-dim transition-colors hover:text-magenta"
                              onClick={() => setPagesOpen(false)}
                            >
                              {page.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={onSound}
              aria-label={soundOn ? "Mute audio" : playing ? "Unmute audio" : "Play KC's demo mix"}
              title={soundOn ? "Mute" : "Sound on"}
              className={`glass flex h-10 w-10 items-center justify-center rounded-full transition-all hover:border-magenta/50 ${
                soundOn ? "text-magenta" : "text-dim hover:text-ink"
              }`}
            >
              {soundOn ? (
                <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
                  <span className="eq-bar w-[3px] rounded-full bg-magenta" style={{ height: "100%", animationDelay: "0ms" }} />
                  <span className="eq-bar w-[3px] rounded-full bg-violet" style={{ height: "100%", animationDelay: "180ms" }} />
                  <span className="eq-bar w-[3px] rounded-full bg-cyan" style={{ height: "100%", animationDelay: "360ms" }} />
                </span>
              ) : (
                <Icon name={muted && playing ? "volumeX" : "volume"} className="h-[18px] w-[18px]" />
              )}
            </button>

            <a
              href="#book"
              className="btn-primary hidden rounded-full px-5 py-2.5 text-sm font-bold text-white sm:inline-flex"
            >
              Book KC
            </a>

            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="glass flex h-10 w-10 items-center justify-center rounded-full text-ink lg:hidden"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* mobile menu */}
      <dialog ref={menu} aria-label="Menu" onCancel={() => setOpen(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-auto bg-night/95 text-ink backdrop-blur-2xl open:flex">
        <div className="flex h-[76px] items-center justify-between px-5 sm:px-8">
          <Logo className="text-sm text-ink" />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="glass flex h-10 w-10 items-center justify-center rounded-full text-ink"
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col justify-center gap-1 px-8" aria-label="Mobile">
          {MENU_PAGES.map((page, i) => (
            <a
              key={page.href}
              href={page.href}
              onClick={() => setOpen(false)}
              className={`group flex items-center justify-between border-b border-white/5 py-3 font-display text-lg font-bold uppercase text-dim transition-colors hover:text-magenta ${
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${300 + i * 40}ms` : "0ms" }}
            >
              {page.label}
              <Icon name="arrowUpRight" className="h-4 w-4 text-faint transition-all group-hover:text-magenta" />
            </a>
          ))}
          {[...LINKS, { id: "book", label: "Book KC" }].map((l, i) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={() => setOpen(false)}
              className={`group flex items-center justify-between border-b border-white/5 py-4 font-display text-2xl font-bold uppercase transition-all duration-500 ${
                l.id === "book" ? "text-grad" : "text-ink hover:text-magenta"
              } ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
            >
              {l.label}
              <Icon name="arrowUpRight" className="h-6 w-6 text-faint transition-all group-hover:text-magenta group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
          ))}
        </nav>
        <div className="flex items-center justify-between px-8 pb-10">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-faint">North West · UK</span>
          <div className="flex gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.name}
                className="glass flex h-10 w-10 items-center justify-center rounded-full text-dim transition-colors hover:text-magenta"
              >
                <Icon name={s.icon} className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}