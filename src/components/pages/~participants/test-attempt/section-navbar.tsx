import Account from "../account";
import type { Id } from "@convex/_generated/dataModel";
import TimeAndDate from "../time-and-date";
import { Button } from "@/components/ui/button";

import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useNavigate } from "@tanstack/react-router";

const SectionNavbar = ({ testId }: { testId: Id<"test"> }) => {
  const navigate = useNavigate();
  const onBack = () => {
    navigate({ to: `/s/${testId}` });
  };
  return (
    <div className="flex flex-row justify-between items-center h-14 px-4 sticky top-0 bg-background/80 backdrop-blur-lg z-10">
      <div className="flex flex-row gap-2 items-center">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeftIcon />
        </Button>
        <span>Section 1</span>
      </div>
      <div className="flex flex-row items-center gap-4 justify-end">
        <TimeAndDate />
        <Account />
      </div>
    </div>
  );
};

export default SectionNavbar;
