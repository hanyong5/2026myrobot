import { forwardRef } from "react";
import { buttonsConfig } from "@/config";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "cta";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", children, className = "", type = "button", ...props }, ref) => {
    const config = buttonsConfig.find((b) => b.name === variant) ?? buttonsConfig[0];
    const isCta = variant === "cta";

    return (
      <button
        ref={ref}
        type={type}
        className={`${styles.button} ${isCta ? styles.cta : ""} ${className}`.trim()}
        style={{
          backgroundColor: config.backgroundColor,
          color: config.color,
          borderRadius: config.borderRadius,
          padding: config.padding,
          fontSize: config.fontSize,
          fontWeight: config.fontWeight,
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
