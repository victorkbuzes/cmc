// Lets page blocks call defineStudioMeta() on builds where the editor is switched off.
declare global {
  function defineStudioMeta<Props = unknown>(meta: Record<string, unknown>): void
}
export {}
