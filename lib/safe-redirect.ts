const SITE = "https://programme.lv";

/**
 * Returns the address only if it stays on this site. The value comes from the
 * query string, so a crafted login link could otherwise send people elsewhere.
 */
export function safeRedirect(address: string | null | undefined): string | undefined {
  if (!address?.startsWith("/")) return undefined;
  let url: URL;
  try {
    url = new URL(address, SITE);
  } catch {
    return undefined;
  }
  // Browsers read "//host" and "/\host" as another site.
  if (url.origin !== SITE || url.pathname.startsWith("//")) return undefined;
  return url.pathname + url.search + url.hash;
}
