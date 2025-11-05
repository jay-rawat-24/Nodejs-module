/**
 * Merges discontinuous time ranges within a given threshold.
 * 
 * @param {Array<[number, number]>} ranges - Array of [start, end) ranges (unsorted, may overlap)
 * @param {number} threshold - Max gap (in ms) allowed between ranges to still be merged
 * @returns {Array<[number, number]>} - Sorted, non-overlapping merged ranges
 */
const mergeTimeRanges = (ranges, threshold) => {
  if (!Array.isArray(ranges)) return [];

  // Normalize: filter invalid ranges and ensure numbers
  const cleaned = ranges
    .map(r => Array.isArray(r) && r.length >= 2 ? [Number(r[0]), Number(r[1])] : null)
    .filter(Boolean)
    .filter(([s, e]) => Number.isFinite(s) && Number.isFinite(e) && s < e);

  if (cleaned.length === 0) return [];

  // Sort by start asc, then end asc
  cleaned.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const result = [];
  let [curStart, curEnd] = cleaned[0];

  for (let i = 1; i < cleaned.length; i++) {
    const [s, e] = cleaned[i];

    // Always merge if overlapping or touching (s <= curEnd)
    // Also merge if gap < threshold (strictly smaller)
    const gap = s - curEnd;
    if (s <= curEnd || (Number.isFinite(threshold) && gap < threshold)) {
      // extend current end if needed
      curEnd = Math.max(curEnd, e);
    } else {
      result.push([curStart, curEnd]);
      curStart = s;
      curEnd = e;
    }
  }

  result.push([curStart, curEnd]);
  return result;
}

module.exports = {
  mergeTimeRanges
}

const { mergeTimeRanges } = require('./my-module');

console.log(mergeTimeRanges([[1000,2000],[2500,4000],[3900,4100],[8000,9000],[9050,9500]], 200));
// -> [ [ 1000, 2000 ], [ 2500, 4100 ], [ 8000, 9500 ] ]