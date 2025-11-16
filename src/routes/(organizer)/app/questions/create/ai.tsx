import LayoutTransition from "@/components/layout/layout-transition";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useState } from "react";

export const Route = createFileRoute("/(organizer)/app/questions/create/ai")({
  component: () => (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Import Questions with AI | Evaly",
      },
      {
        name: "description",
        content: "Import questions from files, text, or URLs using AI",
      },
    ],
  }),
});

function RouteComponent() {


  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
     
    </div>
  );
}
