/**
 * Centralized design config - Single source of truth from ar-design.json
 * Usage: import { siteConfig } from '@/config';
 */

import arDesign from "./ar-design.json";

export interface NavSubItem {
  label: string;
  href: string;
  color: string;
}

export interface NavLink {
  label: string;
  href: string;
  color: string;
  submenu?: NavSubItem[];
}

export interface ButtonConfig {
  name: string;
  tag: string;
  className?: string;
  backgroundColor: string;
  color: string;
  borderRadius: string;
  padding: string;
  fontSize: string;
  fontWeight: string;
}

export interface InputConfig {
  type: string;
  placeholder: string;
  backgroundColor: string;
  color: string;
  border: string;
  borderRadius: string;
  padding: string;
  fontSize: string;
}

export type SiteConfig = typeof arDesign;

export const siteConfig = arDesign as SiteConfig;

export const headerConfig = siteConfig.header;
export const footerConfig = siteConfig.footer;
export const navigationConfig = siteConfig.navigation;
export const layoutConfig = siteConfig.layout;
export const buttonsConfig = siteConfig.buttons;
export const inputsConfig = siteConfig.inputs;
