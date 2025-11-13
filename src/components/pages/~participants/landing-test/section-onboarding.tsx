import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { HandWavingIcon } from '@phosphor-icons/react/dist/csr/HandWaving';

const SectionOnboarding = () => {
    return (
      <div className="h-[calc(100vh-8rem)] flex flex-col items-center justify-center">
        <div className="w-full max-w-md">
          <HandWavingIcon className="size-10 mb-2" weight="duotone" />
          <h1 className="text-2xl font-medium">
            Hi Fahrezi, Confirm Your Identity
          </h1>
          <form className="mt-4 space-y-4">
            <div className="flex flex-row items-end gap-2">
              <div className="size-30 rounded-lg bg-muted" />
              <Button variant="outline" size="sm">
                Change
              </Button>
            </div>
  
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" type="text" placeholder="Enter full name" />
            </div>
            <Button type="submit">Continue</Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 max-w-md">
            Please confirm your identity before starting the test.
          </p>
        </div>
      </div>
    );
  };

export default SectionOnboarding