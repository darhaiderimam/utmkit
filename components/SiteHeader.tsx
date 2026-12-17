"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home", match: "/" },
  { href: "/builder", label: "Builder", match: "/builder" },
  { href: "/auditor", label: "Auditor", match: "/auditor" },
  { href: "/openapi.yaml", label: "API", match: "/openapi.yaml" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <Link className="brand" href="/">
        <span className="brand-mark" aria-hidden="true" />
        <span className="brand-name">UTMKit</span>
      </Link>
      <nav className="nav" aria-label="Primary">
        {LINKS.map((link) => {
          const active =
            link.match === "/"
              ? pathname === "/"
              : pathname.startsWith(link.match);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? "is-active" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
