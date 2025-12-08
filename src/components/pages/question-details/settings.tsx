import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Default Likert scale labels for common scales
const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

export const LikertScaleSettings = ({
  scalePoints,
  labels,
  onScalePointsChange,
  onLabelsChange,
}: {
  scalePoints: number;
  labels?: string[];
  onScalePointsChange: (points: number) => void;
  onLabelsChange: (labels: string[]) => void;
}) => {
  const defaultLabels = DEFAULT_LIKERT_LABELS[scalePoints] || Array.from({ length: scalePoints }, (_, i) => `${i + 1}`);
  const currentLabels = labels || defaultLabels;

  return (
    <div className="mt-6">
      {/* Label Customization with Scale Points dropdown */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Custom Labels</Label>
          <div className="flex items-center gap-2">
            <Select
              value={scalePoints.toString()}
              onValueChange={(value) => onScalePointsChange(parseInt(value))}
            >
              <SelectTrigger className="h-8 w-[110px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[3, 4, 5, 7].map((points) => (
                  <SelectItem key={points} value={points.toString()}>
                    {points} points
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onLabelsChange(defaultLabels)}
            >
              Reset
            </Button>
          </div>
        </div>
        <div className="grid gap-2">
          {currentLabels.map((label, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full border border-muted-foreground/30 flex items-center justify-center text-[10px] text-muted-foreground shrink-0">
                {index + 1}
              </span>
              <Input
                value={label}
                onChange={(e) => {
                  const newLabels = [...currentLabels];
                  newLabels[index] = e.target.value;
                  onLabelsChange(newLabels);
                }}
                placeholder={`Label ${index + 1}`}
                className="h-8 text-sm"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Preset slider ranges
const SLIDER_PRESETS = [
  { value: "0-10", label: "0 to 10", min: 0, max: 10 },
  { value: "1-5", label: "1 to 5", min: 1, max: 5 },
  { value: "1-10", label: "1 to 10", min: 1, max: 10 },
  { value: "0-100", label: "0 to 100", min: 0, max: 100 },
];

export const SliderScaleSettings = ({
  min,
  max,
  minLabel,
  maxLabel,
  onMinChange,
  onMaxChange,
  onMinLabelChange,
  onMaxLabelChange,
}: {
  min: number;
  max: number;
  step: number;
  minLabel?: string;
  maxLabel?: string;
  showValue: boolean;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  onStepChange: (value: number) => void;
  onMinLabelChange: (value: string) => void;
  onMaxLabelChange: (value: string) => void;
  onShowValueChange: (value: boolean) => void;
}) => {
  // Find matching preset or "custom"
  const currentPreset = SLIDER_PRESETS.find(p => p.min === min && p.max === max)?.value || "custom";

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Slider Range</Label>
          <Select
            value={currentPreset}
            onValueChange={(value) => {
              const preset = SLIDER_PRESETS.find(p => p.value === value);
              if (preset) {
                onMinChange(preset.min);
                onMaxChange(preset.max);
              }
            }}
          >
            <SelectTrigger className="h-8 w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SLIDER_PRESETS.map((preset) => (
                <SelectItem key={preset.value} value={preset.value}>
                  {preset.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Labels */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            value={minLabel || ""}
            onChange={(e) => onMinLabelChange(e.target.value)}
            placeholder={`Min label (${min})`}
            className="h-8 text-sm"
          />
          <Input
            value={maxLabel || ""}
            onChange={(e) => onMaxLabelChange(e.target.value)}
            placeholder={`Max label (${max})`}
            className="h-8 text-sm"
          />
        </div>
      </div>
    </div>
  );
};
