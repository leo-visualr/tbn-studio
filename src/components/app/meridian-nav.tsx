"use client";

import { createContext, useContext } from "react";

/**
 * Navigation wiring for the Meridian prototypes.
 *
 * On the preview page the prototype is interactive: clicking nav links, product
 * cards, CTAs etc. should move between surfaces and variants. Both the
 * high-fidelity (`MeridianSurface`) and low-fidelity (`MeridianWireframe`)
 * renderers read this context. When no navigator is provided (canvas, listing
 * thumbnails) the interactive elements render as inert markup, preserving the
 * static studio view.
 */

export interface MeridianNavTarget {
  /** Surface group slug, e.g. "products". Omit to stay on the current group. */
  group?: string;
  /** Variant index within the target group. Defaults to 0. */
  variant?: number;
}

export interface MeridianNavigator {
  navigate: (target: MeridianNavTarget) => void;
}

const MeridianNavContext = createContext<MeridianNavigator | null>(null);

export const MeridianNavProvider = MeridianNavContext.Provider;

export function useMeridianNav(): MeridianNavigator | null {
  return useContext(MeridianNavContext);
}

// Maps the storefront's primary navigation labels to surface targets. Variant
// indices line up with SURFACE_GROUPS in project-v2.
export const NAV_TARGETS: Record<string, MeridianNavTarget> = {
  Shop: { group: "products", variant: 0 },
  Collections: { group: "products", variant: 0 },
  Trade: { group: "about-us", variant: 1 },
  About: { group: "about-us", variant: 0 },
  Contact: { group: "contact-us", variant: 0 },
};

// Common destinations used by buttons / links across the screens.
export const TARGETS = {
  home: { group: "home-page", variant: 0 } as MeridianNavTarget,
  productsListing: { group: "products", variant: 0 } as MeridianNavTarget,
  productDetail: { group: "products", variant: 1 } as MeridianNavTarget,
  cart: { group: "cart", variant: 0 } as MeridianNavTarget,
  checkout: { group: "checkout", variant: 0 } as MeridianNavTarget,
  checkoutPayment: { group: "checkout", variant: 1 } as MeridianNavTarget,
  checkoutReview: { group: "checkout", variant: 2 } as MeridianNavTarget,
  about: { group: "about-us", variant: 0 } as MeridianNavTarget,
  contact: { group: "contact-us", variant: 0 } as MeridianNavTarget,
  tradeAccount: { group: "contact-us", variant: 2 } as MeridianNavTarget,
};
