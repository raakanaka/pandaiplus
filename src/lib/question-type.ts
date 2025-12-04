// Icon imports for question types
import { ToggleLeftIcon } from "@phosphor-icons/react/dist/csr/ToggleLeft";
import { AlignLeftIcon } from "@phosphor-icons/react/dist/csr/AlignLeft";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { VideoIcon } from "@phosphor-icons/react/dist/csr/Video";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { ListNumbersIcon } from "@phosphor-icons/react/dist/csr/ListNumbers";
import { SlidersIcon } from "@phosphor-icons/react/dist/csr/Sliders";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { IntersectIcon } from "@phosphor-icons/react/dist/csr/Intersect";
import { GridFourIcon } from "@phosphor-icons/react/dist/csr/GridFour";
import {Function as FormulaIcon} from "@phosphor-icons/react/dist/csr/Function";
import { CodeIcon } from "@phosphor-icons/react/dist/csr/Code";
import { ThumbsUpIcon } from "@phosphor-icons/react/dist/csr/ThumbsUp";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { BracketsCurlyIcon } from "@phosphor-icons/react/dist/csr/BracketsCurly";
import { PenIcon } from "@phosphor-icons/react/dist/csr/Pen";
import { HandIcon } from "@phosphor-icons/react/dist/csr/Hand";
import { CheckSquareIcon } from "@phosphor-icons/react/dist/csr/CheckSquare";

export const questionTypes = {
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
  "text-field": {
    value: "text-field",
    label: "Text Field",
    icon: AlignLeftIcon,
    group: "input",
    isHidden: false
  },
  "file-upload": {
    value: "file-upload",
    label: "File Upload",
    icon: UploadIcon,
    group: "input",
    isHidden: true
  },
  "fill-the-blank": {
    value: "fill-the-blank",
    label: "Fill in the Blank",
    icon: CursorIcon,
    group: "input",
    isHidden: false
  },
  "audio-response": {
    value: "audio-response",
    label: "Audio Response",
    icon: MicrophoneIcon,
    group: "input",
    isHidden: true
  },
  "video-response": {
    value: "video-response",
    label: "Video Response",
    icon: VideoIcon,
    group: "input",
    isHidden: true
  },
  "dropdown": {
    value: "dropdown",
    label: "Dropdown",
    icon: CaretDownIcon,
    group: "choice",
    isHidden: true
  },
  "ranking": {
    value: "ranking",
    label: "Ranking",
    icon: ListNumbersIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "slider-scale": {
    value: "slider-scale",
    label: "Slider Scale",
    icon: SlidersIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "date-picker": {
    value: "date-picker",
    label: "Date Picker",
    icon: CalendarIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "time-picker": {
    value: "time-picker",
    label: "Time Picker",
    icon: ClockIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "image-choice": {
    value: "image-choice",
    label: "Image Choice",
    icon: ImageIcon,
    group: "choice",
    isHidden: true
  },
  "matching-pairs": {
    value: "matching-pairs",
    label: "Matching Pairs",
    icon: IntersectIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "matrix": {
    value: "matrix",
    label: "Matrix",
    icon: GridFourIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "hotspot": {
    value: "hotspot",
    label: "Hotspot",
    icon: CursorIcon,
    group: "advanced",
    isHidden: true
  },
  "formula-input": {
    value: "formula-input",
    label: "Formula Input",
    icon: FormulaIcon,
    group: "advanced",
    isHidden: true
  },
  "drag-and-drop": {
    value: "drag-and-drop",
    label: "Drag and Drop",
    icon: HandIcon,
    group: "advanced",
    isHidden: true
  },
  "likert-scale": {
    value: "likert-scale",
    label: "Likert Scale",
    icon: ThumbsUpIcon,
    group: "scaleStructure",
    isHidden: true
  },
  "open-ended": {
    value: "open-ended",
    label: "Open Ended",
    icon: FileTextIcon,
    group: "input",
    isHidden: true
  },
  "code-snippet": {
    value: "code-snippet",
    label: "Code Snippet",
    icon: BracketsCurlyIcon,
    group: "advanced",
    isHidden: true
  },
  "math-formula": {
    value: "math-formula",
    label: "Math Formula",
    icon: FormulaIcon,
    group: "advanced",
    isHidden: true
  },
  "drawing": {
    value: "drawing",
    label: "Drawing",
    icon: PenIcon,
    group: "advanced",
    isHidden: true
  },
  "code-editor": {
    value: "code-editor",
    label: "Code Editor",
    icon: CodeIcon,
    group: "advanced",
    isHidden: true
  }
};

// Define question types
export const QUESTION_TYPES = [
  "multiple-choice",
  "yes-or-no",
  "text-field",
  "file-upload",
  "fill-the-blank",
  "audio-response",
  "video-response",
  "dropdown",
  "matching-pairs",
  "slider-scale",
  // "ranking",
  // "hotspot",
  // "drag-and-drop",
  // "matrix",
  // "likert-scale",
  // "open-ended",
  // "code-snippet",
  // "math-formula",
  // "drawing"
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number]; 