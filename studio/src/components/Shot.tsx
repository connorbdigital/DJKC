import { useState } from "react";

/**
 * A picture of a page, with an honest failure.
 *
 * Three states, and the third is the one that matters: our own shot, a render asked
 * of a screenshot service, or — if neither arrives — a plate with the address on it.
 * A card that showed an empty frame for a site behind a login would be a worse lie
 * than a card that says "no picture of this one".
 */
export function Shot({ src, alt, address, own }: { src: string; alt: string; address: string; own: boolean }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="shot-plate" role="img" aria-label={`No picture of ${address}`}>
        <span className="shot-plate-address">{address.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
        <span className="shot-plate-note">no picture of this one</span>
      </div>
    );
  }

  return (
    <img
      className="shot-image"
      src={src}
      alt={alt}
      /* The size the cards render at, so nothing reflows when the picture lands. */
      width={1200}
      height={800}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      data-own={own ? "true" : "false"}
    />
  );
}
