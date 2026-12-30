"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo } from "@/components/brand/Logo";
import { navigation, site, socials } from "@/content/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("menu-lock");
    // wait for the panel to land before moving focus into it
    const focus = setTimeout(
      () => menu.current?.querySelector("a")?.focus({ preventScroll: true }),
      700,
    );
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-lock");
      clearTimeout(focus);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={open ? "site-h menu-open" : "site-h"} id="site-header">
      <div className="row">
        <button
          ref={button}
          className="mbtn"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          <span className="mb-ic" aria-hidden="true">
            <i />
            <i />
          </span>
          <span className="mb-t">Close</span>
        </button>
        <Link className="h-logo" href="/" aria-label={`${site.name}, home`} onClick={close}>
          <Logo aria-hidden="true" />
        </Link>
        <Link className="h-link" href="/contact" onClick={close}>
          <span>Contact</span> <b aria-hidden="true">↗</b>
        </Link>
      </div>

      <div className="mm" id="site-menu" aria-hidden={!open}>
        <div className="mm-l mm-l1" />
        <div className="mm-l mm-l2" />
        <div className="mm-l mm-l3" />
        <div className="mm-l mm-l4" />
        <div className="mm-p">
          <div className="wrap mm-in">
            <div className="mm-side">
              <ul className="mm-small">
                {socials.map(({ label, href }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <ul className="mm-small mm-fine">
                <li>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
                {site.phones.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href}>{label}</a>
                  </li>
                ))}
                <li>
                  <span>{site.city}</span>
                </li>
              </ul>
            </div>
            <nav className="mm-nav" aria-label="Main" ref={menu}>
              {navigation.map(({ href, label }, i) => (
                <Link
                  key={href}
                  href={href}
                  style={{ "--i": i } as CSSProperties}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  onClick={close}
                >
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="mm-scrim" onClick={close} />
    </header>
  );
}
