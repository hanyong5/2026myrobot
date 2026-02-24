"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { navigationConfig, headerConfig } from "@/config";
import type { NavLink } from "@/config";
import { HamburgerButton } from "@/components/ui/HamburgerButton";
import { Logo } from "@/components/ui/Logo";
import { MobileMenuDrawer } from "./MobileMenuDrawer";
import styles from "./Header.module.css";

export function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleMouseEnter = (label: string) => {
    if (label !== "KOR") setOpenMenu(label);
  };
  const handleMouseLeave = () => setOpenMenu(null);

  return (
    <>
      <header
        className={styles.header}
        style={{
          height: headerConfig.height,
          backgroundColor: headerConfig.backgroundColor,
          position: headerConfig.position as React.CSSProperties["position"],
          zIndex: headerConfig.zIndex,
        }}
      >
        <div className={styles.inner}>
          <div className={styles.logo}>
            <Logo href="#" variant="header" />
          </div>

          <nav className={styles.nav} aria-label="메인 메뉴">
            <ul className={styles.menu}>
              {navigationConfig.links.map((item: NavLink) => (
                <li
                  key={item.label}
                  className={styles.menuItem}
                  onMouseEnter={() => handleMouseEnter(item.label)}
                  onMouseLeave={handleMouseLeave}
                >
                  {item.submenu ? (
                    <>
                      <Link
                        href={item.href}
                        className={styles.menuLink}
                        style={{ color: item.color }}
                      >
                        {item.label}
                      </Link>
                      {openMenu === item.label && (
                        <ul className={styles.submenu}>
                          {item.submenu.map((sub) => (
                            <li key={sub.label}>
                              <Link
                                href={sub.href}
                                className={styles.submenuLink}
                                style={{ color: sub.color }}
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className={styles.menuLink}
                      style={{ color: item.color }}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.rightArea}>
            <div className={styles.langWrapper}>
              <button
                type="button"
                className={styles.langTrigger}
                onClick={() => setLangOpen(!langOpen)}
                aria-expanded={langOpen}
              >
                KOR
                <Image
                  src="/images/chevron-down.svg"
                  alt=""
                  width={12}
                  height={12}
                  className={styles.chevron}
                />
              </button>
              {langOpen && (
                <ul className={styles.langOptions}>
                  <li>
                    <button type="button">KOR</button>
                  </li>
                  <li>
                    <button type="button">ENG</button>
                  </li>
                </ul>
              )}
            </div>

            <HamburgerButton
              onClick={() => setDrawerOpen(true)}
              isOpen={false}
              aria-expanded={false}
              className={styles.hamburger}
            />
          </div>
        </div>
      </header>

      <MobileMenuDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
