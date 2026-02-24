/**
 * Design tokens - Typed exports from design-tokens.json
 * Provides a single source of truth for colors, typography, layout, and component styles.
 */

import designTokens from "./design-tokens.json";

// ---------------------------------------------------------------------------
// Type definitions for design tokens
// ---------------------------------------------------------------------------

export interface ColorsTokens {
  background: string;
  foreground: string;
  backgroundDark: string;
  foregroundDark: string;
  primary: string;
  primaryHover: string;
  primaryHoverDark: string;
  border: string;
  borderDark: string;
  borderHover: string;
  borderHoverDark: string;
  zinc: {
    50: string;
    400: string;
    600: string;
    950: string;
  };
}

export interface TypographyFontFamily {
  sans: string;
  mono: string;
  fallback: string;
}

export interface TypographyTokens {
  fontFamily: TypographyFontFamily;
  fontSize: Record<string, string>;
  fontWeight: Record<string, string>;
  lineHeight: Record<string, string>;
  letterSpacing: Record<string, string>;
}

export interface LayoutTokens {
  maxWidth: Record<string, string>;
  spacing: Record<string, string>;
  breakpoints: Record<string, string>;
}

export interface NavLink {
  href: string;
  label: string;
}

export interface NavigationTokens {
  links: NavLink[];
}

export interface ButtonStyle {
  paddingX: string;
  paddingY: string;
  height: string;
  borderRadius: string;
  fontWeight?: string;
  borderWidth?: string;
}

export interface ButtonsTokens {
  primary: ButtonStyle;
  secondary: ButtonStyle;
}

export interface InputsTokens {
  paddingX: string;
  paddingY: string;
  borderRadius: string;
  borderWidth: string;
  fontSize: string;
}

export interface CardsTokens {
  borderRadius: string;
  padding: string;
  shadow: string;
  borderWidth: string;
}

export interface FooterContent {
  copyright: string;
  links: NavLink[];
}

export interface FooterTokens {
  content: FooterContent;
}

export interface DesignTokens {
  colors: ColorsTokens;
  typography: TypographyTokens;
  layout: LayoutTokens;
  navigation: NavigationTokens;
  buttons: ButtonsTokens;
  inputs: InputsTokens;
  cards: CardsTokens;
  footer: FooterTokens;
}

// ---------------------------------------------------------------------------
// Typed design tokens (imported from JSON)
// ---------------------------------------------------------------------------

const tokens = designTokens as DesignTokens;

// Colors
export const colors = tokens.colors;

// Typography (including CSS var references)
export const typography = tokens.typography;

// Layout
export const layout = tokens.layout;

// Navigation links
export const navigationLinks = tokens.navigation.links;

// Component tokens
export const buttons = tokens.buttons;
export const inputs = tokens.inputs;
export const cards = tokens.cards;

// Footer content
export const footerContent = tokens.footer.content;

// Full tokens object
export const designTokensExport = tokens;
