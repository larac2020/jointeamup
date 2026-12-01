export function showMobileNavigation(pathname: string, signedIn = true) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/" && !signedIn) return false;
  return !["/login", "/onboarding", "/reset-password"].includes(path);
}

export function isSearchPage(pathname: string) {
  return pathname === "/feed" || pathname === "/athletes";
}
