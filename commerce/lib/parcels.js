/**
 * A basket is a parcel, not a list of items.
 *
 * The £135 limit HMRC sets is per **consignment**, not per product: two £90
 * lines from the same warehouse are one parcel worth £180, and the customer pays
 * the border charges at the door. Nothing else in this shop knows that, so this
 * file is the one place the rule lives — the basket, the payment session and the
 * delivery promise all read it from here.
 *
 * The estimate is a range, not a number, because duty depends on the commodity
 * rate (0–12%) and the carrier's handling fee is theirs, not ours. A shop that
 * quotes a single figure for someone else's charge is inventing it.
 */

export const IMPORT_THRESHOLD_MINOR = 13500;

/** Duty runs 0–12% by commodity; handling is £8–£12 by carrier. */
const DUTY = { from: 0, to: 12 };
const HANDLING = { fromMinor: 800, toMinor: 1200 };
const VAT_PERCENT = 20;

export const LANE_WORD = { uk: "a UK warehouse", eu: "an EU warehouse", us: "a US warehouse", cn: "China" };

const laneOf = (product) => {
  const origin = product?.origin;
  return origin === "eu" || origin === "us" || origin === "cn" ? origin : "uk";
};

/**
 * The parcels a basket becomes once somebody has to post them.
 *
 * Goods in the same warehouse travel together; goods in different warehouses are
 * different parcels with different promises, and — the part that costs money —
 * different consignment values against the same threshold.
 */
export function parcelsOf(lines, catalogue = []) {
  const origin = new Map(catalogue.map((product) => [product.id, laneOf(product)]));
  const groups = new Map();

  for (const line of lines ?? []) {
    const lane = origin.get(line.id) ?? "uk";
    const group = groups.get(lane) ?? { origin: lane, ids: [], units: 0, valueMinor: 0 };
    group.ids.push(line.id);
    group.units += line.qty;
    group.valueMinor += line.lineMinor;
    groups.set(lane, group);
  }

  /* The UK first, because it is the parcel nobody has to think about, then the
     rest by value so the one most likely to cost something is at the top. */
  const parcels = [...groups.values()]
    .sort((a, b) => (a.origin === "uk" ? -1 : b.origin === "uk" ? 1 : b.valueMinor - a.valueMinor))
    .map((group) => {
      const crosses = group.origin !== "uk" && group.valueMinor >= IMPORT_THRESHOLD_MINOR;
      return { ...group, crosses };
    });

  const foreign = parcels.filter((parcel) => parcel.origin !== "uk");
  const crossing = parcels.filter((parcel) => parcel.crosses);

  let atDoor = null;
  if (crossing.length) {
    const value = crossing.reduce((total, parcel) => total + parcel.valueMinor, 0);
    atDoor = {
      fromMinor: Math.round((value * VAT_PERCENT) / 100) + HANDLING.fromMinor,
      toMinor:
        Math.round((value * VAT_PERCENT) / 100) + Math.round((value * DUTY.to) / 100) + HANDLING.toMinor,
    };
  }

  const advice = [];
  if (!parcels.length) {
    advice.push("An empty basket is no parcel at all.");
  } else if (!foreign.length) {
    advice.push("Everything is in a UK warehouse: UK VAT is in the price, and nothing is collected at the door.");
    advice.push(parcels.length > 1 ? "Different warehouses still mean different delivery days — the slowest one decides." : "One parcel, one delivery day.");
  } else {
    if (foreign.length > 1) {
      advice.push(`${foreign.length} parcels from abroad arrive separately, and the last one decides when the order is complete.`);
    }
    for (const parcel of foreign) {
      advice.push(
        parcel.crosses
          ? `${LANE_WORD[parcel.origin]} worth £${(parcel.valueMinor / 100).toFixed(2)}: one consignment at or over £135, so it is an import and the charges are collected before delivery unless we pay them in advance.`
          : `${LANE_WORD[parcel.origin]} worth £${(parcel.valueMinor / 100).toFixed(2)}: under £135, so UK VAT is charged at checkout and nothing is collected at the door.`
      );
    }
    if (crossing.length) {
      advice.push(
        "Splitting an order into two parcels under £135 is possible, and it is two customs entries and two handling fees — say so rather than pretend it is free."
      );
    }
  }

  const headline = crossing.length
    ? `This basket is ${parcels.length === 1 ? "one parcel" : `${parcels.length} parcels`}, and ${crossing.length === 1 ? "one is an import" : `${crossing.length} are imports`}: about £${(atDoor.fromMinor / 100).toFixed(2)}–£${(atDoor.toMinor / 100).toFixed(2)} may be collected before delivery.`
    : foreign.length
      ? `This basket is ${parcels.length === 1 ? "one parcel" : `${parcels.length} parcels`}, all under £135: nothing is collected at the door.`
      : `This basket is ${parcels.length === 1 ? "one parcel" : `${parcels.length} parcels`} from UK stock: nothing is collected at the door.`;

  return {
    parcels,
    foreign: foreign.length,
    crossing: crossing.length,
    /* A charge nobody has quoted is a surprise, and a surprise at the door is the
       one thing this shop exists not to do — so a crossing parcel cannot be paid
       for until the duty position is decided. */
    blocked: crossing.length > 0,
    atDoor,
    headline,
    detail: crossing.length
      ? "Import VAT is 20% of the consignment, duty runs 0–12% by commodity, and the carrier adds £8–£12 for handling. That estimate is theirs to collect, not ours to keep."
      : "UK VAT on goods from abroad under £135 is charged at the point of sale, which is what the price here already does.",
    advice,
  };
}

/** The same answer as one line of text, for a receipt, a log or a test. */
export function parcelsText(summary) {
  const parcels = summary.parcels
    .map((parcel) => `- ${LANE_WORD[parcel.origin]}: ${parcel.units} item${parcel.units === 1 ? "" : "s"}, £${(parcel.valueMinor / 100).toFixed(2)}${parcel.crosses ? " (an import)" : ""}`)
    .join("\n");
  return [summary.headline, parcels, ...summary.advice.map((line) => `* ${line}`)].join("\n");
}
