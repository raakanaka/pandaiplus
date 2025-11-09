

import { CircleCheckIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon, InfoIcon } from "lucide-react"
import { Toaster as Sonner } from "sonner"
import { useTheme } from "../theme-provider"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const {theme} = useTheme()
  return (
    <Sonner
      className="toaster group"
      position="bottom-center"
      theme={theme === "dark" ? "dark" : "light"}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        style: {
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
          border: "1px solid var(--secondary)",
          borderRadius: "var(--radius)",
        }
      }}
      {...props}
    />
  )
}

export { Toaster }