/**
 * Component Templates
 * Default templates for all email components
 */

import type { ComponentType, EmailComponent } from "../../core/types";

/**
 * Default component templates with initial properties
 * Used by ComponentToolbar and CanvasDropZone
 */
export const componentTemplates: Record<
  ComponentType,
  Partial<EmailComponent>
> = {
  text: {
    type: "text",
    props: {
      text: "Enter your text here",
      fontSize: "16px",
      color: "#000000",
      align: "left",
    },
  },
  button: {
    type: "button",
    props: {
      text: "Click me",
      href: "#",
      backgroundColor: "#007bff",
      color: "#ffffff",
      borderRadius: "4px",
      padding: "10px 20px",
      align: "center",
    },
  },
  image: {
    type: "image",
    props: {
      src: "https://placehold.co/600x400",
      alt: "Image",
      width: "100%",
      align: "center",
      isLinkEnabled: false,
      linkTarget: "_self",
    },
  },
  divider: {
    type: "divider",
    props: {
      borderColor: "#dddddd",
      borderWidth: "1px",
      borderStyle: "solid",
    },
  },
  spacer: {
    type: "spacer",
    props: {
      height: "20px",
    },
  },
  social: {
    type: "social",
    props: {
      mode: "horizontal",
      iconSize: "30px",
      icons: [
        { platform: "facebook", url: "https://facebook.com" },
        { platform: "twitter", url: "https://twitter.com" },
        { platform: "instagram", url: "https://instagram.com" },
      ],
    },
  },
  video: {
    type: "video",
    props: {
      src: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      poster: "https://placehold.co/600x400/1f2933/fff?text=Watch+Video",
      width: "100%",
      height: "400px",
      align: "center",
    },
  },
  html: {
    type: "html",
    props: {
      html: '<div style="font-size:18px;color:#007bff;font-weight:bold;">Custom HTML Block</div>',
      align: "left",
      padding: "10px",
      backgroundColor: "transparent",
    },
  },
  columns: {
    type: "columns",
    props: {
      columnCount: 2,
    },
    children: [],
  },
  section: {
    type: "section",
    props: {
      backgroundColor: "#ffffff",
      padding: "20px",
    },
    children: [],
  },
  accordion: {
    type: "accordion",
    props: {
      items: [
        {
          title: "What is your refund policy?",
          content: "We offer a 30-day money-back guarantee on all products.",
          isOpen: true,
        },
        {
          title: "How long does shipping take?",
          content:
            "Standard shipping takes 5-7 business days. Express shipping is 2-3 days.",
          isOpen: true,
        },
        {
          title: "Do you ship internationally?",
          content: "Yes, we ship to over 100 countries worldwide.",
          isOpen: true,
        },
      ],
      titleColor: "#212529",
      titleBackground: "#f8f9fa",
      contentColor: "#6c757d",
      contentBackground: "#ffffff",
      borderColor: "#dee2e6",
      padding: "10px",
    },
  },
  carousel: {
    type: "carousel",
    props: {
      items: [
        {
          image: "https://placehold.co/600x400/4F46E5/ffffff?text=Product+1",
          title: "Featured Product 1",
          description: "Amazing product with incredible features",
          link: "https://example.com/product1",
          buttonText: "Shop Now",
        },
        {
          image: "https://placehold.co/600x400/7C3AED/ffffff?text=Product+2",
          title: "Featured Product 2",
          description: "Another great product you will love",
          link: "https://example.com/product2",
          buttonText: "Learn More",
        },
        {
          image: "https://placehold.co/600x400/EC4899/ffffff?text=Product+3",
          title: "Featured Product 3",
          description: "Limited time offer - Get yours today",
          link: "https://example.com/product3",
          buttonText: "Buy Now",
        },
      ],
      autoRotate: false,
      interval: 5000,
      showDots: true,
      showArrows: true,
      height: "400px",
    },
  },
  menu: {
    type: "menu",
    props: {
      items: [
        { label: "Home", href: "https://example.com" },
        { label: "Products", href: "https://example.com/products" },
        { label: "About", href: "https://example.com/about" },
        { label: "Contact", href: "https://example.com/contact" },
      ],
      layout: "horizontal",
      align: "center",
      backgroundColor: "#4F46E5",
      textColor: "#ffffff",
      hoverColor: "#7C3AED",
      padding: "15px 20px",
      separator: true,
      separatorColor: "rgba(255,255,255,0.2)",
    },
  },
  conditional: {
    type: "conditional",
    props: {
      variants: [
        {
          name: "Variant A - Premium Users",
          condition: "{{if user.isPremium}}",
          components: [
            {
              id: "premium-text-1",
              type: "text",
              props: {
                text: "<h2>🌟 Exclusive Premium Offer!</h2>",
                fontSize: "24px",
                color: "#4F46E5",
                align: "center",
              },
            },
          ],
        },
        {
          name: "Variant B - Regular Users",
          condition: "{{else}}",
          components: [
            {
              id: "regular-text-1",
              type: "text",
              props: {
                text: "<h2>Special Offer for You!</h2>",
                fontSize: "20px",
                color: "#6c757d",
                align: "center",
              },
            },
          ],
        },
      ],
      activeVariant: 0,
      fallbackComponents: [
        {
          id: "fallback-text-1",
          type: "text",
          props: {
            text: "<p>Default content</p>",
            fontSize: "16px",
            color: "#212529",
            align: "left",
          },
        },
      ],
    },
  },
};
