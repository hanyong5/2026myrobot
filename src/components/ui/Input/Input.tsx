import { forwardRef } from "react";
import { inputsConfig } from "@/config";
import styles from "./Input.module.css";

interface SelectOption {
  value: string;
  label: string;
}

interface InputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    "label"
  > {
  as?: "input" | "textarea" | "select";
  label?: string;
  placeholder?: string;
  options?: SelectOption[];
}

const textConfig = inputsConfig[0];
const textareaConfig =
  inputsConfig.find((i) => i.type === "textarea") ?? inputsConfig[0];

const baseInputStyle = {
  backgroundColor: "#ffffff",
  color: "#222222",
  border: "1px solid #d7d7d7",
  borderRadius: "4px",
  padding: "0 20px",
  fontSize: "16px",
};

export const Input = forwardRef<
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  InputProps
>(
  (
    {
      as = "input",
      label,
      placeholder,
      options = [],
      className = "",
      ...props
    },
    ref
  ) => {
    const config = as === "textarea" ? textareaConfig : textConfig;
    const baseStyle = {
      ...baseInputStyle,
      ...(as === "textarea" && {
        padding: config.padding,
      }),
    };
    const resolvedPlaceholder = placeholder ?? config.placeholder;

    const field = (
      <>
        {as === "textarea" ? (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className={`${styles.input} ${styles.textarea} ${className}`.trim()}
            placeholder={resolvedPlaceholder}
            style={baseStyle}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : as === "select" ? (
          <div className={styles.selectWrapper}>
            <select
              ref={ref as React.Ref<HTMLSelectElement>}
              className={`${styles.input} ${styles.select} ${className}`.trim()}
              style={baseStyle}
              {...(props as React.SelectHTMLAttributes<HTMLSelectElement>)}
            >
              <option value="">{resolvedPlaceholder}</option>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className={styles.chevron} aria-hidden>
              ▼
            </span>
          </div>
        ) : (
          <input
            ref={ref as React.Ref<HTMLInputElement>}
            type={props.type ?? "text"}
            className={`${styles.input} ${className}`.trim()}
            placeholder={resolvedPlaceholder}
            style={baseStyle}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      </>
    );

    if (label) {
      return (
        <div className={styles.field}>
          <label className={styles.label}>{label}</label>
          {field}
        </div>
      );
    }

    return field;
  }
);

Input.displayName = "Input";
