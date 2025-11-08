import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(organizer)/app/")({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: "Dashboard | Evaly",
      },
      {
        name: "description",
        content: "Monitor your test performance and participant activity at a glance",
      },
    ],
  }),
});

function RouteComponent() {
  return (
    <div>
    </div>
  );
}
