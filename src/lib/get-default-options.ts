import { nanoid } from "nanoid";
import type { QuestionType } from "./question-type";

export const getDefaultOptions = (type: QuestionType) => {
  switch (type) {
    case "multiple-choice":
      return Array.from({ length: 4 }, (_, index) => ({
        id: nanoid(5),
        text: ``,
        isCorrect: index === 0,
      }));
    case "yes-or-no":
      return [
        { id: nanoid(5), text: "Yes", isCorrect: true },
        { id: nanoid(5), text: "No", isCorrect: false },
      ];
    case "image-choice":
      return Array.from({ length: 4 }, (_, index) => ({
        id: nanoid(5),
        text: "",
        isCorrect: index === 0,
        mediaUrl: undefined,
        mediaType: undefined,
      }));
    case "audio-choice":
      return Array.from({ length: 4 }, (_, index) => ({
        id: nanoid(5),
        text: "",
        isCorrect: index === 0,
        mediaUrl: undefined,
        mediaType: undefined,
      }));
    case "fill-the-blank":
      // Fill in the blank uses options to store correct answers for each blank
      // Each option represents a blank: id is the blank identifier, text is the correct answer
      return [
        { id: nanoid(5), text: "", isCorrect: true },
      ];
    case "ranking":
      // Ranking uses options to store items in correct order
      // The array order represents the correct ranking (index 0 = rank #1)
      return Array.from({ length: 3 }, () => ({
        id: nanoid(5),
        text: "",
        isCorrect: true, // All items are part of the correct answer
      }));
    default:
      return [];
  }
};
