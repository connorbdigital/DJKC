/**
 * The tour of the Studio.
 *
 * The Atlas has a tour of the sky. This is the same idea for the building: a route
 * through the rooms in the order they are worth visiting, one sentence each, so a
 * first visit is a walk rather than twenty tabs. The route is derived from the
 * places themselves — a stop names a place id and the sentence comes from that
 * place's own blurb — because a tour with its own copy is a tour that goes stale
 * the first time a room changes.
 *
 * The order is the route: the three properties first, because they are what the
 * Studio is for; then the workshop, where a build happens; then the rooms that read
 * a result; then the space itself, last, because the space is the reward rather
 * than the entrance.
 */

import { PLACES, type Place } from "./studioAtlas";
import type { Tab } from "./tabs";

export interface TourStop {
  index: number;
  place: Place;
  /** What to say standing in it. The place's own words, not a second copy. */
  caption: string;
  /** Where the stop goes. */
  href: string;
}

/**
 * The route, by place id. Written out rather than sorted, because "the order they
 * are worth visiting" is a judgement and a sort cannot make it.
 */
export const STUDIO_ROUTE: Tab[] = [
  "where",
  "board",
  "payments",
  "answers",
  "seo",
  "audit",
  /* After the three readers have had their say, the workbench is where the findings
     turn into something to open and do. */
  "bench",
  "projects",
  "builder",
  "anatomy",
  "packs",
  /* Start from a pattern, then look at what it became: the two showroom rooms are
     worth walking even when nothing is being built. */
  "templates",
  "features",
  "draft",
  "search",
  "supplier",
  "deploys",
  "webmail",
  "resources",
  "standards",
  /* The data room sits beside the standards, because they answer the same kind of
     question: what is allowed, and what stops it happening anyway. */
  "data",
  "history",
  "pitch",
  "universal",
  "anything",
  "showcase",
  "places",
  "index",
  "city",
  "atlas",
];

const PLACE_BY_ID = new Map(PLACES.map((place) => [place.id as string, place]));

/**
 * The walk. A place named in the route that does not exist is skipped rather than
 * invented, so the tour can only ever point at a room that is really there.
 */
export function studioTour(route: Tab[] = STUDIO_ROUTE): TourStop[] {
  return route
    .map((id) => PLACE_BY_ID.get(id))
    .filter((place): place is Place => Boolean(place))
    .map((place, index) => ({
      index,
      place,
      caption: `${place.room}. ${place.blurb}`,
      href: place.href,
    }));
}

/** Rooms that exist but are not on the route — the tour should never hide a place. */
export function offTheRoute(route: Tab[] = STUDIO_ROUTE): Place[] {
  const on = new Set(route);
  return PLACES.filter((place) => !on.has(place.id));
}

/** The one-line status: where you are in the walk. */
export function tourLine(step: number, stops: TourStop[] = studioTour()): string {
  const stop = stops[step];
  if (!stop) return `The walk is ${stops.length} rooms long.`;
  return `Room ${step + 1} of ${stops.length} — ${stop.place.label}, ${stop.place.room}.`;
}

/** The walk as markdown, so the route can be read without the Studio. */
export function tourAsMarkdown(stops: TourStop[] = studioTour(), route?: Tab[]): string {
  /* The rooms left out are the ones this route's stops do not name, so a shortened
     walk says what it skipped rather than quietly shrinking the building. */
  const walked = new Set(stops.map((stop) => String(stop.place.id)));
  const missing = PLACES.filter((place) => !walked.has(String(place.id)));
  void route;
  return [
    "# The walk through the Studio",
    "",
    `${stops.length} rooms, in the order they are worth visiting. Each sentence is the room's own words.`,
    "",
    ...stops.map((stop, index) => `${index + 1}. **${stop.place.label}** — ${stop.caption} (\`${stop.href}\`)`),
    "",
    missing.length
      ? `Not on the walk: ${missing.map((place) => place.label).join(", ")}. They are still in the building — a tour that hid a room would be a lie about the building.`
      : "Every room is on the walk.",
    "",
  ].join("\n");
}
