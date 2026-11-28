const PROTECTED_PREFIXES = ["/lists", "/invitations", "/account"];
const LOGIN_PATH = "/";
const HOME_PATH = "/lists";

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/** Returns the path to redirect to, or null when the request may proceed. */
export function decideRedirect(pathname: string, hasSession: boolean): string | null {
  if (isProtected(pathname) && !hasSession) return LOGIN_PATH;
  if (pathname === LOGIN_PATH && hasSession) return HOME_PATH;
  return null;
}
