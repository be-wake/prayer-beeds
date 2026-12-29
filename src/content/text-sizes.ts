/** How large the verses and their meanings are set. Menus and buttons follow the phone's own text size. */
export const TEXT_SIZES = [
  { id: 'standard', label: 'Standard', scale: 1 },
  { id: 'large', label: 'Large', scale: 1.2 },
  { id: 'largest', label: 'Largest', scale: 1.45 },
] as const;
export type TextSize = (typeof TEXT_SIZES)[number]['id'];
export const textScale = (id: TextSize) => TEXT_SIZES.find((s) => s.id === id)?.scale ?? 1;
export const textSizeLabel = (id: TextSize) => TEXT_SIZES.find((s) => s.id === id)!.label;
