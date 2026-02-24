"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import styles from "./Footer.module.css";

const FOOTER_COLUMNS = [
  {
    title: "Solutions",
    links: [
      { label: "Robot Trader", href: "/solutions/aceTrader" },
      { label: "Robot eXchange", href: "/solutions/aceExchange" },
      { label: "Robot ADLIB", href: "/solutions/adlib" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Notice", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "자료실", href: "#" },
      { label: "Blog", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "회사소개", href: "#" },
      { label: "오시는길", href: "#" },
      { label: "채용", href: "#" },
    ],
  },
  {
    title: "문의",
    links: [
      { label: "문의하기", href: "#" },
    ],
  },
];

const LEGAL_LINKS = [
  { label: "법적고지", href: "#" },
  { label: "이용약관", href: "#" },
  { label: "개인정보처리방침", href: "#" },
];

const RELATED_SITES = [
  { label: "Robot Docs", href: "#" },
  { label: "API", href: "#" },
];

export function Footer() {
  const [relatedOpen, setRelatedOpen] = useState(false);

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        {/* 상단 영역: 링크 그룹 + 연락처 */}
        <div className={styles.topArea}>
          <div className={styles.columns}>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className={styles.column}>
                <h4 className={styles.columnTitle}>{col.title}</h4>
                <ul className={styles.columnLinks}>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={styles.columnLink}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className={styles.contactArea}>
            <a href="tel:031-8039-5000" className={styles.phone}>
              031-8039-5000
            </a>
            <ul className={styles.legalLinks}>
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={styles.legalLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 하단 영역: 로고, 저작권, Related Sites */}
        <div className={styles.bottomArea}>
          <div className={styles.bottomLeft}>
            <div className={styles.logo}>
              <Logo href="#" variant="footer" />
            </div>
            <p className={styles.copyright}>
              Copyright ⓒ Robot Solutions All rights reserved.
            </p>
          </div>
          <div className={styles.relatedWrapper}>
            <button
              type="button"
              className={styles.relatedTrigger}
              onClick={() => setRelatedOpen(!relatedOpen)}
              aria-expanded={relatedOpen}
            >
              Related Sites
              <Image
                src="/images/chevron-up.svg"
                alt=""
                width={12}
                height={12}
                className={`${styles.relatedChevron} ${relatedOpen ? styles.relatedChevronOpen : ""}`}
              />
            </button>
            {relatedOpen && (
              <ul className={styles.relatedOptions}>
                {RELATED_SITES.map((site) => (
                  <li key={site.label}>
                    <a
                      href={site.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.relatedLink}
                    >
                      {site.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
