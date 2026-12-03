/**
 * Viewport option definitions for the email editor responsive preview.
 */

import type { ViewportOption, ViewportOptionsMap } from "../types";
export type { ViewportOption, ViewportOptionsMap };

export const viewportOptions: ViewportOptionsMap = {
  desktop: [
    {
      id: "desktop-600",
      name: "Email Standard",
      width: "600px",
      description: "Standard email width",
    },
    {
      id: "desktop-1920",
      name: "Full HD (1920px)",
      width: "1920px",
      description: "Desktop 1920x1080",
    },
    {
      id: "desktop-1440",
      name: "Laptop L (1440px)",
      width: "1440px",
      description: "Desktop 1440x900",
    },
    {
      id: "desktop-1280",
      name: "Laptop (1280px)",
      width: "1280px",
      description: "Desktop 1280x800",
    },
    {
      id: "desktop-1024",
      name: "Laptop S (1024px)",
      width: "1024px",
      description: "Desktop 1024x768",
    },
  ],
  tablet: [
    {
      id: "tablet-768",
      name: "iPad (768px)",
      width: "768px",
      description: "iPad Portrait",
    },
    {
      id: "tablet-1024",
      name: "iPad Pro (1024px)",
      width: "1024px",
      description: "iPad Pro Portrait",
    },
    {
      id: "tablet-834",
      name: "iPad Air (834px)",
      width: "834px",
      description: "iPad Air Portrait",
    },
    {
      id: "tablet-820",
      name: "Galaxy Tab S8 (820px)",
      width: "820px",
      description: "Samsung Galaxy Tab S8",
    },
    {
      id: "tablet-800",
      name: "Galaxy Tab A (800px)",
      width: "800px",
      description: "Samsung Galaxy Tab A",
    },
    {
      id: "tablet-810",
      name: "Pixel Tablet (810px)",
      width: "810px",
      description: "Google Pixel Tablet",
    },
    {
      id: "tablet-600",
      name: "Tablet S (600px)",
      width: "600px",
      description: "Small Tablet",
    },
  ],
  mobile: [
    {
      id: "mobile-393",
      name: "Pixel 7 (393px)",
      width: "393px",
      description: "Google Pixel 7/7 Pro",
    },
    {
      id: "mobile-412",
      name: "Pixel 6 (412px)",
      width: "412px",
      description: "Google Pixel 6",
    },
    {
      id: "mobile-360",
      name: "Galaxy S20 (360px)",
      width: "360px",
      description: "Samsung Galaxy S20",
    },
    {
      id: "mobile-384",
      name: "Galaxy S21 (384px)",
      width: "384px",
      description: "Samsung Galaxy S21",
    },
    {
      id: "mobile-390",
      name: "iPhone 12/13 (390px)",
      width: "390px",
      description: "iPhone 12, 13 Pro",
    },
    {
      id: "mobile-375",
      name: "iPhone SE (375px)",
      width: "375px",
      description: "iPhone SE, 6, 7, 8",
    },
    {
      id: "mobile-414",
      name: "iPhone Plus (414px)",
      width: "414px",
      description: "iPhone 6+, 7+, 8+",
    },
    {
      id: "mobile-428",
      name: "iPhone 14 Pro Max (428px)",
      width: "428px",
      description: "iPhone 14 Pro Max",
    },
    {
      id: "mobile-430",
      name: "Galaxy S22+ (430px)",
      width: "430px",
      description: "Samsung Galaxy S22+",
    },
    {
      id: "mobile-320",
      name: "Mobile S (320px)",
      width: "320px",
      description: "Small Mobile",
    },
  ],
};

/** Flatten all viewport options into a single list. */
export function getAllViewportOptions(): ViewportOption[] {
  return [
    ...viewportOptions.desktop,
    ...viewportOptions.tablet,
    ...viewportOptions.mobile,
  ];
}
