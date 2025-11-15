import { Drawer, DrawerContent } from "@/components/ui/drawer";
import AccountSettingsPage from "../account-settings";

const AccountSettingsDrawer = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[90vh] py-2">
        <div className="overflow-y-auto py-10">
          <AccountSettingsPage role="participant" />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default AccountSettingsDrawer;
