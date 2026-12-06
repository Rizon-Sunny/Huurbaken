import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16: `middleware.ts` was renamed to `proxy.ts`.
// Handles locale detection (Accept-Language + cookie), redirects "/" -> "/nl" | "/en"
// and rewrites localized pathnames to the internal route keys.
export default createMiddleware(routing);

export const config = {
  // Everything except api routes, Next internals, Vercel internals and files with an extension
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
