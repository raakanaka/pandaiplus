import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { PencilIcon } from "@phosphor-icons/react/dist/csr/Pencil";
import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useMemo, useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";
import { questionTypes, type QuestionType } from "@/lib/question-type";
import type { Id } from "@convex/_generated/dataModel";

const DialogAddQuestion = ({
  order = 1,
  referenceId,
  triggerButton,
  showTabsOption = true,
  onSuccessCreateQuestion,
  testId,
  initialTab = "manual",
}: {
  testId?: string;
  order?: number;
  referenceId: string;
  triggerButton?: React.ReactNode;
  showTabsOption?: boolean;
  onSuccessCreateQuestion?: (questionId: Id<"question">) => void;
  initialTab?: "manual" | "question-bank";
}) => {
  const { handleError } = useConvexErrorHandler();
  const [selectedType, setSelectedType] = useState<QuestionType>();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"manual" | "question-bank">(initialTab);

  // Only show Question Bank tab when adding to test sections (testId is present)
  const isTestSection = !!testId;

  // Question Bank state
  const [bankSearchQuery, setBankSearchQuery] = useState("");
  const [selectedBankId, setSelectedBankId] = useState<Id<"questionLibrary"> | null>(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<Id<"question">>>(new Set());
  const [qbStep, setQbStep] = useState<"select-bank" | "select-questions">("select-bank");
  const [isImporting, setIsImporting] = useState(false);

  const createTest = useMutation(api.organizer.question.createInitialQuestions);

  // Question Bank queries and mutations
  const questionBanks = useQuery(api.organizer.questionLibrary.getAll, {
    searchQuery: bankSearchQuery || undefined,
  });
  const selectedBankQuestions = useQuery(
    api.organizer.questionLibrary.getQuestions,
    selectedBankId ? { questionLibraryId: selectedBankId } : "skip"
  );
  const duplicateQuestions = useMutation(api.organizer.questionLibrary.duplicateQuestionsToSection);

  const handleCreateQuestion = async (type: QuestionType) => {
    if (!order) return;
    setSelectedType(type);
    createTest({
      referenceId,
      type,
      order,
    })
      .then((questionId) => {
        if (questionId) {
          onSuccessCreateQuestion?.(questionId);
        }
      })
      .finally(() => {
        setSelectedType(undefined);
        setIsOpen(false);
      });
  };

  // Question Bank handlers
  const handleSelectBank = (bankId: Id<"questionLibrary">) => {
    setSelectedBankId(bankId);
    setQbStep("select-questions");
  };

  const handleBackToSelectBank = () => {
    setSelectedBankId(null);
    setSelectedQuestionIds(new Set());
    setQbStep("select-bank");
  };

  const handleToggleQuestion = (questionId: Id<"question">) => {
    const newSelected = new Set(selectedQuestionIds);
    if (newSelected.has(questionId)) {
      newSelected.delete(questionId);
    } else {
      newSelected.add(questionId);
    }
    setSelectedQuestionIds(newSelected);
  };

  const handleToggleAllQuestions = () => {
    if (!selectedBankQuestions) return;
    if (selectedQuestionIds.size === selectedBankQuestions.length) {
      setSelectedQuestionIds(new Set());
    } else {
      setSelectedQuestionIds(new Set(selectedBankQuestions.map((q) => q._id)));
    }
  };

  const handleImportQuestions = async () => {
    if (!selectedBankId || selectedQuestionIds.size === 0) return;

    try {
      setIsImporting(true);
      await duplicateQuestions({
        questionLibraryId: selectedBankId,
        testSectionId: referenceId as Id<"testSection">,
        questionIds: Array.from(selectedQuestionIds),
        startingOrder: order,
      });

      toast.success(
        `Imported ${selectedQuestionIds.size} question${selectedQuestionIds.size > 1 ? "s" : ""} successfully`
      );

      // Reset and close
      handleResetQuestionBank();
      setIsOpen(false);
    } catch (error) {
      handleError(error);
    } finally {
      setIsImporting(false);
    }
  };

  const handleResetQuestionBank = () => {
    setBankSearchQuery("");
    setSelectedBankId(null);
    setSelectedQuestionIds(new Set());
    setQbStep("select-bank");
    setActiveTab(initialTab);
  };

  // Auto-select all questions when bank is selected
  useMemo(() => {
    if (selectedBankQuestions && selectedBankQuestions.length > 0 && qbStep === "select-questions") {
      if (selectedQuestionIds.size === 0) {
        setSelectedQuestionIds(new Set(selectedBankQuestions.map((q) => q._id)));
      }
    }
  }, [selectedBankQuestions, qbStep, selectedQuestionIds.size]);

  // Reset question bank state when dialog closes
  useMemo(() => {
    if (!isOpen) {
      handleResetQuestionBank();
    }
  }, [isOpen]);

  // Define group order and display names
  const groupConfig = {
    choice: { order: 1, label: "Choice" },
    input: { order: 2, label: "Input" },
    scaleStructure: { order: 3, label: "Scale & Structure" },
    advanced: { order: 4, label: "Advanced" },
  } as const;

  const groupedQuestionTypes = useMemo(() => {
    const grouped = Object.values(questionTypes).reduce(
      (acc, type) => {
        const group = type.group || "Other";
        if (!acc[group]) {
          acc[group] = [];
        }
        acc[group].push(type);
        return acc;
      },
      {} as Record<string, (typeof questionTypes)[keyof typeof questionTypes][]>
    );

    // Sort groups by defined order
    const sortedEntries = Object.entries(grouped).sort(([a], [b]) => {
      const orderA = groupConfig[a as keyof typeof groupConfig]?.order ?? 99;
      const orderB = groupConfig[b as keyof typeof groupConfig]?.order ?? 99;
      return orderA - orderB;
    });

    return Object.fromEntries(sortedEntries);
  }, []);

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        {triggerButton ? (
          triggerButton
        ) : (
          <Button variant={"outline"} type="button" className="w-max">
            <PlusIcon /> Add question
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className="sm:max-w-none h-dvh flex flex-col p-0">
        <div className="container max-w-2xl pt-10 pb-20 flex flex-col flex-1 min-h-0">
          <DrawerHeader className="p-0 flex-shrink-0">
            <DrawerTitle className="text-2xl font-medium">Add Question</DrawerTitle>
          </DrawerHeader>
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "manual" | "question-bank")} className="mt-4 flex flex-col flex-1 min-h-0">
            {showTabsOption ? (
              <TabsList className="divide-x gap-0 divide-dashed divide-foreground/5 flex-shrink-0">
                <TabsTrigger value="manual">
                  <PencilIcon className="size-4" /> From Scratch
                </TabsTrigger>
                {isTestSection && (
                  <TabsTrigger value="question-bank">
                    <BooksIcon className="size-4" /> My Question Bank
                  </TabsTrigger>
                )}
              </TabsList>
            ) : null}

            <TabsContent value="manual" className="mt-6 overflow-y-auto flex-1">
              <div className="space-y-6">
                {Object.entries(groupedQuestionTypes).map(([group, types]) => (
                  <div key={group} className="">
                    <Label>{groupConfig[group as keyof typeof groupConfig]?.label ?? group}</Label>
                    <div className="flex flex-wrap gap-3 w-full mt-2">
                      {types.map((type) => (
                        <Button
                          key={type.value}
                          variant={"outline"}
                          className="group justify-start"
                          disabled={
                            type.isHidden || selectedType === type.value
                          }
                          onClick={() =>
                            handleCreateQuestion(type.value as QuestionType)
                          }
                        >
                          {type.isHidden ? (
                            <LockIcon className="size-3.5" />
                          ) : type.value === selectedType ? (
                            <CircleNotchIcon className="animate-spin" />
                          ) : (
                            <type.icon className="size-4" />
                          )}
                          {type.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="question-bank" className="mt-6 overflow-y-auto flex-1">
              <div className="space-y-4">
                {qbStep === "select-bank" && (
                  <>
                    {/* Search */}
                    <div className="relative">
                      <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        placeholder="Search question banks..."
                        value={bankSearchQuery}
                        onChange={(e) => setBankSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>

                    {/* Question Banks List */}
                    <div className="space-y-2">
                      {questionBanks === undefined ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <CircleNotchIcon className="animate-spin size-6 mx-auto mb-2" />
                          Loading question banks...
                        </div>
                      ) : questionBanks.length === 0 ? (
                        <div className="text-center py-12">
                          <BooksIcon className="size-12 mx-auto mb-3 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            {bankSearchQuery
                              ? "No question banks found matching your search"
                              : "No question banks available yet"}
                          </p>
                        </div>
                      ) : (
                        questionBanks.map((bank) => (
                          <button
                            key={bank._id}
                            onClick={() => handleSelectBank(bank._id)}
                            className="group w-full text-left px-3 py-3 rounded-lg hover:bg-muted transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="size-10 rounded-lg bg-muted group-hover:bg-background flex items-center justify-center flex-shrink-0 transition-colors">
                                <BooksIcon className="size-5 text-muted-foreground" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium truncate text-sm">{bank.title}</h4>
                                  <span className="text-xs text-muted-foreground flex-shrink-0">
                                    {bank.questionCount} {bank.questionCount === 1 ? "question" : "questions"}
                                  </span>
                                </div>
                                {bank.description && (
                                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                    {bank.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}

                {qbStep === "select-questions" && (
                  <>
                    {/* Header with back button */}
                    <div className="flex items-center gap-3 pb-3 border-b">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleBackToSelectBank}
                        disabled={isImporting}
                      >
                        <ArrowLeftIcon className="size-4" />
                      </Button>
                      <div className="flex-1">
                        <h3 className="font-medium">
                          Select Questions ({selectedQuestionIds.size} of {selectedBankQuestions?.length || 0} selected)
                        </h3>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleToggleAllQuestions}
                        disabled={isImporting}
                      >
                        {selectedQuestionIds.size === (selectedBankQuestions?.length || 0)
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                    </div>

                    {/* Questions List */}
                    <div className="space-y-2">
                      {selectedBankQuestions === undefined ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <CircleNotchIcon className="animate-spin size-6 mx-auto mb-2" />
                          Loading questions...
                        </div>
                      ) : selectedBankQuestions.length === 0 ? (
                        <div className="text-center py-12">
                          <p className="text-sm text-muted-foreground">
                            This question bank has no questions yet
                          </p>
                        </div>
                      ) : (
                        selectedBankQuestions.map((question, idx) => (
                          <div
                            key={question._id}
                            className={cn(
                              "flex items-start gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors",
                              selectedQuestionIds.has(question._id)
                                ? "bg-muted"
                                : "hover:bg-muted/50"
                            )}
                            onClick={() => handleToggleQuestion(question._id)}
                          >
                            <Checkbox
                              checked={selectedQuestionIds.has(question._id)}
                              onCheckedChange={() => handleToggleQuestion(question._id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {idx + 1}.
                                </span>
                                <span className="text-xs text-muted-foreground capitalize">
                                  {question.type.replace(/-/g, " ")}
                                </span>
                              </div>
                              <div
                                className="custom-prose text-sm line-clamp-2 mt-0.5"
                                dangerouslySetInnerHTML={{ __html: question.question }}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        <div className="fixed bottom-0 left-0 right-0 border-t border-dashed bg-background">
          <DrawerFooter className="mt-0 py-4 container max-w-2xl">
            <div className="flex items-center justify-between w-full">
              <DrawerClose asChild>
                <Button variant={"outline"} className="w-max">
                  Back
                </Button>
              </DrawerClose>
              {activeTab === "question-bank" && qbStep === "select-questions" && selectedBankQuestions && selectedBankQuestions.length > 0 && (
                <Button
                  onClick={handleImportQuestions}
                  disabled={isImporting || selectedQuestionIds.size === 0}
                >
                  {isImporting ? (
                    <>
                      <CircleNotchIcon className="animate-spin mr-2" />
                      Importing...
                    </>
                  ) : (
                    `Import ${selectedQuestionIds.size} Question${selectedQuestionIds.size > 1 ? "s" : ""}`
                  )}
                </Button>
              )}
            </div>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default DialogAddQuestion;
