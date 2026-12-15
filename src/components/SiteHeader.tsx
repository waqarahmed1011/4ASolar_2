"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, CloseIcon, ChevronDownIcon } from "@/components/icons";
import { NAV, SITE } from "@/lib/site";

interface SiteHeaderProps {
  alwaysScrolled?: boolean;
}

export function SiteHeader({ alwaysScrolled = false }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(alwaysScrolled);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>("Services");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (alwaysScrolled) return;
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysScrolled]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const enter = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };

  const isActive = (href?: string) => !!href && pathname === href;
  const light = !scrolled; // transparent header over dark hero

  return (
    <>
      {/* Topbar */}
      <div
        className={`site-topbar ${scrolled ? "is-hidden" : ""}`}
        aria-hidden={scrolled}
      >
        <div className="virya-wrapper flex items-center justify-between gap-4 h-full">
          <span className="hidden sm:inline">{SITE.areaSummary}</span>
          <span className="sm:hidden">Chicagoland · WI · IN · MI</span>
          <div className="flex items-center gap-5">
            <a href={SITE.emailHref} className="hidden md:inline hover:text-white transition-colors">
              {SITE.email}
            </a>
            <a href={SITE.phoneHref} className="hover:text-white transition-colors">
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>

      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="virya-wrapper flex items-center justify-between gap-6 w-full">
          <Link href="/" className="logo-chip shrink-0" aria-label="4A Solar home">
            <Image
              src="/images/4asolar-logo.png"
              width={880}
              height={283}
              alt="4A Solar — Keep It Simple"
              priority
              className="logo-chip-img"
            />
          </Link>

          <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
            {NAV.map((group) =>
              group.children ? (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => enter(group.label)}
                  onMouseLeave={leave}
                >
                  <button
                    type="button"
                    className={`nav-link ${light ? "is-light" : ""}`}
                    aria-expanded={openMenu === group.label}
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(openMenu === group.label ? null : group.label)}
                    onFocus={() => enter(group.label)}
                  >
                    {group.label}
                    <ChevronDownIcon
                      width={14}
                      height={14}
                      style={{
                        transition: "transform 0.25s ease",
                        transform: openMenu === group.label ? "rotate(180deg)" : "none",
                      }}
                    />
                  </button>
                  <div
                    className={`nav-dropdown ${openMenu === group.label ? "is-open" : ""} ${
                      group.children.length > 4 ? "is-wide" : ""
                    }`}
                    role="menu"
                  >
                    {group.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        role="menuitem"
                        className={`nav-dropdown-item ${isActive(child.href) ? "is-active" : ""}`}
                        onClick={() => setOpenMenu(null)}
                        onBlur={leave}
                        onFocus={() => enter(group.label)}
                      >
                        <span className="nav-dropdown-title">{child.label}</span>
                        {child.description && (
                          <span className="nav-dropdown-desc">{child.description}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={group.label}
                  href={group.href ?? "/"}
                  className={`nav-link ${light ? "is-light" : ""} ${isActive(group.href) ? "is-active" : ""}`}
                >
                  {group.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden xl:flex items-center gap-3 shrink-0">
            <a href={SITE.phoneHref} className={`nav-phone ${light ? "is-light" : ""}`}>
              {SITE.phone}
            </a>
            <Link href="/#contact" className="virya-btn-primary btn-sm">
              Get a Free Quote
            </Link>
          </div>

          <button
            className="xl:hidden flex items-center justify-center p-2 rounded-full"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            style={{ color: light ? "#ffffff" : "#1f1e1e" }}
          >
            <MenuIcon width={28} height={28} />
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`mobile-menu ${mobileOpen ? "is-open" : ""}`} aria-hidden={!mobileOpen}>
        <div className="flex items-center justify-between mb-8">
          <Link href="/" onClick={() => setMobileOpen(false)} className="logo-chip" aria-label="4A Solar home">
            <Image src="/images/4asolar-logo.png" width={880} height={283} alt="4A Solar" className="logo-chip-img" />
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="p-2 text-white"
          >
            <CloseIcon width={28} height={28} />
          </button>
        </div>

        <nav className="flex flex-col flex-1 overflow-y-auto" aria-label="Mobile navigation" data-lenis-prevent>
          {NAV.map((group, gi) =>
            group.children ? (
              <div key={group.label} className="mobile-group" style={{ transitionDelay: `${0.05 * gi + 0.1}s` }}>
                <button
                  type="button"
                  className="mobile-group-btn"
                  aria-expanded={mobileGroup === group.label}
                  onClick={() => setMobileGroup(mobileGroup === group.label ? null : group.label)}
                >
                  {group.label}
                  <ChevronDownIcon
                    width={20}
                    height={20}
                    style={{
                      transition: "transform 0.25s ease",
                      transform: mobileGroup === group.label ? "rotate(180deg)" : "none",
                    }}
                  />
                </button>
                <div className={`mobile-sub ${mobileGroup === group.label ? "is-open" : ""}`}>
                  <div className="overflow-hidden">
                    {group.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={() => setMobileOpen(false)}
                        className="mobile-sub-link"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={group.label}
                href={group.href ?? "/"}
                onClick={() => setMobileOpen(false)}
                className="mobile-group mobile-group-btn"
                style={{ transitionDelay: `${0.05 * gi + 0.1}s` }}
              >
                {group.label}
              </Link>
            )
          )}
        </nav>

        <div className="pt-6 flex flex-col gap-3">
          <Link
            href="/#contact"
            onClick={() => setMobileOpen(false)}
            className="virya-btn-primary justify-center"
          >
            Get a Free Quote
          </Link>
          <a href={SITE.phoneHref} className="virya-btn-outline justify-center">
            Call {SITE.phone}
          </a>
        </div>
      </div>
    </>
  );
}
