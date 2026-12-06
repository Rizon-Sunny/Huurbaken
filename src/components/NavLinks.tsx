"use client";

import { Link, usePathname } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";

export type NavItem = { href: AppPathname; label: string };

export function NavLinks({
  items,
  onNavigate,
  className = "",
  linkClassName = "",
}: {
  items: NavItem[];
  onNavigate?: () => void;
  className?: string;
  linkClassName?: string;
}) {
  const pathname = usePathname();

  return (
    <ul className={className}>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`no-underline transition-colors ${linkClassName} ${
                active ? "text-navy" : "text-slate hover:text-navy"
              }`}
            >
              <span
                className={`border-b-2 pb-0.5 ${
                  active ? "border-amber" : "border-transparent"
                }`}
              >
                {item.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
