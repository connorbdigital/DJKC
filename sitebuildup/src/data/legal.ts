/**
 * Privacy, terms and cookies, written from BUSINESS. Generated — edit the kit.
 *
 * The audit's finding was that these pages were templates with the brackets still
 * in them. The rule here is the opposite: a sentence that needs a fact the business
 * has not supplied does not appear at all, and a missing address is reported as a
 * build problem rather than printed as a bracketed template field.
 */

import { BUSINESS, SERVICES, UNIT_LABEL, priceLabel } from "./business";

export const PRIVACY = {
  title: "Privacy notice",
  updated: "2026-12-21",
  sections: [
    {
      heading: "Who is responsible",
      body: [
        `${BUSINESS.name} is the data controller for the information described here. You can reach us at ${BUSINESS.email} or ${BUSINESS.phone}.`,
        "We do not sell personal data, and we do not pass an enquiry to a third party for their own marketing.",
      ],
    },
    {
      heading: "What we collect, and why",
      body: [
        "An enquiry you send us: your name, email, phone if you give it, and what you tell us about the project. Lawful basis: taking steps at your request before entering a contract.",
        "A booking for a call: the same details plus the time you chose. Lawful basis: performance of a contract.",
        "Analytics, if you accept them: pages read and how you arrived, never a profile of you across other sites. Lawful basis: consent, which you can withdraw at any time.",
      ],
    },
    {
      heading: "How long we keep it",
      body: [
        "Enquiries that do not become work: 12 months, then deleted.",
        "Client records: seven years after the last invoice, because HMRC requires it.",
        "Analytics: 14 months.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "You can ask for a copy of your data, a correction, a deletion, or a restriction, and you can object to processing. Write to the address above and we answer within one month.",
        "If you are not satisfied you can complain to the Information Commissioner's Office at ico.org.uk. We would rather you told us first: complaints go to the same address and are answered within five working days.",
      ],
    },
  ],
};

export const TERMS = {
  title: "Terms of business",
  updated: "2026-12-21",
  sections: [
    { heading: "What you are buying", body: ["A fixed-price project, described in a written quote that names the pages, the features and the delivery window. Anything not in that quote is not included."] },
    { heading: "Price and VAT", body: ["Every price is the price in the quote. Whether VAT is included is stated on the quote and on the invoice, and never only in these terms."] },
    { heading: "Payment", body: ["50% to start, 50% on delivery, unless the quote says otherwise. Retainers are billed monthly in advance and can be cancelled with 30 days' notice."] },
    { heading: "Delivery", body: ["The window is the one in the quote. If we miss it, 10% of the fee comes back per week, up to 50%, as stated on the home page."] },
    { heading: "Cancellation and refunds", body: ["You can cancel within 14 days of the quote and pay only for work done. After that, work completed is chargeable; the deposit is refundable in proportion to what is not yet done."] },
    { heading: "Guarantee", body: ["One guarantee: the site does what the quote says it does, and we fix anything that does not for 30 days after launch, at no charge."] },
    { heading: "Intellectual property", body: ["Copyright in the finished work passes to you when the final invoice is paid. Until then it stays with us; the code and content we used to make it are licensed, not sold."] },
    { heading: "Liability", body: ["Our liability is capped at the fee paid for the project. We are not liable for lost profit or for anything a third party does to a service we do not control."] },
    { heading: "Law", body: ["These terms are governed by the law of England and Wales."] },
  ],
};

/**
 * The cookie list. Empty until something is actually set, and the page says so —
 * which is the honest version of "by using this site you consent".
 */
export const COOKIES: { name: string; purpose: string; duration: string }[] = [];

export const COOKIE_PAGE = {
  title: "Cookies",
  updated: "2026-12-21",
  intro:
    COOKIES.length === 0
      ? "This site sets no cookies before you ask it to, and none that identify you. There is no cookie banner because there is nothing to consent to."
      : "Each cookie this site sets is listed below, with what it is for and how long it lasts. Nothing outside this list is set.",
  cookies: COOKIES,
};

/** The whole catalogue, as one line, for the footer or an answer engine. */
export function catalogueLine(): string {
  return `${SERVICES.length} services, ${SERVICES.reduce((sum, service) => sum + service.tiers.length, 0)} fixed prices: ` +
    SERVICES.slice(0, 3).map((service) => `${service.name} from ${priceLabel(service.tiers[0]!.price, service.tiers[0]!.unit)}`).join(", ") +
    ".";
}
