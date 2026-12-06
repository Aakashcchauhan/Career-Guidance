// Models sometimes double-escape newlines inside JSON strings, so markdown
// arrives as "### Approach\\n\\nUse two pointers…". Undo that when the
// escaped form clearly dominates.
export function unescapeModelText(value) {
  const s = String(value ?? "");
  const escaped = (s.match(/\\n/g) || []).length;
  if (!escaped) return s;
  const real = (s.match(/\n/g) || []).length;
  if (real >= escaped) return s;
  return s.replace(/\\r\\n|\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, '"');
}
