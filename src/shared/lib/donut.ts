/** Where one segment sits on the ring, in px along the circumference (clockwise from the top). */
export type DonutArc = {
  /** Index into the values passed in. */
  index: number;
  /** The share of the ring this segment owns, gap included. */
  start: number;
  span: number;
  /** The coloured stroke: inset so the gap and round caps stay inside `span`. */
  strokeStart: number;
  strokeLength: number;
};

type DonutLayoutOptions = {
  circumference: number;
  strokeWidth: number;
  /** Visible space between two segments, in px. */
  gap: number;
};

/**
 * Lays segments around a ring with round caps and even gaps. Round caps stick out strokeWidth/2 at each
 * end, so each stroke is shortened by the cap plus half the gap on both sides. Tiny values still get a
 * dot (a span of at least one cap + gap) so every non-zero segment stays visible and tappable.
 * Zero values get no arc.
 */
export function layoutDonutArcs(values: readonly number[], { circumference, strokeWidth, gap }: DonutLayoutOptions): DonutArc[] {
  const visible = values.map((value, index) => ({ value: Math.max(value, 0), index })).filter((item) => item.value > 0);
  if (visible.length === 0 || circumference <= 0) return [];

  if (visible.length === 1) {
    // A single value is the whole ring: no gap, no caps.
    return [{ index: visible[0].index, start: 0, span: circumference, strokeStart: 0, strokeLength: circumference }];
  }

  const minSpan = Math.min(strokeWidth + gap + 2, circumference / visible.length);
  const spans = new Map<number, number>();
  let free = visible;
  let room = circumference;
  // Give small segments the minimum first, then share what's left in proportion among the rest.
  for (let pass = 0; pass < visible.length; pass += 1) {
    const total = free.reduce((sum, item) => sum + item.value, 0);
    const tooSmall = free.filter((item) => (item.value / total) * room < minSpan);
    if (tooSmall.length === 0) break;
    for (const item of tooSmall) spans.set(item.index, minSpan);
    room -= tooSmall.length * minSpan;
    free = free.filter((item) => !tooSmall.includes(item));
  }
  const freeTotal = free.reduce((sum, item) => sum + item.value, 0);
  for (const item of free) spans.set(item.index, freeTotal > 0 ? (item.value / freeTotal) * room : 0);

  const inset = (strokeWidth + gap) / 2;
  let start = 0;
  return visible.map(({ index }) => {
    const span = spans.get(index) ?? 0;
    const arc: DonutArc = {
      index,
      start,
      span,
      strokeStart: start + inset,
      // Never 0: a zero-length stroke with round caps still draws the dot on iOS, but not everywhere.
      strokeLength: Math.max(span - inset * 2, 0.01),
    };
    start += span;
    return arc;
  });
}

export type DonutHit = { kind: "segment"; index: number } | { kind: "center" } | { kind: "none" };

type DonutHitOptions = {
  size: number;
  strokeWidth: number;
  /** Extra px around the stroke that still counts as a tap on it (fingers are wide). */
  slop?: number;
};

/** What a tap at (x, y), relative to the donut's square box, lands on. */
export function hitTestDonut(
  x: number,
  y: number,
  arcs: readonly DonutArc[],
  { size, strokeWidth, slop = 10 }: DonutHitOptions,
): DonutHit {
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const dx = x - center;
  const dy = y - center;
  const distance = Math.hypot(dx, dy);

  if (distance < radius - strokeWidth / 2 - slop) return { kind: "center" };
  if (Math.abs(distance - radius) > strokeWidth / 2 + slop) return { kind: "none" };

  const circumference = 2 * Math.PI * radius;
  // Clockwise from 12 o'clock, 0 → 2π.
  const angle = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI);
  const position = (angle / (2 * Math.PI)) * circumference;
  const arc = arcs.find((candidate) => position >= candidate.start && position < candidate.start + candidate.span);
  return arc ? { kind: "segment", index: arc.index } : { kind: "none" };
}
