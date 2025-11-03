import { Button } from "@/components/ui/button";
import { PlusCircle, Library, Trash2, GripVertical, Edit } from "lucide-react";
import { useTestV2, type Question, type QuestionType } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export default function QuestionsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { questions, addQuestion, updateQuestion, deleteQuestion } = useTestV2(testId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    text: "",
    type: "multiple_choice" as QuestionType,
    points: 10,
    required: true,
    options: ["", "", "", ""],
    correctAnswer: "",
  });

  const handleOpenDialog = (question?: Question) => {
    if (question) {
      setEditingQuestion(question);
      setFormData({
        text: question.text,
        type: question.type,
        points: question.points,
        required: question.required,
        options: question.options || ["", "", "", ""],
        correctAnswer: (question.correctAnswer as string) || "",
      });
    } else {
      setEditingQuestion(null);
      setFormData({
        text: "",
        type: "multiple_choice",
        points: 10,
        required: true,
        options: ["", "", "", ""],
        correctAnswer: "",
      });
    }
    setDialogOpen(true);
  };

  const handleSaveQuestion = () => {
    const questionData = {
      text: formData.text,
      type: formData.type,
      points: formData.points,
      required: formData.required,
      ...(formData.type === "multiple_choice" && {
        options: formData.options.filter((opt) => opt.trim() !== ""),
        correctAnswer: formData.correctAnswer,
      }),
      ...(formData.type === "true_false" && {
        correctAnswer: formData.correctAnswer,
      }),
    };

    if (editingQuestion) {
      updateQuestion(editingQuestion.id, questionData);
    } else {
      addQuestion(questionData);
    }

    setDialogOpen(false);
  };

  const handleDeleteQuestion = (id: string) => {
    if (confirm("Are you sure you want to delete this question?")) {
      deleteQuestion(id);
    }
  };

  const getQuestionTypeLabel = (type: QuestionType) => {
    switch (type) {
      case "multiple_choice":
        return "Multiple Choice";
      case "true_false":
        return "True/False";
      case "short_answer":
        return "Short Answer";
      case "essay":
        return "Essay";
      default:
        return type;
    }
  };

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center border rounded-lg p-12 text-center">
        <h2 className="text-lg font-medium">No questions yet</h2>
        <p className="text-muted-foreground mt-2 mb-6">
          Get started by adding your first question or import from library
        </p>
        <div className="flex gap-2">
          <Button onClick={() => handleOpenDialog()}>
            <PlusCircle className="size-4" />
            Add Question
          </Button>
          <Button variant="outline">
            <Library className="size-4" />
            Import from Library
          </Button>
        </div>

        <QuestionDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          formData={formData}
          setFormData={setFormData}
          onSave={handleSaveQuestion}
          isEditing={!!editingQuestion}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium">Questions ({questions.length})</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your test questions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Library className="size-4" />
            Import from Library
          </Button>
          <Button onClick={() => handleOpenDialog()}>
            <PlusCircle className="size-4" />
            Add Question
          </Button>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {questions.map((question, index) => (
          <div
            key={question.id}
            className="flex items-start gap-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors"
          >
            {/* Drag Handle */}
            <div className="flex items-center gap-2 pt-1">
              <GripVertical className="size-4 text-muted-foreground cursor-move" />
              <span className="text-sm font-medium text-muted-foreground min-w-[24px]">
                {index + 1}.
              </span>
            </div>

            {/* Question Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 mb-2">
                <h3 className="font-medium text-sm">{question.text}</h3>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant="secondary" className="text-xs">
                    {getQuestionTypeLabel(question.type)}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {question.points} pts
                  </Badge>
                </div>
              </div>

              {/* Options Preview */}
              {question.options && question.options.length > 0 && (
                <div className="space-y-1 text-sm text-muted-foreground">
                  {question.options.slice(0, 3).map((option, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                      <span>{option}</span>
                      {option === question.correctAnswer && (
                        <Badge variant="default" className="text-xs h-4 px-1.5">
                          Correct
                        </Badge>
                      )}
                    </div>
                  ))}
                  {question.options.length > 3 && (
                    <span className="text-xs">
                      +{question.options.length - 3} more options
                    </span>
                  )}
                </div>
              )}

              {question.type === "true_false" && (
                <div className="text-sm text-muted-foreground">
                  Correct answer: <span className="font-medium">{question.correctAnswer}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => handleOpenDialog(question)}
              >
                <Edit className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => handleDeleteQuestion(question.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <QuestionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        formData={formData}
        setFormData={setFormData}
        onSave={handleSaveQuestion}
        isEditing={!!editingQuestion}
      />
    </div>
  );
}

// Question Dialog Component
function QuestionDialog({
  open,
  onOpenChange,
  formData,
  setFormData,
  onSave,
  isEditing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: any;
  setFormData: (data: any) => void;
  onSave: () => void;
  isEditing: boolean;
}) {
  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    setFormData({ ...formData, options: [...formData.options, ""] });
  };

  const removeOption = (index: number) => {
    const newOptions = formData.options.filter((_: any, i: number) => i !== index);
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Question" : "Add Question"}</DialogTitle>
          <DialogDescription>
            Configure your question settings and options
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Question Type */}
          <div className="space-y-2">
            <Label htmlFor="type">Question Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) =>
                setFormData({ ...formData, type: value as QuestionType })
              }
            >
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                <SelectItem value="true_false">True/False</SelectItem>
                <SelectItem value="short_answer">Short Answer</SelectItem>
                <SelectItem value="essay">Essay</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Question Text */}
          <div className="space-y-2">
            <Label htmlFor="text">Question Text</Label>
            <Textarea
              id="text"
              placeholder="Enter your question..."
              value={formData.text}
              onChange={(e) => setFormData({ ...formData, text: e.target.value })}
              rows={3}
            />
          </div>

          {/* Multiple Choice Options */}
          {formData.type === "multiple_choice" && (
            <div className="space-y-3">
              <Label>Answer Options</Label>
              {formData.options.map((option: string, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                  />
                  {formData.options.length > 2 && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeOption(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addOption}>
                <PlusCircle className="size-4" />
                Add Option
              </Button>

              {/* Correct Answer */}
              <div className="space-y-2">
                <Label htmlFor="correct">Correct Answer</Label>
                <Select
                  value={formData.correctAnswer}
                  onValueChange={(value) =>
                    setFormData({ ...formData, correctAnswer: value })
                  }
                >
                  <SelectTrigger id="correct">
                    <SelectValue placeholder="Select correct answer" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.options
                      .filter((opt: string) => opt.trim() !== "")
                      .map((option: string, index: number) => (
                        <SelectItem key={index} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* True/False Options */}
          {formData.type === "true_false" && (
            <div className="space-y-2">
              <Label htmlFor="tf-correct">Correct Answer</Label>
              <Select
                value={formData.correctAnswer}
                onValueChange={(value) =>
                  setFormData({ ...formData, correctAnswer: value })
                }
              >
                <SelectTrigger id="tf-correct">
                  <SelectValue placeholder="Select correct answer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">True</SelectItem>
                  <SelectItem value="false">False</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Points */}
          <div className="space-y-2">
            <Label htmlFor="points">Points</Label>
            <Input
              id="points"
              type="number"
              min={1}
              value={formData.points}
              onChange={(e) =>
                setFormData({ ...formData, points: parseInt(e.target.value) })
              }
            />
          </div>

          {/* Required */}
          <div className="flex items-center justify-between">
            <Label htmlFor="required">Required Question</Label>
            <Switch
              id="required"
              checked={formData.required}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, required: checked })
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={!formData.text.trim()}>
            {isEditing ? "Update Question" : "Add Question"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
