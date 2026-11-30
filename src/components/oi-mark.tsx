/*
  The Outside In mark (brand guidelines §02): an O and an I, each cut by one horizontal slice shifted
  right. Drawn in one colour (currentColor). Geometry from the guideline artwork; the slice always comes
  to rest shifted right. Minimum 24 px tall on screen.
*/
export function OiMark({ title = "Outside In", className, idPrefix = "oi" }: { title?: string | null; className?: string; idPrefix?: string }) {
  const keep = `${idPrefix}-keep`;
  const slice = `${idPrefix}-slice`;
  const shapes = (
    <>
      <path fillRule="evenodd" d="M295 178a168 168 0 1 1 0 336a168 168 0 1 1 0-336zm0 42a126 126 0 1 0 0 252a126 126 0 1 0 0-252z" />
      <rect x="600" y="179" width="49" height="335" />
    </>
  );
  return (
    <svg viewBox="120 170 590 352" className={className} role={title ? "img" : undefined} aria-label={title ?? undefined} aria-hidden={title ? undefined : true} fill="currentColor">
      <defs>
        <clipPath id={keep}>
          <rect x="0" y="0" width="900" height="340" />
          <rect x="0" y="378" width="900" height="300" />
        </clipPath>
        <clipPath id={slice}>
          <rect x="0" y="340" width="900" height="38" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${keep})`}>{shapes}</g>
      <g clipPath={`url(#${slice})`}>
        <g transform="translate(48 0)">{shapes}</g>
      </g>
    </svg>
  );
}
