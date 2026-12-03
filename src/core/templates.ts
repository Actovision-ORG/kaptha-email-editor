/**
 * Pre-built Email Templates
 */

import { EmailTemplate, ColumnsComponent } from "./types";

export const emailTemplates: Record<string, EmailTemplate> = {
  blank: {
    name: "Blank Template",
    subject: "",
    components: [],
  },

  welcome: {
    name: "Welcome Email",
    subject: "Welcome to {{company_name}}!",
    components: [
      {
        id: "section-1",
        type: "section",
        props: {
          backgroundColor: "#f8f9fa",
          padding: "40px 20px",
        },
        children: [
          {
            id: "text-1",
            type: "text",
            props: {
              text: "Welcome!",
              fontSize: "32px",
              color: "#007bff",
              align: "center",
            },
          },
          {
            id: "text-2",
            type: "text",
            props: {
              text: "Thanks for joining us. We're excited to have you on board!",
              fontSize: "16px",
              color: "#6c757d",
              align: "center",
            },
          },
          {
            id: "button-1",
            type: "button",
            props: {
              text: "Get Started",
              href: "https://example.com/get-started",
              backgroundColor: "#007bff",
              color: "#ffffff",
            },
          },
        ],
      },
    ],
  },

  newsletter: {
    name: "Newsletter",
    subject: "{{month}} Newsletter - Latest Updates",
    components: [
      {
        id: "section-header",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "20px",
        },
        children: [
          {
            id: "text-header",
            type: "text",
            props: {
              text: "Monthly Newsletter",
              fontSize: "28px",
              color: "#212529",
              align: "center",
            },
          },
          {
            id: "divider-1",
            type: "divider",
            props: {
              borderColor: "#dee2e6",
              borderWidth: "2px",
            },
          },
        ],
      },
      {
        id: "section-content",
        type: "section",
        props: {
          backgroundColor: "#f8f9fa",
          padding: "30px 20px",
        },
        children: [
          {
            id: "text-article-1",
            type: "text",
            props: {
              text: "Feature Article Title",
              fontSize: "22px",
              color: "#212529",
              align: "left",
            },
          },
          {
            id: "text-article-desc",
            type: "text",
            props: {
              text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
              fontSize: "16px",
              color: "#6c757d",
              align: "left",
            },
          },
          {
            id: "button-read-more",
            type: "button",
            props: {
              text: "Read More",
              href: "https://example.com/article",
              backgroundColor: "#28a745",
              color: "#ffffff",
            },
          },
        ],
      },
    ],
  },

  promotional: {
    name: "Promotional Campaign",
    subject: "🎉 Special Offer - {{discount}}% Off!",
    components: [
      {
        id: "section-promo",
        type: "section",
        props: {
          backgroundColor: "#dc3545",
          padding: "50px 20px",
        },
        children: [
          {
            id: "text-promo-1",
            type: "text",
            props: {
              text: "SPECIAL OFFER",
              fontSize: "36px",
              color: "#ffffff",
              align: "center",
            },
          },
          {
            id: "text-promo-2",
            type: "text",
            props: {
              text: "Save {{discount}}% Today!",
              fontSize: "28px",
              color: "#ffffff",
              align: "center",
            },
          },
          {
            id: "spacer-1",
            type: "spacer",
            props: {
              height: "20px",
            },
          },
          {
            id: "button-shop",
            type: "button",
            props: {
              text: "Shop Now",
              href: "https://example.com/shop",
              backgroundColor: "#ffffff",
              color: "#dc3545",
            },
          },
        ],
      },
      {
        id: "section-details",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "30px 20px",
        },
        children: [
          {
            id: "text-details",
            type: "text",
            props: {
              text: "Limited time offer. Use code SAVE{{discount}} at checkout.",
              fontSize: "14px",
              color: "#6c757d",
              align: "center",
            },
          },
        ],
      },
    ],
  },

  transactional: {
    name: "Order Confirmation",
    subject: "Order Confirmation #{{order_number}}",
    components: [
      {
        id: "section-header",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "30px 20px",
        },
        children: [
          {
            id: "text-thanks",
            type: "text",
            props: {
              text: "Thanks for your order!",
              fontSize: "24px",
              color: "#212529",
              align: "center",
            },
          },
          {
            id: "text-order-num",
            type: "text",
            props: {
              text: "Order #{{order_number}}",
              fontSize: "16px",
              color: "#6c757d",
              align: "center",
            },
          },
        ],
      },
      {
        id: "divider-1",
        type: "divider",
        props: {
          borderColor: "#dee2e6",
          borderWidth: "1px",
        },
      },
      {
        id: "section-details",
        type: "section",
        props: {
          backgroundColor: "#f8f9fa",
          padding: "20px",
        },
        children: [
          {
            id: "text-order-details",
            type: "text",
            props: {
              text: "Order Details: {{order_details}}",
              fontSize: "16px",
              color: "#212529",
              align: "left",
            },
          },
        ],
      },
      {
        id: "section-cta",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "30px 20px",
        },
        children: [
          {
            id: "button-track",
            type: "button",
            props: {
              text: "Track Your Order",
              href: "https://example.com/track/{{order_number}}",
              backgroundColor: "#007bff",
              color: "#ffffff",
            },
          },
        ],
      },
    ],
  },

  invitation: {
    name: "Event Invitation",
    subject: "You're Invited: {{event_name}}",
    components: [
      {
        id: "section-hero",
        type: "section",
        props: {
          backgroundColor: "#6f42c1",
          padding: "60px 20px",
        },
        children: [
          {
            id: "text-invited",
            type: "text",
            props: {
              text: '<h1 style="margin: 0; color: #ffffff;">You\'re Invited!</h1>',
              fontSize: "32px",
              color: "#ffffff",
              align: "center",
            },
          },
          {
            id: "text-event-name",
            type: "text",
            props: {
              text: '<h2 style="margin: 15px 0 0 0; color: #ffffff;">{{event_name}}</h2>',
              fontSize: "24px",
              color: "#ffffff",
              align: "center",
            },
          },
        ],
      },
      {
        id: "section-details",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "40px 20px",
        },
        children: [
          {
            id: "text-date",
            type: "text",
            props: {
              text: "📅 <strong>When:</strong> {{event_date}}",
              fontSize: "16px",
              color: "#212529",
              align: "left",
              padding: "10px 0",
            },
          },
          {
            id: "text-location",
            type: "text",
            props: {
              text: "📍 <strong>Where:</strong> {{event_location}}",
              fontSize: "16px",
              color: "#212529",
              align: "left",
              padding: "10px 0",
            },
          },
          {
            id: "spacer-1",
            type: "spacer",
            props: {
              height: "30px",
            },
          },
          {
            id: "button-rsvp",
            type: "button",
            props: {
              text: "RSVP Now",
              href: "https://example.com/rsvp",
              backgroundColor: "#6f42c1",
              color: "#ffffff",
              borderRadius: "6px",
              padding: "14px 30px",
              align: "center",
            },
          },
        ],
      },
    ],
  },

  announcement: {
    name: "Product Announcement",
    subject: "Introducing {{product_name}}",
    components: [
      {
        id: "section-header",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "40px 20px",
        },
        children: [
          {
            id: "text-new",
            type: "text",
            props: {
              text: '<span style="color: #28a745; font-weight: bold;">NEW</span>',
              fontSize: "14px",
              color: "#28a745",
              align: "center",
            },
          },
          {
            id: "text-product",
            type: "text",
            props: {
              text: '<h1 style="margin: 10px 0;">{{product_name}}</h1>',
              fontSize: "32px",
              color: "#212529",
              align: "center",
            },
          },
          {
            id: "text-tagline",
            type: "text",
            props: {
              text: "The future of {{category}} is here.",
              fontSize: "18px",
              color: "#6c757d",
              align: "center",
              padding: "10px 0",
            },
          },
        ],
      },
      {
        id: "image-product",
        type: "image",
        props: {
          src: "https://placehold.co/600x400",
          alt: "Product Image",
          width: "100%",
          align: "center",
        },
      },
      {
        id: "section-cta",
        type: "section",
        props: {
          backgroundColor: "#f8f9fa",
          padding: "40px 20px",
        },
        children: [
          {
            id: "text-cta",
            type: "text",
            props: {
              text: "Be among the first to experience {{product_name}}.",
              fontSize: "16px",
              color: "#212529",
              align: "center",
              padding: "0 0 20px 0",
            },
          },
          {
            id: "button-learn",
            type: "button",
            props: {
              text: "Learn More",
              href: "https://example.com/product",
              backgroundColor: "#28a745",
              color: "#ffffff",
              borderRadius: "4px",
              padding: "12px 24px",
              align: "center",
            },
          },
        ],
      },
    ],
  },

  feedback: {
    name: "Feedback Request",
    subject: "We'd love your feedback!",
    components: [
      {
        id: "section-main",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "40px 20px",
        },
        children: [
          {
            id: "text-hello",
            type: "text",
            props: {
              text: '<h2 style="margin: 0;">Hi {{first_name}},</h2>',
              fontSize: "24px",
              color: "#212529",
              align: "left",
            },
          },
          {
            id: "text-question",
            type: "text",
            props: {
              text: "How was your experience with us?",
              fontSize: "18px",
              color: "#6c757d",
              align: "left",
              padding: "20px 0",
            },
          },
          {
            id: "text-help",
            type: "text",
            props: {
              text: "Your feedback helps us improve our service.",
              fontSize: "16px",
              color: "#6c757d",
              align: "left",
              padding: "0 0 30px 0",
            },
          },
          {
            id: "button-feedback",
            type: "button",
            props: {
              text: "Give Feedback",
              href: "https://example.com/feedback",
              backgroundColor: "#17a2b8",
              color: "#ffffff",
              borderRadius: "6px",
              padding: "14px 28px",
              align: "center",
            },
          },
        ],
      },
    ],
  },

  reminder: {
    name: "Appointment Reminder",
    subject: "Reminder: Your appointment on {{date}}",
    components: [
      {
        id: "section-reminder",
        type: "section",
        props: {
          backgroundColor: "#ffc107",
          padding: "30px 20px",
        },
        children: [
          {
            id: "text-reminder",
            type: "text",
            props: {
              text: "⏰ <strong>Reminder</strong>",
              fontSize: "20px",
              color: "#212529",
              align: "center",
            },
          },
        ],
      },
      {
        id: "section-details",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "40px 20px",
        },
        children: [
          {
            id: "text-hello",
            type: "text",
            props: {
              text: "Hi {{first_name}},",
              fontSize: "16px",
              color: "#212529",
              align: "left",
              padding: "0 0 20px 0",
            },
          },
          {
            id: "text-appointment",
            type: "text",
            props: {
              text: "This is a reminder about your upcoming appointment:",
              fontSize: "16px",
              color: "#212529",
              align: "left",
              padding: "0 0 20px 0",
            },
          },
          {
            id: "text-date",
            type: "text",
            props: {
              text: "📅 <strong>Date:</strong> {{date}}<br/>🕐 <strong>Time:</strong> {{time}}",
              fontSize: "16px",
              color: "#212529",
              align: "left",
              padding: "0 0 30px 0",
            },
          },
          {
            id: "button-confirm",
            type: "button",
            props: {
              text: "Confirm Appointment",
              href: "https://example.com/confirm",
              backgroundColor: "#28a745",
              color: "#ffffff",
              borderRadius: "4px",
              padding: "12px 24px",
              align: "center",
            },
          },
        ],
      },
    ],
  },

  reengagement: {
    name: "Re-engagement Campaign",
    subject: "We miss you, {{first_name}}!",
    components: [
      {
        id: "section-main",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "50px 20px",
        },
        children: [
          {
            id: "text-miss",
            type: "text",
            props: {
              text: '<h1 style="margin: 0;">We Miss You! 💙</h1>',
              fontSize: "32px",
              color: "#007bff",
              align: "center",
            },
          },
          {
            id: "text-comeback",
            type: "text",
            props: {
              text: "It's been a while since we've seen you. Come back and see what's new!",
              fontSize: "18px",
              color: "#6c757d",
              align: "center",
              padding: "20px 0",
            },
          },
          {
            id: "text-offer",
            type: "text",
            props: {
              text: "<strong>Special offer just for you:</strong><br/>Get {{discount}}% off your next purchase",
              fontSize: "16px",
              color: "#212529",
              align: "center",
              padding: "0 0 30px 0",
            },
          },
          {
            id: "button-return",
            type: "button",
            props: {
              text: "Welcome Back Offer",
              href: "https://example.com/welcome-back",
              backgroundColor: "#007bff",
              color: "#ffffff",
              borderRadius: "6px",
              padding: "14px 30px",
              align: "center",
            },
          },
        ],
      },
    ],
  },

  // Advanced column layout showcase
  columnShowcase: {
    name: "Column Showcase",
    subject: "Advanced Layout Examples",
    components: [
      {
        id: "section-intro",
        type: "section",
        props: {
          backgroundColor: "#ffffff",
          padding: "30px 20px",
        },
        children: [
          {
            id: "text-title",
            type: "text",
            props: {
              text: "<h2>Advanced Column Layouts</h2>",
              fontSize: "28px",
              color: "#212529",
              align: "center",
            },
          },
        ],
      },
      // 70-30 Sidebar Layout
      {
        id: "columns-70-30",
        type: "columns",
        props: {
          columnCount: 2,
          width1: 70,
          width2: 30,
        },
        column1: [
          {
            id: "main-content",
            type: "text",
            props: {
              text: "<h3>Main Content (70%)</h3><p>This is the primary content area with more space for your message.</p>",
              fontSize: "16px",
              padding: "15px",
            },
          },
        ],
        column2: [
          {
            id: "sidebar",
            type: "text",
            props: {
              text: "<h4>Sidebar (30%)</h4><p>Quick links or CTA</p>",
              fontSize: "14px",
              padding: "15px",
              color: "#6c757d",
            },
          },
        ],
      } as ColumnsComponent,
      // 25-50-25 Featured Content
      {
        id: "columns-25-50-25",
        type: "columns",
        props: {
          columnCount: 3,
          width1: 25,
          width2: 50,
          width3: 25,
        },
        column1: [
          {
            id: "left-feature",
            type: "image",
            props: {
              src: "https://placehold.co/150x150",
              alt: "Feature 1",
              width: "100%",
            },
          },
        ],
        column2: [
          {
            id: "center-feature",
            type: "text",
            props: {
              text: "<h3>Featured Content</h3><p>Center spotlight with 50% width</p>",
              fontSize: "16px",
              align: "center",
              padding: "15px",
            },
          },
        ],
        column3: [
          {
            id: "right-feature",
            type: "image",
            props: {
              src: "https://placehold.co/150x150",
              alt: "Feature 2",
              width: "100%",
            },
          },
        ],
      } as ColumnsComponent,
      // Auto-equal 3 columns
      {
        id: "columns-auto-3",
        type: "columns",
        props: {
          columnCount: 3,
          width1: 0, // Auto-equal distribution
          width2: 0,
          width3: 0,
        },
        column1: [
          {
            id: "col1-title",
            type: "text",
            props: {
              text: "<h4>Equal Column 1</h4>",
              fontSize: "16px",
              align: "center",
            },
          },
        ],
        column2: [
          {
            id: "col2-title",
            type: "text",
            props: {
              text: "<h4>Equal Column 2</h4>",
              fontSize: "16px",
              align: "center",
            },
          },
        ],
        column3: [
          {
            id: "col3-title",
            type: "text",
            props: {
              text: "<h4>Equal Column 3</h4>",
              fontSize: "16px",
              align: "center",
            },
          },
        ],
      } as ColumnsComponent,
    ],
  },
};

export const templateCategories = {
  all: Object.keys(emailTemplates),
  popular: ["welcome", "newsletter", "promotional", "columnShowcase"],
  transactional: ["transactional", "reminder"],
  marketing: ["promotional", "announcement", "reengagement"],
  engagement: ["welcome", "feedback", "invitation"],
};
