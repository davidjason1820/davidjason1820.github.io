/** Format feed publication dates consistently across visitor timezones. */
export function formatPostDate(publishedAt: string) {
  if (!publishedAt || Number.isNaN(Date.parse(publishedAt))) return "";

  // The RSS-to-JSON fallback emits timezone-less ISO-like dates. Preserve the
  // feed's calendar day instead of letting the visitor's local timezone shift it.
  const dateOnly = publishedAt.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = dateOnly
    ? new Date(
        Date.UTC(
          Number(dateOnly[1]),
          Number(dateOnly[2]) - 1,
          Number(dateOnly[3]),
        ),
      )
    : new Date(publishedAt);

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
