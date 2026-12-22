/** Size equal hourly slots to the rail's content box, including the gaps between them. */
export function hourColumns(width: number, minimum: number, gap: number, total: number): number {
  const fit = Math.floor((width + gap) / (minimum + gap))
  return Math.max(1, Math.min(total, fit))
}

/** Use an actual slot as the scroll origin, even when an even number of hours fits. */
export function firstHour(index: number, visible: number, total: number): number {
  return Math.max(0, Math.min(total - visible, index - Math.floor(visible / 2)))
}
