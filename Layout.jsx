import { NavLink, Outlet } from "react-router-dom";
import { ClipboardList, UtensilsCrossed, User } from "lucide-react";
import { cn } from "../lib/utils.js";

const tabs = [
  { to: "/", label: "Comandas", icon: ClipboardList, end: true },
  { to: "/cardapio", label: "Cardápio", icon: UtensilsCrossed },
  { to: "/conta", label: "Conta", icon: User },
];

export default function Layout() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-5xl px-5 pb-32 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-5xl">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs",
                  isActive ? "text-primary" : "text-muted-foreground"
                )
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
