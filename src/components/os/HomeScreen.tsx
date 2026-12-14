import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Lock, MessageCircleHeart, Search, SlidersHorizontal, User } from 'lucide-react'
import { desktopItems, featuredProjects, getNode, notes, profile, wallpapers } from '@/data/content'
import { cdn } from '@/lib/img'
import { fmtAmPm, fmtMenuDate, fmtTime, useNow } from '@/lib/clock'
import { cn } from '@/lib/utils'
import { AppIcon, AppleLogo, Battery, NodeIcon, Signal, Wifi, type AppId } from './icons'
import { APP_META, useOs, type Win } from './os-context'
import { AboutApp, DocApp, FinderApp, PreviewApp } from './apps/files'
import { MailApp, MessagesApp } from './apps/messaging'
import { PhotoBoothApp, PhotosApp } from './apps/media'
import { CalendarApp, MusicApp, NotesApp, SafariApp } from './apps/extras'

const APP_LABEL: Record<AppId, string> = {
  finder: 'Finder',
  mail: 'Mail',
  messages: 'Messages',
  safari: 'Safari',
  music: 'Music',
  photos: 'Photos',
  notes: 'Notes',
  calendar: 'Calendar',
  photobooth: 'Photo Booth',
}

function WinContent({ win }: { win: Win }) {
  switch (win.kind) {
    case 'finder':
      return <FinderApp win={win} />
    case 'mail':
      return <MailApp win={win} />
    case 'messages':
      return <MessagesApp win={win} />
    case 'photobooth':
      return <PhotoBoothApp win={win} />
    case 'photos':
      return <PhotosApp win={win} />
    case 'notes':
      return <NotesApp win={win} />
    case 'safari':
      return <SafariApp win={win} />
    case 'music':
      return <MusicApp win={win} />
    case 'calendar':
      return <CalendarApp win={win} />
    case 'doc':
      return <DocApp win={win} />
    case 'preview':
      return <PreviewApp win={win} />
    case 'about':
      return <AboutApp win={win} />
  }
}

export function HomeScreen({ revealed }: { revealed: boolean }) {
  const { mode, wins } = useOs()
  const now = useNow(15000)
  const visible = wins.filter((w) => !w.minimized)
  const top = visible.length ? visible.reduce((a, b) => (a.z > b.z ? a : b)) : null
  const width = mode === 'desktop' ? 2200 : 1400

  return (
    <div className="absolute inset-0" data-revealed={revealed}>
      <div
        className="wallpaper wallpaper-home"
        style={{ backgroundImage: `url(${cdn(wallpapers.home, width, { q: 85 })})` }}
      />
      {mode === 'desktop' ? (
        <>
          <MenuBar now={now} />
          <DesktopWidgets now={now} revealed={revealed} />
          <DesktopIcons />
          {visible.map((w) => (
            <WinContent key={w.id} win={w} />
          ))}
          <Dock now={now} />
        </>
      ) : (
        <>
          <StatusBar now={now} />
          <TouchHome now={now} revealed={revealed} />
          {top && <WinContent key={top.id} win={top} />}
        </>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- Menu bar */

function MenuBar({ now }: { now: Date | null }) {
  const { open, lock, activeId, wins } = useOs()
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const active = wins.find((w) => w.id === activeId)
  const appName = active ? (active.kind in APP_LABEL ? APP_LABEL[active.kind as AppId] : APP_META[active.kind].title) : 'Finder'

  useEffect(() => {
    if (!menu) return
    const off = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(false)
    }
    window.addEventListener('pointerdown', off)
    return () => window.removeEventListener('pointerdown', off)
  }, [menu])

  return (
    <div className="menubar">
      <div ref={ref} className="relative">
        <button className="menu-item flex items-center" data-open={menu} aria-label="Apple menu" onClick={() => setMenu((m) => !m)}>
          <AppleLogo size={15} />
        </button>
        {menu && (
          <div className="menu-pop glass glass-light top-7 left-0">
            <button
              onClick={() => {
                setMenu(false)
                open('about')
              }}
            >
              <User size={14} /> About Khai
            </button>
            <button
              onClick={() => {
                setMenu(false)
                open('mail')
              }}
            >
              <MessageCircleHeart size={14} /> Send an anonymous message…
            </button>
            <hr />
            <button
              onClick={() => {
                setMenu(false)
                lock()
              }}
            >
              <Lock size={14} /> Lock Screen
            </button>
          </div>
        )}
      </div>
      <span className="font-bold">{appName}</span>
      {['File', 'Edit', 'View', 'Go', 'Window', 'Help'].map((m) => (
        <span key={m} className="menu-item hidden lg:inline">
          {m}
        </span>
      ))}
      <div className="ml-auto flex items-center gap-4">
        <Battery />
        <Wifi />
        <Search size={14} strokeWidth={2.4} />
        <SlidersHorizontal size={14} strokeWidth={2.4} />
        <span className="tabular-nums">
          {fmtMenuDate(now)}&nbsp;&nbsp;{fmtAmPm(now)}
        </span>
      </div>
    </div>
  )
}

function StatusBar({ now }: { now: Date | null }) {
  return (
    <div className="statusbar">
      <span className="tabular-nums">{fmtTime(now)}</span>
      <span className="flex items-center gap-1.5">
        <Signal />
        <Wifi />
        <Battery />
      </span>
    </div>
  )
}

/* ---------------------------------------------------------------- Widgets */

function ProfileWidget({ compact }: { compact?: boolean }) {
  const { open } = useOs()
  return (
    <div className="widget glass glass-light h-full p-4 flex flex-col">
      <div className="flex items-center gap-3">
        <img
          src={cdn(profile.avatar, 200, { h: 200 })}
          alt={profile.name}
          className={cn('rounded-full object-cover ring-2 ring-white shadow-md flex-none', compact ? 'w-12 h-12' : 'w-14 h-14')}
        />
        <div className="min-w-0">
          <div className="text-[17px] font-bold tracking-tight leading-tight">{profile.name}</div>
          <div className="text-[12px] text-black/55">{profile.role}</div>
          <div className="text-[11px] text-black/40">{profile.school}</div>
        </div>
      </div>
      {!compact && <p className="text-[12px] leading-snug text-black/65 mt-3 line-clamp-3">{profile.bio}</p>}
      <div className="mt-auto pt-3 flex gap-2">
        <button
          onClick={() => open('mail')}
          className="flex-1 pill h-8 text-white text-[12px] font-semibold shadow-sm active:scale-95 transition"
          style={{ background: 'linear-gradient(180deg,#2c95ff,#0a7cff)' }}
        >
          Message me
        </button>
        <button onClick={() => open('finder', { folderId: 'projects' })} className="flex-1 pill h-8 text-[12px] font-semibold glass glass-light glass-btn">
          Projects
        </button>
      </div>
    </div>
  )
}

function ClockWidget({ now }: { now: Date | null }) {
  const [t, setT] = useState<Date | null>(null)
  useEffect(() => {
    setT(new Date())
    const id = setInterval(() => setT(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  const d = t ?? now
  const s = d ? d.getSeconds() : 0
  const m = d ? d.getMinutes() + s / 60 : 0
  const h = d ? (d.getHours() % 12) + m / 60 : 0
  const hand = (deg: number, w: number, len: number, color: string) => (
    <span
      className="absolute left-1/2 bottom-1/2 origin-bottom rounded-full"
      style={{ width: w, height: `${len}%`, marginLeft: -w / 2, background: color, transform: `rotate(${deg}deg)` }}
    />
  )
  return (
    <div className="widget glass glass-light h-full p-3 grid place-items-center" style={{ animationDelay: '60ms' }}>
      <div className="relative aspect-square h-full max-h-full rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,.06),0_4px_14px_rgba(0,0,0,.08)]">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-[6%] h-[44%] origin-bottom"
            style={{ transform: `translateX(-50%) rotate(${i * 30}deg)` }}
          >
            <span className="block mx-auto rounded-full bg-black/70" style={{ width: i % 3 ? 1.5 : 2.5, height: i % 3 ? 5 : 8 }} />
          </span>
        ))}
        {d && hand(h * 30, 4, 26, '#1d1d1f')}
        {d && hand(m * 6, 3, 36, '#1d1d1f')}
        {d && hand(s * 6, 1.5, 40, '#ff9500')}
        <span className="absolute left-1/2 top-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-[#ff9500] ring-2 ring-white" />
      </div>
    </div>
  )
}

function CalendarWidget({ now }: { now: Date | null }) {
  const { open } = useOs()
  if (!now) return <div className="widget glass glass-light h-full" />
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay()
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  return (
    <button onClick={() => open('calendar')} className="widget glass glass-light h-full w-full p-3 text-left flex flex-col" style={{ animationDelay: '120ms' }}>
      <div className="text-[11px] font-bold text-[#ff3b30] uppercase tracking-wide">
        {now.toLocaleDateString('en-US', { month: 'long' })}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5 mt-1 text-[9.5px] text-center flex-1 content-start">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="font-bold text-black/35">
            {d}
          </span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span
            key={i}
            className="font-semibold rounded-full aspect-square grid place-items-center"
            style={i + 1 === now.getDate() ? { background: '#ff3b30', color: '#fff' } : undefined}
          >
            {i + 1}
          </span>
        ))}
      </div>
    </button>
  )
}

function ProjectsWidget() {
  const { openNode } = useOs()
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % featuredProjects.length), 4500)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="widget glass glass-light h-full relative overflow-hidden" style={{ animationDelay: '180ms' }}>
      {featuredProjects.map((id, k) => {
        const n = getNode(id)!
        if (n.kind !== 'doc') return null
        return (
          <button
            key={id}
            onClick={() => openNode(id)}
            className="absolute inset-0 transition-opacity duration-1000 text-left"
            style={{ opacity: k === i ? 1 : 0, pointerEvents: k === i ? 'auto' : 'none' }}
            aria-hidden={k !== i}
            tabIndex={k === i ? 0 : -1}
          >
            <img src={cdn(n.cover!, 640, { h: 400 })} alt="" className="absolute inset-0 w-full h-full object-cover scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
            <span className="absolute left-3 bottom-3 right-3 text-white">
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-75">Featured project</span>
              <span className="block text-[15px] font-bold leading-tight">{n.title}</span>
              <span className="block text-[11px] opacity-80">{n.subtitle}</span>
            </span>
          </button>
        )
      })}
      <span className="absolute top-2.5 right-3 flex gap-1">
        {featuredProjects.map((_, k) => (
          <span key={k} className="w-1.5 h-1.5 rounded-full transition" style={{ background: k === i ? '#fff' : 'rgba(255,255,255,.45)' }} />
        ))}
      </span>
    </div>
  )
}

function NoteWidget() {
  const { open } = useOs()
  const n = notes.find((x) => x.id === 'next')!
  return (
    <button onClick={() => open('notes')} className="widget glass glass-light h-full w-full text-left p-3.5 flex flex-col" style={{ animationDelay: '240ms' }}>
      <span className="text-[11px] font-bold text-[#e0a800] uppercase tracking-wide">Notes</span>
      <span className="text-[13px] font-bold mt-0.5">{n.title}</span>
      <span className="text-[11.5px] text-black/60 leading-snug mt-1 line-clamp-4">{n.body.join('\n')}</span>
    </button>
  )
}

function DesktopWidgets({ now, revealed }: { now: Date | null; revealed: boolean }) {
  const { screen } = useOs()
  const scale = Math.min(1, (screen.h - 130) / 560)
  if (!revealed) return null
  return (
    <div
      className="absolute left-4 top-11 w-[340px] grid grid-cols-2 gap-3 origin-top-left"
      style={{ transform: `scale(${scale})`, gridTemplateRows: '172px 156px 180px' }}
    >
      <div className="col-span-2">
        <ProfileWidget />
      </div>
      <ClockWidget now={now} />
      <CalendarWidget now={now} />
      <div className="col-span-2">
        <ProjectsWidget />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Desktop icons */

function DesktopIcons() {
  const { openNode, screen } = useOs()
  const [sel, setSel] = useState<string | null>(null)
  const rows = Math.max(3, Math.floor((screen.h - 140) / 104))
  return (
    <div
      className="absolute top-10 right-3 grid gap-x-1 gap-y-1"
      style={{
        gridAutoFlow: 'column',
        gridTemplateRows: `repeat(${rows}, 100px)`,
        direction: 'rtl',
      }}
      onPointerDown={(e) => e.target === e.currentTarget && setSel(null)}
    >
      {desktopItems.map((id, i) => {
        const n = getNode(id)!
        return (
          <button
            key={id}
            className="desk-icon fade-in"
            style={{ direction: 'ltr', animationDelay: `${200 + i * 50}ms` }}
            data-selected={sel === id}
            onClick={() => setSel(id)}
            onDoubleClick={() => openNode(id)}
            onKeyDown={(e) => e.key === 'Enter' && openNode(id)}
          >
            <span className="art h-[66px] w-[80px] grid place-items-center">
              <NodeIcon node={n} size={58} />
            </span>
            <span className="label">{n.name}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- Dock */

const DESKTOP_DOCK: AppId[] = ['finder', 'messages', 'mail', 'safari', 'photobooth', 'photos', 'music', 'calendar', 'notes']

function Dock({ now }: { now: Date | null }) {
  const { open, openNode, wins, bounce } = useOs()
  const running = new Set(wins.map((w) => w.kind))
  const minimizedDocs = wins.filter((w) => w.minimized && (w.kind === 'doc' || w.kind === 'preview' || w.kind === 'about'))
  return (
    <div className="dock-wrap">
      <nav className="dock glass glass-light" aria-label="Dock">
        {DESKTOP_DOCK.map((app) => (
          <button key={app} className={cn('dock-item', bounce === app && 'bounce')} onClick={() => open(app)} aria-label={APP_LABEL[app]}>
            <span className="tip glass glass-light">{APP_LABEL[app]}</span>
            <AppIcon app={app} size={50} now={now} />
            {running.has(app) && <span className="dot" />}
          </button>
        ))}
        <span className="dock-sep" />
        {['projects', 'school'].map((id) => (
          <button key={id} className="dock-item" onClick={() => openNode(id)} aria-label={getNode(id)!.name}>
            <span className="tip glass glass-light">{getNode(id)!.name}</span>
            <span className="w-[50px] h-[50px] grid place-items-center">
              <NodeIcon node={getNode(id)!} size={48} />
            </span>
          </button>
        ))}
        {minimizedDocs.map((w) => (
          <button key={w.id} className="dock-item" onClick={() => open(w.kind, { nodeId: w.nodeId })} aria-label={w.title}>
            <span className="tip glass glass-light">{w.title}</span>
            <span className="w-[50px] h-[50px] grid place-items-center">
              {w.nodeId ? <NodeIcon node={getNode(w.nodeId)!} size={44} /> : <User size={30} />}
            </span>
            <span className="dot" />
          </button>
        ))}
      </nav>
    </div>
  )
}

/* ---------------------------------------------------------------- Touch home */

function Tile({ label, onClick, children, delay = 0 }: { label: string; onClick: () => void; children: ReactNode; delay?: number }) {
  return (
    <button className="app-tile fade-in" onClick={onClick} style={{ animationDelay: `${delay}ms` }}>
      {children}
      <span className="label">{label}</span>
    </button>
  )
}

function TouchHome({ now, revealed }: { now: Date | null; revealed: boolean }) {
  const { open, openNode, screen } = useOs()
  const wide = screen.w >= 640
  const cols = screen.w >= 1000 ? 8 : wide ? 6 : 4
  const icon = wide ? 64 : Math.min(62, Math.floor((screen.w - 40) / 4 - 26))
  const cell = icon + 30
  const dockApps: AppId[] = wide
    ? ['messages', 'safari', 'mail', 'photobooth', 'photos', 'music', 'notes']
    : ['mail', 'messages', 'safari', 'photobooth']
  const gridApps: AppId[] = wide
    ? ['finder', 'calendar']
    : ['finder', 'photos', 'calendar', 'music', 'notes']

  if (!revealed) return null

  return (
    <>
      <div className="absolute inset-0 overflow-y-auto no-scrollbar pt-12 pb-[120px]" style={{ paddingInline: wide ? 28 : 18 }}>
        <div className="home-grid mx-auto max-w-[1100px]" style={{ ['--cols' as string]: cols, ['--cell' as string]: `${cell}px` }}>
          <div style={{ gridColumn: `span 4`, gridRow: 'span 2' }}>
            <ProfileWidget compact={!wide} />
          </div>
          <div style={{ gridColumn: 'span 2', gridRow: 'span 2' }}>
            <ClockWidget now={now} />
          </div>
          <div style={{ gridColumn: 'span 2', gridRow: 'span 2' }}>
            <CalendarWidget now={now} />
          </div>
          {gridApps.map((a, i) => (
            <Tile key={a} label={APP_LABEL[a] === 'Finder' ? 'Files' : APP_LABEL[a]} onClick={() => open(a)} delay={100 + i * 30}>
              <AppIcon app={a} size={icon} now={now} />
            </Tile>
          ))}
          <div style={{ gridColumn: 'span 4', gridRow: 'span 2' }}>
            <ProjectsWidget />
          </div>
          {desktopItems.map((id, i) => {
            const n = getNode(id)!
            return (
              <Tile key={id} label={n.name.replace(/\.(docx|pdf|pages|txt)$/, '')} onClick={() => openNode(id)} delay={200 + i * 30}>
                <span className="grid place-items-center" style={{ width: icon, height: icon }}>
                  <NodeIcon node={n} size={icon * 0.9} />
                </span>
              </Tile>
            )
          })}
          {wide && (
            <div style={{ gridColumn: 'span 2', gridRow: 'span 2' }}>
              <NoteWidget />
            </div>
          )}
        </div>
      </div>
      <div className="dock-wrap" style={{ bottom: 12 }}>
        <nav className="dock glass glass-light !rounded-[30px] !p-3 !gap-4" aria-label="Dock">
          {dockApps.map((app) => (
            <button key={app} className="dock-item" onClick={() => open(app)} aria-label={APP_LABEL[app]}>
              <AppIcon app={app} size={icon} now={now} />
            </button>
          ))}
        </nav>
      </div>
    </>
  )
}
