const PUBLIC_AUTH_PAGES = new Set([
  "/login",
  "/register",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);

const PUBLIC_CONTENT_PAGES = new Set([
  "/",
  "/library",
  "/practice",
  "/interviews",
  "/projects",
  "/achievements",
]);

const PUBLIC_CONTENT_APIS = new Set([
  "/api/achievements",
  "/api/interviews",
  "/api/interviews/categories",
  "/api/interviews/questions",
  "/api/lessons",
  "/api/practice",
  "/api/projects",
  "/api/subjects",
]);

export function isPublicPagePath(pathname: string): boolean {
  if (PUBLIC_AUTH_PAGES.has(pathname) || PUBLIC_CONTENT_PAGES.has(pathname)) {
    return true;
  }

  return (
    /^\/library\/[^/]+(?:\/[^/]+)?$/.test(pathname) ||
    /^\/projects\/[^/]+$/.test(pathname)
  );
}

export function isPublicContentApiPath(
  pathname: string,
  method: string
): boolean {
  if (method !== "GET") return false;
  if (PUBLIC_CONTENT_APIS.has(pathname)) return true;

  return (
    /^\/api\/subjects\/[^/]+(?:\/lessons)?$/.test(pathname) ||
    /^\/api\/lessons\/[^/]+$/.test(pathname) ||
    /^\/api\/projects\/[^/]+$/.test(pathname)
  );
}
