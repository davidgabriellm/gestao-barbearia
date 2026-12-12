"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"

import { cn } from "@/lib/utils"
import { toastManagers, toastPositions, type ToastPosition } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, AlertCircleIcon, Cancel01Icon, CheckmarkCircle02Icon, Delete02Icon, Loading03Icon } from "@hugeicons/core-free-icons"

const viewportPositions = {
  top: "inset-x-4 top-4 mx-auto",
  bottom: "inset-x-4 bottom-4 mx-auto [--toast-stack-direction:-1] [--toast-enter-y:1rem]",
  left: "top-1/2 left-4 [--toast-enter-x:-1rem] [--toast-enter-y:0px]",
  right: "top-1/2 right-4 [--toast-enter-x:1rem] [--toast-enter-y:0px]",
} satisfies Record<ToastPosition, string>

const swipeDirections = { top: "up", bottom: "down", left: "left", right: "right" } as const
const defaultToastDuration = 4000

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function ToastViewport({ className, position = "top", ...props }: ToastPrimitive.Viewport.Props & {
  position?: ToastPosition
}) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      data-position={position}
      className={cn(
        "group/toast-viewport pointer-events-none fixed z-60 w-[calc(100%-2rem)] max-w-sm outline-none",
        viewportPositions[position],
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto absolute top-0 right-0 z-[calc(1000-var(--toast-index))] w-full origin-top rounded-2xl border bg-popover text-popover-foreground shadow-[0_16px_36px_-12px_rgba(0,0,0,0.55)] will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[type=success]:border-emerald-400/30 data-[type=success]:bg-emerald-950 data-[type=success]:bg-linear-to-br data-[type=success]:from-emerald-800/80 data-[type=success]:to-transparent data-[type=success]:text-emerald-50 data-[type=success]:[--toast-accent:var(--color-emerald-300)]",
        "data-[type=error]:border-red-400/30 data-[type=error]:bg-red-950 data-[type=error]:bg-linear-to-br data-[type=error]:from-red-800/80 data-[type=error]:to-transparent data-[type=error]:text-red-50 data-[type=error]:[--toast-accent:var(--color-red-300)]",
        "data-[type=info]:border-sky-300 data-[type=info]:bg-sky-100 data-[type=info]:bg-linear-to-br data-[type=info]:from-white/70 data-[type=info]:to-transparent data-[type=info]:text-sky-950 data-[type=info]:[--toast-accent:var(--color-sky-700)]",
        "group-data-[position=bottom]/toast-viewport:top-auto group-data-[position=bottom]/toast-viewport:bottom-0 group-data-[position=bottom]/toast-viewport:origin-bottom",
        "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc((var(--toast-offset-y)+var(--toast-index)*var(--gap))*var(--toast-stack-direction,1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc((var(--toast-index)*var(--peek)+var(--shrink)*var(--height))*var(--toast-stack-direction,1)+var(--toast-swipe-movement-y)))_scale(var(--scale))] [transition:transform_525ms_cubic-bezier(0.18,0.9,0.32,1.15),opacity_280ms_ease-out,height_180ms_ease-out] data-ending-style:[transition-duration:220ms] motion-reduce:transition-none",
        "after:absolute after:bottom-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-[''] group-data-[position=bottom]/toast-viewport:after:top-full group-data-[position=bottom]/toast-viewport:after:bottom-auto",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-limited:opacity-0 data-starting-style:opacity-0 data-starting-style:[transform:translate(var(--toast-enter-x,0px),var(--toast-enter-y,-1.5rem))_scale(0.92)]",
        "data-ending-style:opacity-0 [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translate(var(--toast-enter-x,0px),var(--toast-enter-y,-1.5rem))_scale(0.96)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "relative flex h-full items-center gap-3.5 overflow-hidden rounded-[inherit] px-4 pt-4 pb-5 transition-opacity duration-250 ease-out data-behind:opacity-0 data-expanded:opacity-100 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm leading-5 font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-sm text-current/75", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Fechar notificação"
      render={render}
      className={cn(
        "relative shrink-0 rounded-full text-current/75 hover:bg-current/10 hover:text-current focus-visible:ring-current/50",
        className
      )}
      {...props}
    >
      {children ?? (
        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden="true" />
      )}
    </ToastPrimitive.Close>
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === "success") {
    icon = (
      <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} aria-hidden="true" />
    )
  }

  if (type === "info") {
    icon = (
      <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} aria-hidden="true" />
    )
  }

  if (type === "warning") {
    icon = (
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} aria-hidden="true" />
    )
  }

  if (type === "error") {
    icon = (
      <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
    )
  }

  if (type === "loading") {
    icon = (
      <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="animate-spin" aria-hidden="true" />
    )
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="grid size-10 shrink-0 place-items-center rounded-xl bg-current/12 text-[color:var(--toast-accent,currentColor)] ring-1 ring-current/20 motion-safe:animate-[toast-icon-enter_480ms_cubic-bezier(0.18,0.9,0.32,1.15)_both] [&_svg]:pointer-events-none [&_svg]:size-5"
    >
      {icon}
    </span>
  )
}

function ToastProgress({ duration }: { duration: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-current/15">
      <div
        data-slot="toast-progress"
        className="h-full origin-left animate-[toast-countdown_linear_both] rounded-r-full bg-[color:var(--toast-accent,currentColor)] group-data-expanded/toast-viewport:[animation-play-state:paused] group-data-window-blurred/toast-viewport:[animation-play-state:paused]"
        style={{ animationDuration: `${duration}ms` }}
      />
    </div>
  )
}

function ToastList({ position, timeout }: { position: ToastPosition; timeout: number }) {
  const { toasts } = ToastPrimitive.useToastManager()

  return toasts.map((toastItem) => {
    const duration = toastItem.timeout ?? timeout

    return (
      <Toast
        key={toastItem.id}
        toast={toastItem}
        swipeDirection={swipeDirections[position]}
        className={position === "left" || position === "right" ? "-translate-y-1/2" : undefined}
      >
        <ToastContent>
          <ToastIcon type={toastItem.type} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <ToastTitle />
            <ToastDescription />
          </div>
          <ToastAction />
          <ToastClose />
          {duration > 0 && toastItem.type !== "loading" && (
            <ToastProgress key={toastItem.updateKey} duration={duration} />
          )}
        </ToastContent>
      </Toast>
    )
  })
}

function Toaster({ children, timeout = defaultToastDuration, ...props }: Omit<ToastPrimitive.Provider.Props, "toastManager">) {
  const [windowBlurred, setWindowBlurred] = React.useState(false)

  React.useEffect(() => {
    const handleBlur = () => setWindowBlurred(true)
    const handleFocus = () => setWindowBlurred(false)

    window.addEventListener("blur", handleBlur)
    window.addEventListener("focus", handleFocus)
    return () => {
      window.removeEventListener("blur", handleBlur)
      window.removeEventListener("focus", handleFocus)
    }
  }, [])

  return (
    <>
      {children}
      {toastPositions.map((position) => (
        <ToastProvider key={position} toastManager={toastManagers[position]} timeout={timeout} {...props}>
          <ToastPortal>
            <ToastViewport position={position} data-window-blurred={windowBlurred ? "" : undefined}>
              <ToastList position={position} timeout={timeout} />
            </ToastViewport>
          </ToastPortal>
        </ToastProvider>
      ))}
    </>
  )
}

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
}
