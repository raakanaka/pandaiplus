import Account from "../account";
import type { Id } from "@convex/_generated/dataModel";
import OrganizerInfo from "../organizer-info";

const SectionNavbar = ({ testId }: { testId: Id<"test"> }) => {
  return (
    <div className="flex flex-row justify-between items-center h-14 px-4 sticky top-0 bg-background z-10">
      <OrganizerInfo testId={testId} />
      <div className="flex flex-row items-center gap-4 justify-end">
        <Account />
      </div>
    </div>
  );
};

export default SectionNavbar;
