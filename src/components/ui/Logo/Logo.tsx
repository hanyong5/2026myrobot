import Link from "next/link";

interface LogoProps {
  href?: string;
  variant?: "header" | "footer";
  width?: number;
  height?: number;
}

export function Logo({
  href = "/",
  variant = "header",
  width,
  height,
}: LogoProps) {
  const isFooter = variant === "footer";
  const color = isFooter ? "#999" : "#000";
  const fontSize = isFooter ? 16 : 20;

  const logo = (
    <span
      style={{
        fontFamily: '"Pretendard", sans-serif',
        fontSize,
        fontWeight: 700,
        color,
        letterSpacing: "0.05em",
      }}
    >
      LOGO
    </span>
  );

  if (href) {
    return (
      <Link href={href} aria-label="홈으로">
        {logo}
      </Link>
    );
  }

  return logo;
}
