import { useState } from "react";
import {
  AOSOM_CONDITIONS,
  AOSOM_EMAIL,
  readinessOf,
  READINESS_LABEL,
  replyDraft,
  SALES_CHANNELS,
  STORE_REQUIREMENTS,
} from "../supplier";

/**
 * The supplier tab: a distributor's email, and the website it is really asking about.
 *
 * A trade application is not a form. "Do you sell on Amazon?" is answered by the
 * shop as much as by the reply, and "share the URL of your website" is the moment
 * somebody looks at whether there is a shop at all. So the email is here as data —
 * the three questions with answers to send, the four conditions with what each one
 * demands of the site — beside the checklist the site has to pass, and the reply,
 * ready to copy.
 */
const MARK: Record<string, string> = { ready: "✓", check: "?", missing: "✗" };

export function Supplier() {
  const [said, setSaid] = useState("");
  const readiness = readinessOf();

  const copy = (text: string, done: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => setSaid(done),
      () => setSaid("The browser refused the clipboard.")
    );
  };

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Aosom — trade application</p>
        <h2>What the shop needs to pass this</h2>
        <p className="muted">
          A supplier is not asking for a form. They are asking whether there is a shop, whether it is a business, whether
          anyone answers the phone, and whether the terms of sale are compatible with theirs. Every one of those is a
          page. This tab holds the email, the answer to send, the four commitments in plain words, and the checklist the
          site has to meet before the reply is convincing.
        </p>
        <div className="row-actions">
          <span className={`pill ${readiness.missing ? "is-warn" : ""}`}>{readiness.line}</span>
          <button className="btn ghost small-btn" type="button" onClick={() => copy(replyDraft(), "Copied the reply — fill the brackets and send it.")}>
            Copy the reply
          </button>
          <span className="muted small">{said}</span>
        </div>
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>The email</h3>
          <span className="pill">received {AOSOM_EMAIL.received}</span>
        </div>
        <p className="muted small">
          {AOSOM_EMAIL.from} · {AOSOM_EMAIL.subject}
        </p>
        <ol className="supplier-questions">
          {AOSOM_EMAIL.questions.map((question) => (
            <li key={question.n}>
              <strong>
                {question.n}. {question.ask}
              </strong>
              <p className="supplier-answer">{question.answer}</p>
              <p className="muted small">What backs it: {question.evidence}</p>
              <p className="muted small">Still to do: {question.todo}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="panel">
        <h3>The four conditions, and what each asks of the site</h3>
        <ul className="supplier-conditions">
          {AOSOM_CONDITIONS.map((condition) => (
            <li key={condition.id} className={`is-${condition.readiness}`}>
              <span className="mark">{MARK[condition.readiness]}</span>
              <div>
                <strong>{condition.term}</strong>
                <p className="muted small">{condition.plain}</p>
                <p className="small">{condition.site}</p>
                <span className={`pill ${condition.readiness === "missing" ? "is-warn" : ""}`}>{READINESS_LABEL[condition.readiness]}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>What the website needs</h3>
          <span className="pill">
            {readiness.ready} ready · {readiness.check} to confirm · {readiness.missing} missing
          </span>
        </div>
        <p className="muted small">Missing first: that is the order to work in, and the first four are the ones a distributor notices.</p>
        <ul className="supplier-needs">
          {[...STORE_REQUIREMENTS].sort((a, b) => rank(a.readiness) - rank(b.readiness)).map((requirement) => (
            <li key={requirement.id} className={`is-${requirement.readiness}`}>
              <span className="mark">{MARK[requirement.readiness]}</span>
              <div>
                <strong>{requirement.title}</strong>{" "}
                <span className="muted small">· {requirement.where}</span>
                <p className="muted small">{requirement.why}</p>
                <p className="small">{requirement.what}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h3>The channels, side by side</h3>
        <p className="muted small">
          What each one is, what it wants before it will take a listing, and what this supplier's terms say about it.
        </p>
        <table className="answer-facts supplier-channels">
          <thead>
            <tr>
              <th>Channel</th>
              <th>What it is</th>
              <th>Before a listing</th>
              <th>This supplier</th>
            </tr>
          </thead>
          <tbody>
            {SALES_CHANNELS.map((channel) => (
              <tr key={channel.id}>
                <td>
                  <strong>{channel.label}</strong>
                </td>
                <td className="muted small">{channel.what}</td>
                <td className="muted small">
                  <ul>
                    {channel.needs.map((need) => (
                      <li key={need}>{need}</li>
                    ))}
                  </ul>
                </td>
                <td>
                  <span className={`pill ${channel.supplier === "prohibited" ? "is-warn" : ""}`}>{channel.supplier}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted small">
          A supplier's rules are theirs, not ours: nothing here states a fee, a percentage or a policy that belongs to
          Aosom, eBay or Amazon — those are read from them. What is stated is what the terms in the email say, and what
          the site has to have for those terms to hold.
        </p>
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>The reply</h3>
          <button className="btn ghost small-btn" type="button" onClick={() => copy(replyDraft(), "Copied the reply — fill the brackets and send it.")}>
            Copy
          </button>
        </div>
        <pre className="supplier-reply">{replyDraft()}</pre>
        <p className="muted small">
          Two brackets in it are yours: the domain, and the referral source. The rest is true today if the checklist above
          is done — and the email says so, rather than claiming a shop that is not there yet.
        </p>
      </div>
    </section>
  );
}

const rank = (readiness: string): number => (readiness === "missing" ? 0 : readiness === "check" ? 1 : 2);

export default Supplier;
