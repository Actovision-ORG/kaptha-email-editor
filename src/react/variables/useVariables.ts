import { useContext } from "react";
import type { EmailBuilderVariable } from "../../core";
import { EmailEditorContext } from "../context";

/**
 * Access the editor-wide list of user-defined variables.
 *
 * This is the single consumption point for the variable system: any component
 * (RichTextEditor today; Button label, Image alt, Menu label, etc. in the
 * future) can read the shared variables without prop-drilling. Returns an
 * empty array when the host application supplied none — or when used entirely
 * outside the editor provider — so callers can render unconditionally without
 * a try/catch.
 *
 * @returns The `{ label, value }` variables provided via the `variables` prop.
 */
export function useVariables(): EmailBuilderVariable[] {
  const context = useContext(EmailEditorContext);
  return context?.variables ?? [];
}
