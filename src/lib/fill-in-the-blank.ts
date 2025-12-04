/**
 * Fill in the Blank utilities
 *
 * Blanks are stored in the question text as {{blank:id}} where id matches an option's id
 * The option's text field contains the correct answer for that blank
 */

// Regex to match blank placeholders: {{blank:id}}
export const BLANK_REGEX = /\{\{blank:([a-zA-Z0-9_-]+)\}\}/g;

// Placeholder shown in editor
export const BLANK_PLACEHOLDER = "______";

/**
 * Extract blank IDs from question text in order
 */
export function extractBlankIds(questionText: string): string[] {
  const matches = [...questionText.matchAll(BLANK_REGEX)];
  return matches.map((match) => match[1]);
}

/**
 * Count blanks in question text
 */
export function countBlanks(questionText: string): number {
  const matches = questionText.match(BLANK_REGEX);
  return matches?.length || 0;
}

/**
 * Replace blank markers with visual placeholders for display
 * Returns text with numbered blanks like "______" or with index
 */
export function replaceWithPlaceholders(questionText: string, showIndex = false): string {
  let index = 0;
  return questionText.replace(BLANK_REGEX, () => {
    index++;
    return showIndex ? `[${index}] ${BLANK_PLACEHOLDER}` : BLANK_PLACEHOLDER;
  });
}

/**
 * Parse question text and split into parts (text and blank markers)
 * Returns array of { type: 'text' | 'blank', content: string, blankId?: string }
 */
export function parseQuestionParts(questionText: string): Array<{
  type: "text" | "blank";
  content: string;
  blankId?: string;
  blankIndex?: number;
}> {
  const parts: Array<{
    type: "text" | "blank";
    content: string;
    blankId?: string;
    blankIndex?: number;
  }> = [];

  let lastIndex = 0;
  let blankIndex = 0;
  const regex = new RegExp(BLANK_REGEX.source, "g");
  let match;

  while ((match = regex.exec(questionText)) !== null) {
    // Add text before this blank
    if (match.index > lastIndex) {
      parts.push({
        type: "text",
        content: questionText.slice(lastIndex, match.index),
      });
    }

    // Add the blank
    parts.push({
      type: "blank",
      content: match[0],
      blankId: match[1],
      blankIndex: blankIndex,
    });

    blankIndex++;
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < questionText.length) {
    parts.push({
      type: "text",
      content: questionText.slice(lastIndex),
    });
  }

  return parts;
}

/**
 * Create a blank marker string
 */
export function createBlankMarker(id: string): string {
  return `{{blank:${id}}}`;
}

/**
 * Validate that all blanks in question text have corresponding options
 */
export function validateBlanks(
  questionText: string,
  options: Array<{ id: string; text: string }>
): { valid: boolean; missingBlanks: string[]; unusedOptions: string[] } {
  const blankIds = extractBlankIds(questionText);
  const optionIds = new Set(options.map((o) => o.id));

  const missingBlanks = blankIds.filter((id) => !optionIds.has(id));
  const usedOptionIds = new Set(blankIds);
  const unusedOptions = options
    .filter((o) => !usedOptionIds.has(o.id))
    .map((o) => o.id);

  return {
    valid: missingBlanks.length === 0 && unusedOptions.length === 0,
    missingBlanks,
    unusedOptions,
  };
}
