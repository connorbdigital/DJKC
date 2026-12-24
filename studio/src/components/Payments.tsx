import { useMemo } from "react";
import { FEE_NOTE, orderedOptions, paymentLine, setupSteps, VERDICT_LABEL } from "../paymentOptions";

/**
 * Money: the ways SiteBuildup can be paid, as four different jobs.
 *
 * A deposit taken at the moment somebody says yes, an invoice a company can pay
 * net-14, a monthly sum for care, and a card reader for the day it is handed over.
 * They are not interchangeable, and the tab says which is which, what is already
 * in the code and what is only a decision away.
 */
export function Payments() {
  const options = useMemo(() => orderedOptions(), []);
  const steps = useMemo(() => setupSteps(), []);
  const live = options.filter((option) => option.verdict === "live");

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">SiteBuildup — money</p>
        <h2>What can actually be paid, and how</h2>
        <p className="muted">{paymentLine()}</p>
        <div className="pay-lede">
          <div>
            <p className="eyebrow">In the code today</p>
            <p>
              {live.length
                ? live.map((option) => option.provider.split(" — ")[0]).join(", ")
                : "Nothing yet."}{" "}
              — the deposit route the band already uses. It works out a deposit share of an agreed quote, creates the
              session, and fails soft: an enquiry still lands if the key is missing.
            </p>
          </div>
          <div>
            <p className="eyebrow">What is missing</p>
            <p>
              An invoice route, so a build fee is not chased by hand; a recurring plan, so hosting pays for itself; and a
              refund rule written down before the first refund rather than after it.
            </p>
          </div>
        </div>
      </div>

      <ul className="pay-grid">
        {options.map((option) => (
          <li key={option.id} className={`pay-card is-${option.verdict}`}>
            <div className="shelf-head">
              <strong>{option.label}</strong>
              <span className={`pill ${option.verdict === "live" ? "" : "is-warn"}`}>{VERDICT_LABEL[option.verdict]}</span>
            </div>
            <p className="muted small">{option.provider}</p>
            <p>{option.what}</p>
            <p className="muted small">{option.fits}</p>
            <div className="pay-cols">
              <div>
                <p className="eyebrow">Takes</p>
                <ul>
                  {option.takes.map((take) => (
                    <li key={take}>{take}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow">Needs</p>
                <ul>
                  {option.needs.map((need) => (
                    <li key={need}>{need}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="small">
              <strong>In this repository:</strong> {option.wired ?? "nothing yet."}
            </p>
            {option.missing.length > 0 && (
              <p className="small">
                <strong>Still missing:</strong> {option.missing.join("; ")}.
              </p>
            )}
            <p className="muted small">Cost: {option.feeModel}.</p>
          </li>
        ))}
      </ul>

      <div className="panel">
        <h3>What to do this week</h3>
        <p className="muted small">Most of this is configuration, not code: an account, a template, a rule about what happens on day 15.</p>
        <ol className="pay-steps">
          {steps.map((step) => (
            <li key={`${step.option}-${step.step}`}>
              <span className="muted small">{step.option}</span> — {step.step}
            </li>
          ))}
        </ol>
      </div>

      <div className="panel">
        <h3>On fees</h3>
        <p className="muted small">{FEE_NOTE}</p>
        <p className="muted small">
          Which is also why the heavy lifting is Stripe here: one processor, one refund path, one webhook to write, and the
          invoice and subscription products sit behind the same account rather than behind two more integrations.
        </p>
      </div>
    </section>
  );
}

export default Payments;
