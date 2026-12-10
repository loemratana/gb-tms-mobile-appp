/** Local-time `YYYY-MM-DD` key, matching the API's date-only `dueDate` format. */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/** True when `dateKey` ("YYYY-MM-DD") falls in the month containing `monthDate`. */
export function isInMonth(dateKey: string, monthDate: Date): boolean {
  return dateKey.startsWith(toDateKey(monthDate).slice(0, 7));
}

/** Monday-to-Sunday week containing `referenceDate`, the same week start as the month grid. */
export function getWeekDays(referenceDate: Date): Date[] {
  const day = referenceDate.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = addDays(referenceDate, mondayOffset);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

/**
 * The dates to load meetings for: the month on screen plus the selected day's week, since the week
 * view can run into the month before or after.
 */
export function getCalendarFetchRange(monthDate: Date, selectedDate: Date): { from: string; to: string } {
  const week = getWeekDays(selectedDate);
  const monthStart = toDateKey(startOfMonth(monthDate));
  const monthEnd = toDateKey(endOfMonth(monthDate));
  const weekStart = toDateKey(week[0]);
  const weekEnd = toDateKey(week[6]);
  return { from: weekStart < monthStart ? weekStart : monthStart, to: weekEnd > monthEnd ? weekEnd : monthEnd };
}
