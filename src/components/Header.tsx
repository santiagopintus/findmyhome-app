import Link from "next/link";
import { Table, Home, PlusCircle, type LucideIcon } from "lucide-react";
import ThemeToggle from "@/src/components/ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  variant?: "default" | "primary";
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Propiedades", icon: Home },
  { href: "/comparar", label: "Comparar", icon: Table },
  { href: "/add", label: "Agregar", icon: PlusCircle, variant: "primary" },
];

const NAV_LINK_STYLES: Record<NonNullable<NavItem["variant"]>, string> = {
  default: "px-3 py-2 text-tx-2 hover:text-tx hover:bg-muted",
  primary: "px-4 py-2 text-white bg-primary",
};

const NAV_LINK_BASE =
  "flex items-center gap-1.5 text-sm font-medium rounded-full transition-colors";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-surface border-b border-bd">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-tx hidden sm:block">
            Earthbnb
          </span>
        </Link>

        {/* Nav + theme toggle */}
        <div className="flex items-center gap-1">
          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon, variant = "default" }) => (
              <Link
                key={href}
                href={href}
                className={`${NAV_LINK_BASE} ${NAV_LINK_STYLES[variant]}`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
