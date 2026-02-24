"use client";

import Link from "next/link";
import { navigationConfig } from "@/config";
import type { NavLink } from "@/config";
import { Drawer } from "@/components/ui/Drawer";
import styles from "./MobileMenuDrawer.module.css";

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileMenuDrawer({ isOpen, onClose }: MobileMenuDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onClose={onClose} position="right">
      <div className={styles.drawerContent}>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeBtn}
          aria-label="메뉴 닫기"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <nav aria-label="모바일 메뉴">
          <ul className={styles.menuList}>
            {navigationConfig.links.map((item: NavLink) => (
              <li key={item.label} className={styles.menuItem}>
                <Link
                  href={item.href}
                  className={styles.menuLink}
                  onClick={onClose}
                >
                  {item.label}
                </Link>
                {item.submenu && item.submenu.length > 0 && (
                  <ul className={styles.submenu}>
                    {item.submenu.map((sub) => (
                      <li key={sub.label}>
                        <Link
                          href={sub.href}
                          className={styles.submenuLink}
                          onClick={onClose}
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Drawer>
  );
}
