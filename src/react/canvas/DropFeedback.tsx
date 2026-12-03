import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { DropMessage, DropFeedbackContextType } from "../types";

const DropFeedbackContext = createContext<DropFeedbackContextType | undefined>(
  undefined,
);

export const useDropFeedback = () => {
  const ctx = useContext(DropFeedbackContext);
  if (!ctx)
    throw new Error("useDropFeedback must be used within DropFeedbackProvider");
  return ctx;
};

export const DropFeedbackProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [messages, setMessages] = useState<DropMessage[]>([]);

  const pushMessage = useCallback((text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text,
        createdAt: Date.now(),
      },
    ]);
  }, []);

  // Auto prune messages older than 4s
  useEffect(() => {
    const interval = setInterval(() => {
      setMessages((prev) =>
        prev.filter((m) => Date.now() - m.createdAt < 4000),
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <DropFeedbackContext.Provider value={{ messages, pushMessage }}>
      {children}
      <div
        style={{
          position: "fixed",
          top: "18px",
          right: "18px",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
        aria-live="polite"
        aria-atomic="true"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            data-testid="drop-feedback-toast"
            style={{
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              color: "#ffffff",
              padding: "14px 20px",
              borderRadius: "12px",
              boxShadow:
                "0 12px 32px rgba(59, 130, 246, 0.4), 0 4px 12px rgba(0, 0, 0, 0.3)",
              fontSize: "14px",
              fontWeight: 600,
              fontFamily:
                "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
              transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
              transform: "translateY(0)",
              opacity: 1,
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(10px)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: "18px" }}>✓</span>
            {m.text}
          </div>
        ))}
      </div>
    </DropFeedbackContext.Provider>
  );
};
