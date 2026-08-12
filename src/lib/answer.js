/**
 * @param {string} value
 */
export function normalizeAnswer(value) {
  return value.trim().toLocaleLowerCase("fr");
}

/**
 * @param {string} answer
 * @param {string | string[]} expected
 */
export function isAnswerCorrect(answer, expected) {
  const accepted = Array.isArray(expected) ? expected : [expected];
  const normalizedAnswer = normalizeAnswer(answer);
  return accepted.some((value) => normalizeAnswer(value) === normalizedAnswer);
}
