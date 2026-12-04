import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

// Aplica el middleware a todo salvo api, _next, _vercel y archivos estáticos (con punto).
export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
