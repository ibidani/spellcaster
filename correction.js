/*
 * Spelling repair helper: align a lowercase guess to a lowercase target and
 * report the first contiguous edit group. Applying
 *
 *   guess.slice(0, fix.start) + fix.expected + guess.slice(fix.end)
 *
 * moves the guess toward the target; repeating until kind === 'correct'
 * always reaches the target.
 *
 * Limits:
 *   - Inputs are strings containing only a-z (empty strings are allowed).
 *     Anything else throws a TypeError. No case folding, spaces, punctuation,
 *     apostrophes, or non-English letters.
 *   - Only the supplied target is considered; there is no dictionary or
 *     phonetic model, so equal-cost repairs are resolved deterministically
 *     (swap, then remove, then insert, then replace during traceback) rather
 *     than by guessing what a child meant.
 *   - A transposition swaps two adjacent, different letters. Alignment uses
 *     optimal-string-alignment distance, so overlapping edits may take more
 *     than one call to untangle.
 *   - One call returns one contiguous run of a single edit kind (insertions,
 *     removals, replacements, or one standalone swap). Time and memory are
 *     O(guess.length * target.length), intended for word-length inputs rather
 *     than paragraphs.
 */
(function (root) {
  'use strict';

  const LOWERCASE_ENGLISH = /^[a-z]*$/;

  function assertWord(value, name) {
    if (typeof value !== 'string' || !LOWERCASE_ENGLISH.test(value)) {
      throw new TypeError(name + ' must be a string of lowercase English letters (a-z only)');
    }
  }

  function canTranspose(guess, target, i, j) {
    return i > 1 && j > 1 &&
      guess[i - 1] === target[j - 2] &&
      guess[i - 2] === target[j - 1] &&
      guess[i - 1] !== guess[i - 2];
  }

  function correctFix(length) {
    return { start: length, end: length, expected: '', kind: 'correct' };
  }

  function spellingFix(guess, target) {
    assertWord(guess, 'guess');
    assertWord(target, 'target');

    const rows = guess.length;
    const cols = target.length;
    if (guess === target) return correctFix(rows);

    // dp[i][j] is the fewest single-letter edits (insert, remove, replace,
    // or swap adjacent letters) that turn guess[0..i) into target[0..j).
    const dp = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
    for (let i = 0; i <= rows; i++) dp[i][0] = i;
    for (let j = 0; j <= cols; j++) dp[0][j] = j;

    for (let i = 1; i <= rows; i++) {
      for (let j = 1; j <= cols; j++) {
        const same = guess[i - 1] === target[j - 1];
        let best = Math.min(
          dp[i - 1][j] + 1,                 // remove guess[i - 1]
          dp[i][j - 1] + 1,                 // insert target[j - 1]
          dp[i - 1][j - 1] + (same ? 0 : 1) // match or replace
        );
        if (canTranspose(guess, target, i, j)) {
          best = Math.min(best, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = best;
      }
    }

    // Walk the optimal alignment backwards. Trying operations in this order
    // gives useful tie-breaking for young spellers: prefer a swap, remove an
    // extra letter before considering a substitute, and place an inserted
    // doubled letter next to its existing copy rather than replacing letters.
    const ops = [];
    let i = rows;
    let j = cols;
    while (i > 0 || j > 0) {
      if (canTranspose(guess, target, i, j) && dp[i - 2][j - 2] + 1 === dp[i][j]) {
        ops.push('swap');
        i -= 2;
        j -= 2;
      } else if (i > 0 && dp[i - 1][j] + 1 === dp[i][j]) {
        ops.push('remove');
        i -= 1;
      } else if (j > 0 && dp[i][j - 1] + 1 === dp[i][j]) {
        ops.push('insert');
        j -= 1;
      } else {
        ops.push(guess[i - 1] === target[j - 1] ? 'match' : 'replace');
        i -= 1;
        j -= 1;
      }
    }
    ops.reverse();

    // Skip the common matching prefix; the first edit group starts after it.
    let opIndex = 0;
    let guessAt = 0;
    let targetAt = 0;
    while (opIndex < ops.length && ops[opIndex] === 'match') {
      opIndex += 1;
      guessAt += 1;
      targetAt += 1;
    }
    if (opIndex === ops.length) return correctFix(rows);

    const start = guessAt;
    const targetStart = targetAt;
    const kind = ops[opIndex];

    // Gather one run of the same edit kind. Swaps always stand alone, so a
    // swap is never swallowed into a larger replacement.
    do {
      const op = ops[opIndex];
      opIndex += 1;
      if (op === 'insert') {
        targetAt += 1;
      } else if (op === 'remove') {
        guessAt += 1;
      } else if (op === 'swap') {
        guessAt += 2;
        targetAt += 2;
      } else {
        // replace
        guessAt += 1;
        targetAt += 1;
      }
    } while (opIndex < ops.length && kind !== 'swap' && ops[opIndex] === kind);

    const end = guessAt;
    const expected = target.slice(targetStart, targetAt);
    return { start, end, expected, kind };
  }

  root.spellingFix = spellingFix;
  if (typeof module !== 'undefined' && module.exports) module.exports = spellingFix;
})(globalThis);
