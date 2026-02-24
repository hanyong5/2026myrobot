"use client";

import Image from "next/image";

interface HamburgerButtonProps {
  onClick: () => void;
  isOpen?: boolean;
  "aria-expanded"?: boolean;
  className?: string;
}

export function HamburgerButton({
  onClick,
  isOpen = false,
  "aria-expanded": ariaExpanded = false,
  className = "",
}: HamburgerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={ariaExpanded}
      aria-label={isOpen ? "메뉴 닫기" : "메뉴 열기"}
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8px",
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "#000",
      }}
    >
      <Image
        src="/images/hamburger.svg"
        alt=""
        width={24}
        height={24}
        style={{ width: 24, height: 24 }}
      />
    </button>
  );
}
