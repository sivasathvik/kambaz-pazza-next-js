// utils/dates.ts
// Groups posts into the accordions the posts sidebar shows, and formats
// the timestamp each list item displays.

export type Dated = { createdAt: string };

export type DateGroup<T> = {
  key: string;
  label: string;
  items: T[];
};

/** Midnight of the day the given date falls on. */
const startOfDay = (d: Date) => {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

/** Monday midnight of the week the given date falls in. */
const startOfWeek = (d: Date) => {
  const copy = startOfDay(d);
  // getDay() is 0 for Sunday, so Sunday has to count back six days.
  const offset = copy.getDay() === 0 ? 6 : copy.getDay() - 1;
  copy.setDate(copy.getDate() - offset);
  return copy;
};

/** Whole days between two dates, counted by calendar day, not by hours. */
const daysBetween = (earlier: Date, later: Date) =>
  Math.round(
    (startOfDay(later).getTime() - startOfDay(earlier).getTime()) / 86400000
  );

/** "1/7" for the 7th of January. */
const monthDay = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;

/** "1/7 - 1/13" for the Monday to Sunday of that date's week. */
const weekLabel = (d: Date) => {
  const monday = startOfWeek(d);
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  return `${monthDay(monday)} - ${monthDay(sunday)}`;
};

/**
 * Sorts newest first, then puts each post in the first group it matches:
 * Today, Yesterday, Last Week (2 to 6 days ago), then one group per
 * calendar week, newest week first. Empty groups are left out.
 */
export function groupPostsByDate<T extends Dated>(
  posts: T[],
  now: Date = new Date()
): DateGroup<T>[] {
  const sorted = [...posts].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const today: T[] = [];
  const yesterday: T[] = [];
  const lastWeek: T[] = [];
  const olderWeeks = new Map<string, { label: string; items: T[] }>();

  for (const post of sorted) {
    const created = new Date(post.createdAt);
    const age = daysBetween(created, now);

    if (age <= 0) {
      today.push(post);
    } else if (age === 1) {
      yesterday.push(post);
    } else if (age <= 6) {
      lastWeek.push(post);
    } else {
      const monday = startOfWeek(created);
      const key = monday.toISOString().slice(0, 10);
      const existing = olderWeeks.get(key);
      if (existing) {
        existing.items.push(post);
      } else {
        olderWeeks.set(key, { label: weekLabel(created), items: [post] });
      }
    }
  }

  const groups: DateGroup<T>[] = [];
  if (today.length) groups.push({ key: "today", label: "Today", items: today });
  if (yesterday.length)
    groups.push({ key: "yesterday", label: "Yesterday", items: yesterday });
  if (lastWeek.length)
    groups.push({ key: "last-week", label: "Last Week", items: lastWeek });

  // Map preserves insertion order, and posts arrived newest first,
  // so the weeks are already newest first.
  for (const [key, week] of olderWeeks) {
    groups.push({ key, label: week.label, items: week.items });
  }

  return groups;
}

/**
 * What a list item shows next to a post:
 * a clock time today, a weekday within the last week, M/D before that.
 */
export function formatPostTime(
  createdAt: string,
  now: Date = new Date()
): string {
  const created = new Date(createdAt);
  const age = daysBetween(created, now);

  if (age <= 0) {
    return created.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  if (age <= 6) {
    return created.toLocaleDateString("en-US", { weekday: "short" });
  }
  return monthDay(created);
}

/** Strips HTML so details text can be searched and previewed as plain text. */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
