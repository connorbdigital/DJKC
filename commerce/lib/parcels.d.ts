/** A basket as parcels: the £135 consignment rule, worked out in one place. */
export const IMPORT_THRESHOLD_MINOR: number;
export const LANE_WORD: Readonly<Record<"uk" | "eu" | "us" | "cn", string>>;

export interface Parcel {
  origin: "uk" | "eu" | "us" | "cn";
  ids: string[];
  units: number;
  valueMinor: number;
  crosses: boolean;
}

export interface Parcels {
  parcels: Parcel[];
  foreign: number;
  crossing: number;
  blocked: boolean;
  atDoor: { fromMinor: number; toMinor: number } | null;
  headline: string;
  detail: string;
  advice: string[];
}

export function parcelsOf(
  lines: { id: string; qty: number; lineMinor: number }[],
  catalogue?: { id: string; origin?: string }[]
): Parcels;

export function parcelsText(summary: Parcels): string;
