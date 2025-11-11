import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PencilIcon } from "@phosphor-icons/react/dist/csr/Pencil";
import { InfoIcon } from "@phosphor-icons/react/dist/csr/Info";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { TooltipMessage } from "@/components/ui/tooltip";
import type { DataModel } from "@convex/_generated/dataModel";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";

const DialogEditSection = ({
  testSection,
}: {
  testSection: DataModel["testSection"]["document"];
}) => {
  const [open, setOpen] = useState(false);
  const updateSection = useMutation(api.organizer.testSection.update);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { isDirty },
  } = useForm<DataModel["testSection"]["document"]>();

  useEffect(() => {
    if (testSection) {
      reset(testSection);
    }
  }, [testSection, reset]);

  const onSubmit = (data: DataModel["testSection"]["document"]) => {
    updateSection({
      sectionId: testSection._id,
      data: {
        title: data.title,
        scoringMode: data.scoringMode || "percentage",
      },
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <TooltipMessage message="Edit section">
          <Button
            size={"icon"}
            variant={"ghost"}
            onClick={() => {
              setOpen(true);
            }}
          >
            <PencilIcon />
          </Button>
        </TooltipMessage>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit section detail</DialogTitle>
          <DialogDescription className="hidden"></DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col gap-2">
            <Label>Title</Label>
            <Input
              placeholder="Type section's title here..."
              {...register("title")}
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Label>Scoring Method</Label>
              <TooltipMessage message="Choose how questions in this section will be scored">
                <InfoIcon className="size-4 text-muted-foreground" />
              </TooltipMessage>
            </div>
            <Controller
              name="scoringMode"
              control={control}
              defaultValue="percentage"
              render={({ field }) => (
                <RadioGroup
                  value={field.value || "percentage"}
                  onValueChange={field.onChange}
                  className="flex flex-col gap-3"
                >
                  <div className="flex items-start space-x-3 space-y-0">
                    <RadioGroupItem value="percentage" id="percentage" />
                    <div className="space-y-1">
                      <Label htmlFor="percentage" className="font-normal cursor-pointer">
                        Percentage-based (Recommended)
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        All questions have equal weight. Simpler to setup.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 space-y-0">
                    <RadioGroupItem value="point-based" id="point-based" />
                    <div className="space-y-1">
                      <Label htmlFor="point-based" className="font-normal cursor-pointer">
                        Point-based
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Assign custom points to each question. Different questions can be worth different amounts.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 space-y-0 opacity-50">
                    <RadioGroupItem value="weighted" id="weighted" disabled />
                    <div className="space-y-1">
                      <Label htmlFor="weighted" className="font-normal">
                        Weighted (Coming Soon)
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Dynamic scoring based on question difficulty. Calculated automatically.
                      </p>
                    </div>
                  </div>
                </RadioGroup>
              )}
            />
          </div>

          <div className="hidden flex-col gap-2">
            <Label>Description (Optional)</Label>
            <Textarea
              placeholder="Type section's description here..."
              {...register("description")}
            />
          </div>
          <DialogFooter className="mt-0">
            <Button
              onClick={() => {
                setOpen(false);
              }}
              variant={"secondary"}
            >
              Back
            </Button>
            <Button disabled={!isDirty} type="submit">
              Save & exit
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DialogEditSection;
