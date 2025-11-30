import type { Icon } from "@phosphor-icons/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";

type Question = FunctionReturnType<
  typeof api.organizer.testSection.getByTestId
>[number]["questions"][number];

export type MenuAction = {
  title: string;
  icon: Icon;
  onClick: () => void | Promise<void>;
  alert?: {
    title: string;
    description: string;
    confirmButton?: string;
    cancelButton?: string;
  };
  disabled?: boolean;
  hidden?: boolean;
  variant?: "default" | "destructive";
  showWhen?: (question: Question) => boolean;
};
