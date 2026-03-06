// Icon imports for question types
import { ToggleLeftIcon } from "@phosphor-icons/react/dist/csr/ToggleLeft";
import { AlignLeftIcon } from "@phosphor-icons/react/dist/csr/AlignLeft";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { VideoIcon } from "@phosphor-icons/react/dist/csr/Video";
import { ListNumbersIcon } from "@phosphor-icons/react/dist/csr/ListNumbers";
import { SlidersIcon } from "@phosphor-icons/react/dist/csr/Sliders";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { IntersectIcon } from "@phosphor-icons/react/dist/csr/Intersect";
import { GridFourIcon } from "@phosphor-icons/react/dist/csr/GridFour";
import { Function as FormulaIcon } from "@phosphor-icons/react/dist/csr/Function";
import { CodeIcon } from "@phosphor-icons/react/dist/csr/Code";
import { ThumbsUpIcon } from "@phosphor-icons/react/dist/csr/ThumbsUp";
import { BracketsCurlyIcon } from "@phosphor-icons/react/dist/csr/BracketsCurly";
import { PenIcon } from "@phosphor-icons/react/dist/csr/Pen";
import { HandIcon } from "@phosphor-icons/react/dist/csr/Hand";
import { CheckSquareIcon } from "@phosphor-icons/react/dist/csr/CheckSquare";

// Question types organized by group, ordered by commonality/usefulness within each group
export const questionTypes = {
  // === CHOICE GROUP (most common question types) ===
  "multiple-choice": {
    value: "multiple-choice",
    label: "Multiple Choice",
    icon: CheckSquareIcon,
    group: "choice",
    isHidden: false
  },
  "yes-or-no": {
    value: "yes-or-no",
    label: "Yes or No",
    icon: ToggleLeftIcon,
    group: "choice",
    isHidden: false
  },
  "image-choice": {
    value: "image-choice",
    label: "Image Choice",
    icon: ImageIcon,
    group: "choice",
    isHidden: false
  },
  "audio-choice": {
    value: "audio-choice",
    label: "Audio Choice",
    icon: MicrophoneIcon,
    group: "choice",
    isHidden: false
  },

  // === INPUT GROUP ===
  "text-field": {
    value: "text-field",
    label: "Text Field",
    icon: AlignLeftIcon,
    group: "input",
    isHidden: false
  },
  "fill-the-blank": {
    value: "fill-the-blank",
    label: "Fill in the Blank",
    icon: CursorIcon,
    group: "input",
    isHidden: false
  },
  "file-upload": {
    value: "file-upload",
    label: "File Upload",
    icon: UploadIcon,
    group: "input",
    isHidden: false
  },
  "audio-response": {
    value: "audio-response",
    label: "Audio Response",
    icon: MicrophoneIcon,
    group: "input",
    isHidden: false
  },
  "video-response": {
    value: "video-response",
    label: "Video Response",
    icon: VideoIcon,
    group: "input",
    isHidden: false
  },

  // === SCALE & STRUCTURE GROUP (ordered by commonality) ===
  "likert-scale": {
    value: "likert-scale",
    label: "Likert Scale",
    icon: ThumbsUpIcon,
    group: "scaleStructure",
    isHidden: false
  },
  "slider-scale": {
    value: "slider-scale",
    label: "Slider Scale",
    icon: SlidersIcon,
    group: "scaleStructure",
    isHidden: false
  },
  "ranking": {
    value: "ranking",
    label: "Ranking",
    icon: ListNumbersIcon,
    group: "scaleStructure",
    isHidden: false
  },
  "matching-pairs": {
    value: "matching-pairs",
    label: "Matching Pairs",
    icon: IntersectIcon,
    group: "scaleStructure",
    isHidden: false
  },
  "matrix": {
    value: "matrix",
    label: "Matrix",
    icon: GridFourIcon,
    group: "scaleStructure",
    isHidden: false
  },
  "date-picker": {
    value: "date-picker",
    label: "Date Picker",
    icon: CalendarIcon,
    group: "scaleStructure",
    isHidden: false
  },
  "time-picker": {
    value: "time-picker",
    label: "Time Picker",
    icon: ClockIcon,
    group: "scaleStructure",
    isHidden: false
  },

  // === ADVANCED GROUP (ordered by usefulness for assessments) ===
  "code-editor": {
    value: "code-editor",
    label: "Code Editor",
    icon: CodeIcon,
    group: "advanced",
    isHidden: false
  },
  "code-snippet": {
    value: "code-snippet",
    label: "Code Snippet",
    icon: BracketsCurlyIcon,
    group: "advanced",
    isHidden: false
  },
  "drag-and-drop": {
    value: "drag-and-drop",
    label: "Drag and Drop",
    icon: HandIcon,
    group: "advanced",
    isHidden: false
  },
  "hotspot": {
    value: "hotspot",
    label: "Hotspot",
    icon: CursorIcon,
    group: "advanced",
    isHidden: false
  },
  "formula-input": {
    value: "formula-input",
    label: "Formula Input",
    icon: FormulaIcon,
    group: "advanced",
    isHidden: false
  },
  "math-formula": {
    value: "math-formula",
    label: "Math Formula",
    icon: FormulaIcon,
    group: "advanced",
    isHidden: false
  },
  "drawing": {
    value: "drawing",
    label: "Drawing",
    icon: PenIcon,
    group: "advanced",
    isHidden: false
  }
};

// Define question types
export const QUESTION_TYPES = [
  "multiple-choice",
  "yes-or-no",
  "image-choice",
  "audio-choice",
  "text-field",
  "file-upload",
  "fill-the-blank",
  "audio-response",
  "video-response",
  "matching-pairs",
  "slider-scale",
  "likert-scale",
  "ranking",
  // "hotspot",
  // "drag-and-drop",
  // "matrix",
  // "code-snippet",
  // "math-formula",
  // "drawing"
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];
