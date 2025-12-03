/**
 * Seeded shuffle utilities for deterministic randomization
 * Used for randomizing questions and answer options per participant
 */

/**
 * Mulberry32 PRNG - fast, deterministic pseudo-random number generator
 * @param seed - Numeric seed for reproducibility
 */
function mulberry32(seed: number): () => number {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Create a numeric seed from string(s)
 * Uses simple hash combining for deterministic seeds
 */
function createSeed(...strings: string[]): number {
  const combined = strings.join("-");
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Fisher-Yates shuffle with seeded random
 * Returns a new shuffled array without mutating the original
 */
export function seededShuffle<T>(array: T[], seed: number): T[] {
  const result = [...array];
  const random = mulberry32(seed);

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * Create deterministic seed for question randomization
 * Based on participantId + testAttemptId
 */
export function createQuestionSeed(
  participantId: string,
  testAttemptId: string
): number {
  return createSeed(participantId, testAttemptId, "questions");
}

/**
 * Create deterministic seed for answer option randomization
 * Includes questionId to get unique order per question
 */
export function createAnswerSeed(
  participantId: string,
  testAttemptId: string,
  questionId: string
): number {
  return createSeed(participantId, testAttemptId, questionId, "answers");
}
