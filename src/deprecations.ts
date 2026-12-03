let apiKeyWarned = false;

/** Warn (once per page) that `apiKey` is no longer needed. */
export function warnApiKeyDeprecated(): void {
  if (apiKeyWarned) return;
  apiKeyWarned = true;
  console.warn(
    "[Kaptha] `apiKey` is no longer required and is ignored. " +
      "Kaptha Email Editor is fully open source; you can remove it.",
  );
}
