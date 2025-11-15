import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Image } from "@/components/ui/image";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { useQuery } from "convex-helpers/react/cache";

const OrganizerInfo = ({ testId }: { testId: Id<"test"> }) => {
  const organizationInfoByTestId = useQuery(
    api.participant.test.getOrganizationInfoByTestId,
    {
      testId: testId,
    }
  );

  if (!organizationInfoByTestId) {
    return (
      <div className="flex flex-row items-center gap-4">
        <Skeleton className="w-10 h-10" />
        <Skeleton className="w-20 h-4" />
      </div>
    );
  }

  return (
    <div className="flex flex-row items-center gap-4 select-none">
      <Avatar className="size-8">
        <AvatarImage asChild>
          <Image
            src={organizationInfoByTestId.image || ""}
            alt="Logo"
            width={32}
            height={32}
            className="rounded-lg"
          />
        </AvatarImage>
        <AvatarFallback>
          <BuildingsIcon />
        </AvatarFallback>
      </Avatar>
      <div>
        <p className="text-xs text-muted-foreground">Organized by</p>
        <p className="text-sm font-medium">
          {organizationInfoByTestId.name || "Unknown Organization"}
        </p>
      </div>
    </div>
  );
};

export default OrganizerInfo;
