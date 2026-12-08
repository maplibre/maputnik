/**
 * Computes how many highest-priority toolbar items fit directly in the top bar.
 *
 * When all items fit within `availableWidth`, every item stays on the bar and
 * no overflow menu button is needed. Otherwise, `menuButtonWidth` is reserved
 * for the overflow menu button next to the logo and items are placed from
 * highest to lowest priority until the remaining budget is exhausted.
 */
export function calculateVisibleToolbarCount(
  itemWidths: readonly number[],
  availableWidth: number,
  menuButtonWidth: number,
): number {
  if (itemWidths.length === 0 || availableWidth <= 0) {
    return itemWidths.length;
  }

  let totalWidth = 0;
  for (const width of itemWidths) {
    totalWidth += width;
  }

  // Layout has not been measured yet (e.g. headless DOM without layout metrics).
  if (totalWidth <= 0) {
    return itemWidths.length;
  }

  if (totalWidth <= availableWidth) {
    return itemWidths.length;
  }

  const budget = Math.max(0, availableWidth - Math.max(0, menuButtonWidth));
  let used = 0;
  let visibleCount = 0;
  for (const width of itemWidths) {
    if (used + width > budget) {
      break;
    }
    used += width;
    visibleCount += 1;
  }

  return visibleCount;
}
