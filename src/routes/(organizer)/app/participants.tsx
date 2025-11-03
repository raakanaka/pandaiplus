import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(organizer)/app/participants')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Participants</h1>
        <p className="text-muted-foreground mt-1">
          Manage and monitor all participants across your tests
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center justify-center border rounded-lg p-12 text-center">
        <h2 className="text-lg font-medium">Coming Soon</h2>
        <p className="text-muted-foreground mt-2">
          Participant management features will be available soon
        </p>
      </div>
    </div>
  )
}
