import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getNode } from '@/data/content'
import type { AppId } from './icons'

export type Mode = 'desktop' | 'touch'

/** A window is either an app, or a document / image opened from Finder. */
export type WinKind = AppId | 'doc' | 'preview' | 'about'

export interface Win {
  id: string
  kind: WinKind
  title: string
  nodeId?: string
  folderId?: string
  x: number
  y: number
  w: number
  h: number
  z: number
  minimized: boolean
  maximized: boolean
}

export interface Capture {
  id: string
  filter: string
  label: string
  at: number
}

export const APP_META: Record<WinKind, { title: string; w: number; h: number }> = {
  finder: { title: 'Finder', w: 760, h: 470 },
  mail: { title: 'Mail', w: 900, h: 560 },
  messages: { title: 'Messages', w: 720, h: 520 },
  safari: { title: 'Safari', w: 900, h: 580 },
  music: { title: 'Music', w: 780, h: 500 },
  photos: { title: 'Photos', w: 820, h: 540 },
  notes: { title: 'Notes', w: 760, h: 480 },
  calendar: { title: 'Calendar', w: 760, h: 520 },
  photobooth: { title: 'Photo Booth', w: 680, h: 560 },
  doc: { title: 'Document', w: 640, h: 660 },
  preview: { title: 'Preview', w: 620, h: 560 },
  about: { title: 'About Khai', w: 400, h: 470 },
}

interface OsValue {
  mode: Mode
  screen: { w: number; h: number }
  wins: Win[]
  activeId: string | null
  open: (kind: WinKind, opts?: { nodeId?: string; folderId?: string }) => void
  openNode: (nodeId: string) => void
  close: (id: string) => void
  focus: (id: string) => void
  minimize: (id: string) => void
  toggleMax: (id: string) => void
  move: (id: string, x: number, y: number) => void
  setFolder: (id: string, folderId: string) => void
  lock: () => void
  captures: Capture[]
  addCapture: (c: Omit<Capture, 'id' | 'at'>) => void
  bounce: AppId | null
}

const OsContext = createContext<OsValue | null>(null)

export function useOs() {
  const ctx = useContext(OsContext)
  if (!ctx) throw new Error('useOs must be used inside <OsProvider>')
  return ctx
}

export function OsProvider({
  mode,
  screen,
  onLock,
  children,
}: {
  mode: Mode
  screen: { w: number; h: number }
  onLock: () => void
  children: ReactNode
}) {
  const [wins, setWins] = useState<Win[]>([])
  const [captures, setCaptures] = useState<Capture[]>([])
  const [bounce, setBounce] = useState<AppId | null>(null)
  const zRef = useRef(10)
  const screenRef = useRef(screen)
  useEffect(() => {
    screenRef.current = screen
  }, [screen])

  const place = useCallback((kind: WinKind, count: number) => {
    const { w: W, h: H } = screenRef.current
    const meta = APP_META[kind]
    const w = Math.min(meta.w, W - 40)
    const h = Math.min(meta.h, H - 30 - 96)
    const off = (count % 6) * 26
    const x = Math.max(12, Math.min(W - w - 12, (W - w) / 2 + off - 40))
    const y = Math.max(36, Math.min(H - h - 90, 30 + (H - 30 - 90 - h) / 2 + off - 20))
    return { x, y, w, h }
  }, [])

  const open = useCallback<OsValue['open']>(
    (kind, opts = {}) => {
      const id = kind === 'doc' || kind === 'preview' ? `${kind}:${opts.nodeId}` : kind
      const z = ++zRef.current
      if (kind in APP_META && !['doc', 'preview', 'about'].includes(kind)) {
        setBounce(kind as AppId)
        setTimeout(() => setBounce(null), 700)
      }
      setWins((prev) => {
        const existing = prev.find((w) => w.id === id)
        if (existing) {
          return prev.map((w) =>
            w.id === id
              ? { ...w, z, minimized: false, folderId: opts.folderId ?? w.folderId }
              : w,
          )
        }
        const node = opts.nodeId ? getNode(opts.nodeId) : undefined
        const title = node ? node.name : APP_META[kind].title
        return [
          ...prev,
          {
            id,
            kind,
            title,
            nodeId: opts.nodeId,
            folderId: opts.folderId,
            z,
            minimized: false,
            maximized: false,
            ...place(kind, prev.length),
          },
        ]
      })
    },
    [place],
  )

  const openNode = useCallback(
    (nodeId: string) => {
      const node = getNode(nodeId)
      if (!node) return
      if (node.kind === 'folder') open('finder', { folderId: nodeId })
      else if (node.kind === 'image') open('preview', { nodeId })
      else open('doc', { nodeId })
    },
    [open],
  )

  const close = useCallback((id: string) => setWins((p) => p.filter((w) => w.id !== id)), [])
  const focus = useCallback((id: string) => {
    setWins((p) => {
      const top = Math.max(...p.map((w) => w.z))
      const target = p.find((w) => w.id === id)
      if (!target || target.z === top) return p
      const z = ++zRef.current
      return p.map((w) => (w.id === id ? { ...w, z } : w))
    })
  }, [])
  const minimize = useCallback(
    (id: string) => setWins((p) => p.map((w) => (w.id === id ? { ...w, minimized: true } : w))),
    [],
  )
  const toggleMax = useCallback(
    (id: string) => setWins((p) => p.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))),
    [],
  )
  const move = useCallback(
    (id: string, x: number, y: number) => setWins((p) => p.map((w) => (w.id === id ? { ...w, x, y } : w))),
    [],
  )
  const setFolder = useCallback(
    (id: string, folderId: string) =>
      setWins((p) => p.map((w) => (w.id === id ? { ...w, folderId } : w))),
    [],
  )
  const addCapture = useCallback((c: Omit<Capture, 'id' | 'at'>) => {
    setCaptures((p) => [{ ...c, id: Math.random().toString(36).slice(2), at: Date.now() }, ...p].slice(0, 24))
  }, [])

  const visible = wins.filter((w) => !w.minimized)
  const activeId = visible.length ? visible.reduce((a, b) => (a.z > b.z ? a : b)).id : null

  const value = useMemo<OsValue>(
    () => ({
      mode,
      screen,
      wins,
      activeId,
      open,
      openNode,
      close,
      focus,
      minimize,
      toggleMax,
      move,
      setFolder,
      lock: onLock,
      captures,
      addCapture,
      bounce,
    }),
    [mode, screen, wins, activeId, open, openNode, close, focus, minimize, toggleMax, move, setFolder, onLock, captures, addCapture, bounce],
  )

  return <OsContext.Provider value={value}>{children}</OsContext.Provider>
}
