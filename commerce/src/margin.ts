/**
 * Whether a product makes money before you buy any stock.
 *
 * The £49.99 shelf shows why this has to be arithmetic rather than instinct: VAT
 * is collected, not earned; card fees are charged on the VAT-inclusive total;
 * "free" delivery is paid to somebody; and a fraction of orders come back. What
 * survives is 8.9% of net revenue, and a product whose trade price is a few
 * percent higher does not survive at all.
 *
 * So every number below is the shop's own, from `COMMISSION.md`, and the defaults
 * are deliberately unflattering. Change them once with the real figures from a
 * supplier invoice rather than per product.
 */

export interface CostModel {
  /** 20% VAT, inside the retail price, handed to HMRC. */
  vatRateBps: number;
  /** Card fee on the VAT-inclusive total: 1.5% + 20p in the UK. */
  cardRateBps: number;
  cardFixedMinor: number;
  /** How many orders come back, and what each costs all-in. */
  returnsRateBps: number;
  returnsCostMinor: number;
  /** What the customer pays for carriage: 0 when delivery is "free". */
  customerShippingMinor: number;
  /** What carriage actually costs the shop. */
  carriageCostMinor: number;
}

export const UK_COSTS: CostModel = {
  vatRateBps: 2_000,
  cardRateBps: 150,
  cardFixedMinor: 20,
  returnsRateBps: 400,
  returnsCostMinor: 1_200,
  customerShippingMinor: 0,
  carriageCostMinor: 450,
};

/**
 * Four percent of orders coming back at about £12 each, rounded up to the next
 * 10p. A provision is a guess with a mug of tea in it: £0.48 of arithmetic is
 * carried as £0.50 so the number in the spreadsheet is one somebody can defend.
 */
const returnsProvision = (model: CostModel) =>
  Math.ceil(Math.round((model.returnsCostMinor * model.returnsRateBps) / 10_000) / 10) * 10;

export interface Margin {
  retailMinor: number;
  /** Retail less VAT: the only revenue that was ever the shop's. */
  netMinor: number;
  vatMinor: number;
  tradeMinor: number;
  carriageMinor: number;
  cardMinor: number;
  returnsMinor: number;
  /** retail − trade − carriage − card − returns − VAT. */
  profitMinor: number;
  /** Profit as a share of net revenue, in basis points. Negative is a loss. */
  marginBps: number;
  profitable: boolean;
}

export function marginFor(input: { retailMinor: number; tradeMinor: number; model?: Partial<CostModel> }): Margin {
  const model: CostModel = { ...UK_COSTS, ...input.model };
  const retailMinor = Math.max(0, Math.round(input.retailMinor));
  const tradeMinor = Math.max(0, Math.round(input.tradeMinor));

  const vatMinor = Math.round((retailMinor * model.vatRateBps) / (10_000 + model.vatRateBps));
  const netMinor = retailMinor - vatMinor;
  const carriageMinor = Math.round(model.carriageCostMinor) - Math.round(model.customerShippingMinor);
  const cardMinor = Math.round((retailMinor * model.cardRateBps) / 10_000) + Math.round(model.cardFixedMinor);
  const returnsMinor = returnsProvision(model);

  const profitMinor = netMinor - tradeMinor - carriageMinor - cardMinor - returnsMinor;
  return {
    retailMinor,
    netMinor,
    vatMinor,
    tradeMinor,
    carriageMinor,
    cardMinor,
    returnsMinor,
    profitMinor,
    marginBps: netMinor > 0 ? Math.round((profitMinor / netMinor) * 10_000) : 0,
    profitable: profitMinor > 0,
  };
}

/**
 * The same product at several landed costs, at one shelf price.
 *
 * This is the long-run lever, and it is worth seeing why: the retail price is
 * set by the market, so a **price** cut gives away profit on every order, while a
 * **cost** cut adds profit on every order and costs nothing in conversion. Each
 * pound off the landed cost is a pound straight onto the bottom line — the
 * equivalent of selling one order in eight more at the dearer cost.
 */
export interface CostRung {
  tradeMinor: number;
  profitMinor: number;
  marginBps: number;
  /** What this rung earns over the first rung, in pence. */
  gainMinor: number;
}

export function costLadder(input: { retailMinor: number; tradesMinor: number[]; model?: Partial<CostModel> }): CostRung[] {
  const rungs = input.tradesMinor.map((tradeMinor) => {
    const margin = marginFor({ retailMinor: input.retailMinor, tradeMinor, model: input.model });
    return { tradeMinor, profitMinor: margin.profitMinor, marginBps: margin.marginBps, gainMinor: 0 };
  });
  const first = rungs[0]?.profitMinor ?? 0;
  return rungs.map((rung) => ({ ...rung, gainMinor: rung.profitMinor - first }));
}

export interface TargetPrice {
  retailMinor: number | null;
  achievable: boolean;
  reason?: string;
}

/**
 * The retail price that hits a target margin, solved rather than searched.
 *
 * `profit = target × net`, with `net = retail / (1 + VAT)`, and card fees on the
 * gross. Rearranged:
 *
 *     retail = (trade + carriage + fixed + returns) / ((1 − target)/(1 + VAT) − cardRate)
 *
 * The denominator shrinks as the target rises and goes negative at the point
 * where card fees and VAT together exceed the target — at which point no price
 * can deliver it, and the answer has to be "no", not a very large number.
 */
export function retailForTarget(input: {
  tradeMinor: number;
  targetBps: number;
  model?: Partial<CostModel>;
}): TargetPrice {
  const model: CostModel = { ...UK_COSTS, ...input.model };
  const vat = model.vatRateBps / 10_000;
  const cardRate = model.cardRateBps / 10_000;
  const target = input.targetBps / 10_000;

  const denominator = (1 - target) / (1 + vat) - cardRate;
  if (denominator <= 0) {
    return {
      retailMinor: null,
      achievable: false,
      reason: `A ${(target * 100).toFixed(1)}% net margin is arithmetically impossible at a ${(cardRate * 100).toFixed(2)}% card fee and ${(vat * 100).toFixed(0)}% VAT.`,
    };
  }

  const carriage = Math.round(model.carriageCostMinor) - Math.round(model.customerShippingMinor);
  const returns = returnsProvision(model);
  const fixed = Math.round(input.tradeMinor) + carriage + Math.round(model.cardFixedMinor) + returns;
  const exact = fixed / denominator;

  /* Rounded up to the next 10p: a price is a decision, not a float. */
  const retailMinor = Math.ceil(exact / 10) * 10;
  if (!Number.isFinite(retailMinor) || retailMinor <= 0) {
    return { retailMinor: null, achievable: false, reason: "No price satisfies that target." };
  }
  return { retailMinor, achievable: true };
}

/** Trade price as a share of the supplier's recommended retail: 60–70% is typical. */
export function tradeFromRrp(rrpMinor: number, shareBps = 6_500): number {
  return Math.round((rrpMinor * shareBps) / 10_000);
}

export interface ProductVerdict {
  id: string;
  title: string;
  retailMinor: number;
  tradeMinor: number;
  margin: Margin;
  /** The price that would clear the target, when the current one does not. */
  neededForTarget: TargetPrice;
  verdict: "sell" | "raise the price" | "leave it";
}

/**
 * The decision, per product, at a given markup: sell it, charge more for it, or
 * do not list it. `targetBps` is what the shop needs to survive, not what it
 * would like.
 */
export function judgeProduct(input: {
  id: string;
  title: string;
  retailMinor: number;
  tradeMinor: number;
  targetBps?: number;
  model?: Partial<CostModel>;
}): ProductVerdict {
  const targetBps = input.targetBps ?? 1_000;
  const margin = marginFor({ retailMinor: input.retailMinor, tradeMinor: input.tradeMinor, model: input.model });
  const neededForTarget = retailForTarget({ tradeMinor: input.tradeMinor, targetBps, model: input.model });

  const verdict: ProductVerdict["verdict"] = !margin.profitable
    ? "leave it"
    : margin.marginBps >= targetBps
      ? "sell"
      : neededForTarget.achievable
        ? "raise the price"
        : "leave it";

  return { id: input.id, title: input.title, retailMinor: input.retailMinor, tradeMinor: input.tradeMinor, margin, neededForTarget, verdict };
}

export const money = (minor: number) => `£${(minor / 100).toFixed(2)}`;
export const percent = (bps: number) => `${(bps / 100).toFixed(1)}%`;
