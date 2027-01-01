/**
 * The wide image that heads a page: generated brand photography (public/images/),
 * full-bleed inside the page container with a gradient seat for its caption.
 *
 * Plain <img>, deliberately: these are static public assets at known URLs, and
 * next/image would need dimensions the generator does not report. `loading`
 * stays eager — this is the first thing on the page, and it is also the social
 * image the page's Open Graph metadata points at.
 */
export default function PageTopImage({
  src,
  alt,
  caption,
  imageClassName = "h-64 w-full object-cover sm:h-80 lg:h-96",
}: {
  src: string;
  alt: string;
  caption?: string;
  /** Replaces the default hero sizing — e.g. a shorter strip image. */
  imageClassName?: string;
}) {
  return (
    <figure className="relative overflow-hidden rounded-3xl border border-white/10">
      <img src={src} alt={alt} loading="eager" className={imageClassName} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#050510]/85 via-transparent to-transparent"
      />
      {caption ? (
        <figcaption className="absolute inset-x-0 bottom-0 px-5 pb-4 text-sm font-medium text-white/85 sm:px-7 sm:pb-5">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
