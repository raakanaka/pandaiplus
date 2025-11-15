import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";
import { BookmarkSimpleIcon } from "@phosphor-icons/react/dist/csr/BookmarkSimple";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import React from "react";

const SectionQuestionItem = () => {
  return (
    <div className="group">
      <div className="flex flex-row items-center mb-1 justify-between">
        <Label>Question X</Label>
        <div className="flex flex-row gap-2 items-start opacity-0 group-hover:opacity-100 transition-opacity duration-100">
          <Button variant={"ghost"} size={"icon-xs"}>
            <DotsThreeIcon className="size-5" weight="bold"/>
          </Button>
        </div>
      </div>
      <div>
        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ullam tenetur
        quod, doloremque vel fugiat impedit nulla suscipit quae nemo libero
        cupiditate repellat voluptatem sapiente, reprehenderit consequuntur
        obcaecati officia earum aspernatur.
      </div>
      <div className="mt-2">
        <Label className="text-muted-foreground text-xs">
          {/* For single correct answer */}
          Select the correct answer
          {/* For multiple correct answers, use: */}
          {/* Select all correct answers */}
        </Label>

        {/* For multiple-choice questions with single correct answer */}
        <RadioGroup className="mt-2 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex flex-row gap-3 group/radiogroup">
              <RadioGroupItem
                value={index.toString()}
                id={`option-${index}`}
                className="group-hover/radiogroup:border-primary/50 transition-colors"
              />
              <Label
                htmlFor={`option-${index}`}
                className="text-primary/70 leading-7 group-hover/radiogroup:text-primary -mt-0.5 transition-colors text-[15px] w-full"
              >
                Option {index + 1} Lorem ipsum dolor sit, amet consectetur
                adipisicing elit.
              </Label>
            </div>
          ))}
        </RadioGroup>

        {/* For multiple-choice questions with multiple correct answers */}
        {/* <div className="flex flex-col mt-2 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex flex-row gap-3 group/checkboxes">
              <Checkbox
                id={`option-${index}`}
                className="group-hover/checkboxes:border-primary/50 transition-colors"
              />
              <Label htmlFor={`option-${index}`} className="text-primary/70 leading-7 group-hover/checkboxes:text-primary -mt-0.5 transition-colors text-[15px] w-full">
                Option {index + 1} Lorem ipsum dolor sit, amet consectetur adipisicing elit.
              </Label>
            </div>
          ))}
        </div> */}
      </div>
    </div>
  );
};

export default SectionQuestionItem;
