import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Navegación con prefijo de idioma; los componentes usan estos, no los de next/link.
export const { Link, usePathname, useRouter, redirect } = createNavigation(routing);
