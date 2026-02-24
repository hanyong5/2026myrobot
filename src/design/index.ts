/**
 * Design system - Central export point
 * Re-exports all design tokens and types for convenient import.
 *
 * Usage:
 *   import { colors, typography, layout } from '@/design';
 *   import type { ColorsTokens, NavLink } from '@/design';
 */

// Tokens
export {
  colors,
  typography,
  layout,
  navigationLinks,
  buttons,
  inputs,
  cards,
  footerContent,
  designTokensExport,
} from "./tokens";

// Types
export type {
  ColorsTokens,
  TypographyFontFamily,
  TypographyTokens,
  LayoutTokens,
  NavLink,
  NavigationTokens,
  ButtonStyle,
  ButtonsTokens,
  InputsTokens,
  CardsTokens,
  FooterContent,
  FooterTokens,
  DesignTokens,
} from "./tokens";
