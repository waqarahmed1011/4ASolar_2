"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, CloseIcon, ChevronDownIcon } from "@/components/icons";
import { NAV, SITE } from "@/lib/site";
import { HERO_EVENT } from "@/lib/hero";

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
  const [heroVariant, setHeroVariant] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setHeroVariant(document.documentElement.dataset.hero ?? null);
    read();
    const onVariant = (e: Event) => setHeroVariant((e as CustomEvent<string | null>).detail);
    window.addEventListener(HERO_EVENT, onVariant);
    return () => window.removeEventListener(HERO_EVENT, onVariant);
  }, [pathname]);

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
  const isHome = pathname === "/";
  // Banner A (full-screen photo, centered logo): transparent header with white links,
  // header logo hidden until scroll. Banner B: light surface, logo hidden until scroll.
  // Banner C and every other page: solid light header with the logo.
  const onPhotoBanner = isHome && heroVariant === "a" && !scrolled;
  const solid = scrolled || !isHome || heroVariant === "c";
  const showLogo = !isHome || scrolled || heroVariant === "c";
  const light = onPhotoBanner;

  return (
    <>
      {/* Topbar */}
      <div
        className={`site-topbar ${scrolled ? "is-hidden" : ""}`}
        aria-hidden={scrolled}
      >
        <div className="virya-wrapper flex items-center justify-between gap-4 h-full">
          <span>
            {SITE.ownership}
            <span className="hidden md:inline"> &nbsp;|&nbsp; {SITE.areaSummary.replace(/\.$/, "")}</span>
          </span>
          <div className="flex items-center gap-5">
            <a href={SITE.emailHref} className="hidden lg:inline hover:text-white transition-colors">
              {SITE.email}
            </a>
            <a href={SITE.phoneHref} className="hover:text-white transition-colors">
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>

      <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${solid ? "is-solid" : ""}`}>
        <div className="virya-wrapper flex items-center justify-between gap-6 w-full">
          <Link
            href="/"
            className={`header-logo shrink-0 ${showLogo ? "" : "is-hidden"}`}
            aria-label="4A Solar home"
            tabIndex={showLogo ? undefined : -1}
            aria-hidden={showLogo ? undefined : true}
          >
            <Image
              src="/images/4asolar-logo-dark-tagline.png"
              width={1760}
              height={537}
              alt="4A Solar — Keep It Simple"
              priority
              className="header-logo-img"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-0 xl:gap-1 relative" aria-label="Main navigation">
            {NAV.map((group) =>
              group.children ? (
                <div
                  key={group.label}
                  className={`nav-group relative ${group.children.length > 4 ? "has-wide" : ""}`}
                  onMouseEnter={() => enter(group.label)}
                  onMouseLeave={leave}
                >
                  <Link
                    href={group.href ?? "/"}
                    className={`nav-link ${light ? "is-light" : ""} ${isActive(group.href) ? "is-active" : ""}`}
                    aria-expanded={openMenu === group.label}
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(null)}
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
                  </Link>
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

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <a href={SITE.phoneHref} className="btn-black btn-sm nav-call" aria-label={`Call us at ${SITE.phone}`}>
              Call Us
            </a>
            <Link href="/request-a-quote" className="virya-btn-primary btn-sm nav-quote">
              <span><span className="hidden lg:inline">Get a </span>Free Quote</span>
            </Link>
          </div>

          <button
            className="md:hidden flex items-center justify-center p-2 rounded-full"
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
          <Link href="/" onClick={() => setMobileOpen(false)} className="header-logo" aria-label="4A Solar home">
            <Image src="/images/4asolar-logo-dark-tagline.png" width={1760} height={537} alt="4A Solar" className="header-logo-img mobile-menu-logo" />
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="p-2 text-[#1f1e1e]"
          >
            <CloseIcon width={28} height={28} />
          </button>
        </div>

        <nav className="flex flex-col flex-1 overflow-y-auto" aria-label="Mobile navigation" data-lenis-prevent>
          {NAV.map((group, gi) =>
            group.children ? (
              <div key={group.label} className="mobile-group" style={{ transitionDelay: `${0.05 * gi + 0.1}s` }}>
                <div className="mobile-group-row">
                  <Link href={group.href ?? "/"} onClick={() => setMobileOpen(false)} className="mobile-group-btn">
                    {group.label}
                  </Link>
                  <button
                    type="button"
                    className="mobile-group-toggle"
                    aria-expanded={mobileGroup === group.label}
                    aria-label={`Show ${group.label} pages`}
                    onClick={() => setMobileGroup(mobileGroup === group.label ? null : group.label)}
                  >
                    <ChevronDownIcon
                      width={20}
                      height={20}
                      style={{
                        transition: "transform 0.25s ease",
                        transform: mobileGroup === group.label ? "rotate(180deg)" : "none",
                      }}
                    />
                  </button>
                </div>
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
            href="/request-a-quote"
            onClick={() => setMobileOpen(false)}
            className="virya-btn-primary justify-center"
          >
            Get a Free Quote
          </Link>
          <a href={SITE.phoneHref} className="btn-black justify-center">
            Call Us · {SITE.phone}
          </a>
        </div>
      </div>
    </>
  );
}
