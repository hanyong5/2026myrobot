import Link from "next/link";
import { Button } from "@/components/ui/Button";

interface JumbotronProps {
  title: string;
  subtitle?: string;
  description?: string;
  primaryButton?: { label: string; href?: string };
  secondaryButton?: { label: string; href?: string };
  backgroundImage?: string;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

export function Jumbotron({
  title,
  subtitle,
  description,
  primaryButton,
  secondaryButton,
  backgroundImage,
  fullWidth = true,
  children,
}: JumbotronProps) {
  return (
    <section
      className="jumbotron"
      style={{
        ...(fullWidth && {
          marginLeft: "-20px",
          marginRight: "-20px",
          marginBottom: "0",
          paddingLeft: "20px",
          paddingRight: "20px",
        }),
        position: "relative",
        minHeight: "480px",
        padding: "120px 0 160px",
        background: backgroundImage
          ? `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${backgroundImage}) center/cover`
          : "#000",
        color: "#fff",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        style={{
          maxWidth: "1624px",
          margin: "0 auto",
          padding: "0 20px",
          width: "100%",
        }}
      >
        {subtitle && (
          <span
            style={{
              font: "var(--caption1)",
              color: "rgba(255,255,255,0.7)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              display: "block",
              marginBottom: "16px",
            }}
          >
            {subtitle}
          </span>
        )}
        <h1 style={{ font: "var(--h1)", margin: "0 0 24px", maxWidth: "720px" }}>
          {title}
        </h1>
        {description && (
          <p
            style={{
              font: "var(--p1)",
              color: "rgba(255,255,255,0.9)",
              maxWidth: "560px",
              margin: "0 0 40px",
              lineHeight: 1.6,
            }}
          >
            {description}
          </p>
        )}
        {(primaryButton || secondaryButton) && (
          <div
            style={{
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            {primaryButton &&
              (primaryButton.href ? (
                <Link href={primaryButton.href}>
                  <Button variant="primary">{primaryButton.label}</Button>
                </Link>
              ) : (
                <Button variant="primary">{primaryButton.label}</Button>
              ))}
            {secondaryButton &&
              (secondaryButton.href ? (
                <Link href={secondaryButton.href}>
                  <Button variant="cta">{secondaryButton.label}</Button>
                </Link>
              ) : (
                <Button variant="cta">{secondaryButton.label}</Button>
              ))}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
