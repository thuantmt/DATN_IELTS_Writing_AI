export type Passage = { start: number; end: number; text: string };

// A textarea edit replaces one interval. The caret disambiguates equal text
// on either side (for example, deleting one of two identical sentences).
export function movePassage(passage: Passage, before: string, after: string, caret: number) {
  if (passage.start < 0 || before === after) return;
  const delta = after.length - before.length;
  const oldEnd = caret - delta;
  if (oldEnd < 0 || before.slice(oldEnd) !== after.slice(caret)) {
    passage.start = -1;
    return;
  }
  let start = 0;
  const limit = Math.min(caret, oldEnd);
  while (start < limit && before[start] === after[start]) start++;
  if (oldEnd <= passage.start) {
    passage.start += delta;
    passage.end += delta;
  } else if (start < passage.end) {
    passage.start = -1;
  }
}
