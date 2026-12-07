/**
 * A person's name as the app shows it. Names typed all in lowercase ("loem ratana") get each word
 * capitalised ("Loem Ratana"); anything else is kept as entered, so "McDonald", "van der Berg" in
 * mixed case and Khmer names are never altered.
 */
export function toDisplayName(name: string): string {
  const trimmed = name.trim();
  if (trimmed !== trimmed.toLowerCase()) return trimmed;
  return trimmed.replace(/(^|\s)([a-z])/g, (_match, space: string, letter: string) => space + letter.toUpperCase());
}

/** The first word of a display name, for greetings ("Good morning, Loem"). */
export function toFirstName(name: string): string {
  return toDisplayName(name).split(/\s+/)[0] ?? "";
}
