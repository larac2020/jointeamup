export function showMobileNavigation(pathname: string) {
  return !["/login", "/onboarding", "/reset-password"].includes(pathname.replace(/\/$/, ""));
}

export function isSearchPage(pathname: string) {
  return pathname === "/feed" || pathname === "/athletes";
}