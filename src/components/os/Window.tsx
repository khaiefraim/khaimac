import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useOs, type Win } from './os-context'

interface WindowProps {
  win: Win
  title?: ReactNode
  sidebar?: ReactNode
  toolbar?: ReactNode
  /** content placed left of the title (desktop) */
  leading?: ReactNode
  centerTitle?: boolean
  bodyClassName?: string
  children: ReactNode
}

export function Window(props: WindowProps) {
  const { mode } = useOs()
  return mode === 'touch' ? <Sheet {...props} /> : <DesktopWindow {...props} />
}

function DesktopWindow({ win, title, sidebar, toolbar, leading, centerTitle, bodyClassName, children }: WindowProps) {
  const { focus, move, close, minimize, toggleMax, activeId, screen } = useOs()
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)

  const maxed = win.maximized
  const x = maxed ? 6 : win.x
  const y = maxed ? 34 : win.y
  const w = maxed ? screen.w - 12 : win.w
  const h = maxed ? screen.h - 34 - 84 : win.h

  function onPointerDown(e: RPointerEvent<HTMLDivElement>) {
    focus(win.id)
    const t = e.target as HTMLElement
    if (maxed || e.button !== 0) return
    if (!t.closest('[data-drag]') || t.closest('button, input, textarea, a, select, [data-nodrag]')) return
    drag.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }
  function onPointerMove(e: RPointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const nx = Math.max(-win.w + 120, Math.min(screen.w - 120, d.x + e.clientX - d.px))
    const ny = Math.max(30, Math.min(screen.h - 60, d.y + e.clientY - d.py))
    move(win.id, nx, ny)
  }
  function endDrag() {
    drag.current = null
    setDragging(false)
  }

  return (
    <div
      role="dialog"
      aria-label={typeof title === 'string' ? title : win.title}
      className="window"
      data-active={activeId === win.id}
      data-dragging={dragging}
      style={{ transform: `translate(${x}px, ${y}px)`, width: w, height: h, zIndex: win.z }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="traffic">
        <span style={{ background: '#ff5f57' }} onClick={() => close(win.id)} role="button" aria-label="Close" tabIndex={0}>
          <svg viewBox="0 0 8 8"><path d="M1.5 1.5l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="1.3" /></svg>
        </span>
        <span style={{ background: '#febc2e' }} onClick={() => minimize(win.id)} role="button" aria-label="Minimize" tabIndex={0}>
          <svg viewBox="0 0 8 8"><path d="M1.2 4h5.6" stroke="currentColor" strokeWidth="1.3" /></svg>
        </span>
        <span style={{ background: '#28c840' }} onClick={() => toggleMax(win.id)} role="button" aria-label="Zoom" tabIndex={0}>
          <svg viewBox="0 0 8 8"><path d="M2 2h3L2 5zM6 6H3l3-3z" fill="currentColor" /></svg>
        </span>
      </div>
      {sidebar && (
        <aside className="win-sidebar glass-light scroll-thin" data-drag>
          {sidebar}
        </aside>
      )}
      <div className="win-main">
        <div
          className="win-toolbar"
          data-drag
          onDoubleClick={(e) => {
            if (!(e.target as HTMLElement).closest('button, input')) toggleMax(win.id)
          }}
          style={{ paddingLeft: sidebar ? 14 : 92 }}
        >
          {leading}
          <div className={cn('win-title', centerTitle && 'absolute left-1/2 -translate-x-1/2 pointer-events-none')}>
            {title ?? win.title}
          </div>
          <div className="ml-auto flex items-center gap-1.5">{toolbar}</div>
        </div>
        <div className={cn('win-body scroll-thin', bodyClassName)}>{children}</div>
      </div>
    </div>
  )
}

function Sheet({ win, title, sidebar, toolbar, bodyClassName, children }: WindowProps) {
  const { close } = useOs()
  const start = useRef<number | null>(null)
  return (
    <div className="sheet" role="dialog" aria-label={typeof title === 'string' ? title : win.title}>
      <div className="sheet-top">
        <button
          className="glass glass-light glass-btn pill h-9 pl-2 pr-3.5 flex items-center gap-0.5 font-semibold text-[14px]"
          onClick={() => close(win.id)}
        >
          <ChevronLeft size={18} strokeWidth={2.5} /> Home
        </button>
        <div className="win-title flex-1 text-center min-w-0">{title ?? win.title}</div>
        <div className="flex items-center gap-1 min-w-[84px] justify-end">{toolbar}</div>
      </div>
      {sidebar && <div className="win-sidebar glass glass-light no-scrollbar">{sidebar}</div>}
      <div className={cn('win-body scroll-thin', bodyClassName)}>{children}</div>
      <div
        className="sheet-bottom"
        role="button"
        aria-label="Close app"
        onPointerDown={(e) => (start.current = e.clientY)}
        onPointerUp={(e) => {
          if (start.current !== null && start.current - e.clientY > -4) close(win.id)
          start.current = null
        }}
      >
        <div className="home-indicator" />
      </div>
    </div>
  )
}

/* ---------- sidebar helpers ---------- */

export function SideSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div>
      {title && <div className="side-title">{title}</div>}
      {children}
    </div>
  )
}

export function SideItem({
  icon,
  label,
  active,
  count,
  onClick,
}: {
  icon?: ReactNode
  label: ReactNode
  active?: boolean
  count?: number | string
  onClick?: () => void
}) {
  return (
    <button className="side-item" data-active={!!active} onClick={onClick}>
      {icon}
      <span className="truncate">{label}</span>
      {count !== undefined && <span className="count">{count}</span>}
    </button>
  )
}

export function ToolButton({
  children,
  label,
  onClick,
  disabled,
  className,
}: {
  children: ReactNode
  label: string
  onClick?: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      className={cn('tool-btn glass glass-light glass-btn', className)}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
