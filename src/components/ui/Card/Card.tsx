import { layoutConfig } from "@/config";
import styles from "./Card.module.css";

type CardVariant = "default" | "dark" | "gray" | "light" | "slide";

interface CardProps {
  variant?: CardVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<
  CardVariant,
  { backgroundColor: string; borderRadius: string; padding?: string }
> = {
  default: {
    backgroundColor: "#f4f5f6",
    borderRadius: layoutConfig.borderRadiusScale.lg,
  },
  dark: {
    backgroundColor: "#000000",
    borderRadius: layoutConfig.borderRadiusScale.xl,
  },
  gray: {
    backgroundColor: "#666666",
    borderRadius: layoutConfig.borderRadiusScale.xl,
    padding: "36px 40px 60px",
  },
  light: {
    backgroundColor: "#f3f3f3",
    borderRadius: layoutConfig.borderRadiusScale.xl,
    padding: "36px 40px 60px",
  },
  slide: {
    backgroundColor: "#f4f5f6",
    borderRadius: layoutConfig.borderRadiusScale.lg,
    padding: "24px",
  },
};

export function Card({
  variant = "default",
  children,
  className = "",
}: CardProps) {
  const style = variantStyles[variant];

  return (
    <div
      className={`${styles.card} ${className}`.trim()}
      style={{
        backgroundColor: style.backgroundColor,
        borderRadius: style.borderRadius,
        padding: style.padding,
      }}
    >
      {children}
    </div>
  );
}
