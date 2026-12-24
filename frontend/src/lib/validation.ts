/**
 * Scrolls smoothly to the first invalid field matching any key in `errors`,
 * focuses it when possible, and returns the first human-readable error message.
 */
export function focusFirstInvalid(errors: Record<string, string | undefined>): string | null {
  const entries = Object.entries(errors).filter(([, msg]) => Boolean(msg));
  if (entries.length === 0) return null;

  const [firstKey, firstMsg] = entries[0];
  window.setTimeout(() => {
    const selectors = [
      `[data-field="${firstKey}"]`,
      `[name="${firstKey}"]`,
      `#${CSS.escape(firstKey)}`,
    ];
    for (const sel of selectors) {
      const el = document.querySelector<HTMLElement>(sel);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusable = el.matches('input,textarea,select,button')
          ? el
          : el.querySelector<HTMLElement>('input,textarea,select,button');
        focusable?.focus({ preventScroll: true });
        break;
      }
    }
  }, 40);

  return firstMsg ?? 'Please review the highlighted fields.';
}
