// ===== OWNER: P3 =====
// Timestamp shown on the post, answers and follow-ups, e.g. "Nov 10, 3:10 PM".
export const formatTimestamp = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
