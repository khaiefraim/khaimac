import type { CSSProperties, ReactNode } from 'react'
import { cdn } from '@/lib/img'
import type { DocExt, FsNode } from '@/data/content'

export type AppId =
  | 'finder'
  | 'mail'
  | 'messages'
  | 'safari'
  | 'music'
  | 'photos'
  | 'notes'
  | 'calendar'
  | 'photobooth'

const IMAGE_ICONS: Partial<Record<AppId, string>> = {
  mail: '/img/icons/mail.png',
  messages: '/img/icons/messages.png',
  safari: '/img/icons/safari.png',
  music: '/img/icons/music.png',
  photos: '/img/icons/photos.png',
  notes: '/img/icons/notes.png',
}

export function AppIcon({ app, size = 56, now }: { app: AppId; size?: number; now?: Date | null }) {
  const style: CSSProperties = { width: size, height: size }
  const img = IMAGE_ICONS[app]
  let inner: ReactNode
  if (img) {
    inner = <img src={cdn(img, 192)} alt="" draggable={false} />
  } else if (app === 'calendar') {
    inner = <CalendarArt size={size} now={now} />
  } else if (app === 'finder') {
    inner = <FinderArt />
  } else {
    inner = <PhotoBoothArt />
  }
  return (
    <span className="app-icon" style={style} aria-hidden>
      {inner}
    </span>
  )
}

function CalendarArt({ size, now }: { size: number; now?: Date | null }) {
  const d = now ?? null
  return (
    <span
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(#fff, #f2f2f4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
      }}
    >
      <span style={{ color: '#ff3b30', fontWeight: 700, fontSize: size * 0.2, marginTop: size * 0.02 }}>
        {d ? d.toLocaleDateString('en-US', { weekday: 'short' }) : 'Mon'}
      </span>
      <span style={{ color: '#1d1d1f', fontWeight: 500, fontSize: size * 0.5, letterSpacing: '-0.04em' }}>
        {d ? d.getDate() : 14}
      </span>
    </span>
  )
}

function FinderArt() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <defs>
        <linearGradient id="fdL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fb6ff" />
          <stop offset="1" stopColor="#0a66e0" />
        </linearGradient>
        <linearGradient id="fdR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f9ff" />
          <stop offset="1" stopColor="#c9def7" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#fdR)" />
      <path d="M0 0H55C49 22 45 40 44 58H52C51 72 52 86 55 100H0Z" fill="url(#fdL)" />
      <rect x="30" y="30" width="5" height="14" rx="2.5" fill="#0e2a52" />
      <rect x="66" y="30" width="5" height="14" rx="2.5" fill="#0e2a52" />
      <path d="M24 66C38 78 62 78 76 66" stroke="#0e2a52" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function PhotoBoothArt() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <defs>
        <linearGradient id="pbBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5b5b" />
          <stop offset="1" stopColor="#b3121f" />
        </linearGradient>
        <linearGradient id="pbStrip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e4e4ea" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#pbBg)" />
      {[18, 30, 42, 54, 66, 78].map((x) => (
        <path key={x} d={`M${x} 0 Q${x + 4} 50 ${x} 100`} stroke="rgba(0,0,0,.12)" strokeWidth="3" fill="none" />
      ))}
      <g transform="rotate(-10 50 50)">
        <rect x="33" y="12" width="34" height="76" rx="3" fill="url(#pbStrip)" />
        {[16, 39, 62].map((y) => (
          <rect key={y} x="37" y={y} width="26" height="20" rx="1.5" fill="#2b2d35" />
        ))}
        <circle cx="50" cy="26" r="4" fill="#ffcf6b" />
        <circle cx="50" cy="49" r="4" fill="#7fd1ff" />
        <circle cx="50" cy="72" r="4" fill="#ff9bd2" />
      </g>
    </svg>
  )
}

/* ---------- Finder nodes: folders, docs, images ---------- */

const TINTS: Record<string, string> = {
  blue: 'none',
  purple: 'hue-rotate(55deg) saturate(1.1)',
  green: 'hue-rotate(-75deg) saturate(1.1)',
  orange: 'hue-rotate(185deg) saturate(1.4) brightness(1.05)',
}

const EXT_COLORS: Record<DocExt, string> = {
  docx: '#2b6fd6',
  pdf: '#e5383b',
  txt: '#8e8e93',
  ino: '#00979d',
  pages: '#ff9500',
}

export function NodeIcon({ node, size = 64 }: { node: FsNode; size?: number }) {
  if (node.kind === 'folder') {
    return (
      <img
        src={cdn('/img/icons/folder.png', 256)}
        alt=""
        draggable={false}
        style={{
          width: size,
          height: size * 0.8,
          objectFit: 'contain',
          filter: `${TINTS[node.tint ?? 'blue']} drop-shadow(0 2px 3px rgba(0,0,0,.12))`,
        }}
      />
    )
  }
  if (node.kind === 'image') {
    return <Thumb src={node.src} size={size} />
  }
  if (node.cover) {
    return <Thumb src={node.cover} size={size} badge={node.ext} />
  }
  return <DocPage ext={node.ext} size={size} />
}

function Thumb({ src, size, badge }: { src: string; size: number; badge?: DocExt }) {
  return (
    <span
      style={{
        position: 'relative',
        display: 'block',
        width: size * 0.78,
        height: size,
        background: '#fff',
        padding: 3,
        boxShadow: '0 0 0 0.5px rgba(0,0,0,.15), 0 3px 8px rgba(0,0,0,.16)',
      }}
    >
      <img
        src={cdn(src, 160)}
        alt=""
        draggable={false}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      {badge && <ExtBadge ext={badge} size={size} />}
    </span>
  )
}

function ExtBadge({ ext, size }: { ext: DocExt; size: number }) {
  return (
    <span
      style={{
        position: 'absolute',
        bottom: size * 0.08,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: Math.max(8, size * 0.15),
        fontWeight: 800,
        padding: '1px 5px',
        borderRadius: 4,
        background: EXT_COLORS[ext],
        color: '#fff',
        letterSpacing: '0.02em',
        lineHeight: 1.3,
      }}
    >
      {ext.toUpperCase()}
    </span>
  )
}

function DocPage({ ext, size }: { ext: DocExt; size: number }) {
  const w = size * 0.74
  return (
    <span style={{ position: 'relative', display: 'block', width: w, height: size }}>
      <svg viewBox="0 0 74 100" width={w} height={size} style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.18))' }}>
        <path d="M2 2H52L72 22V98H2Z" fill="#fff" stroke="rgba(0,0,0,.12)" strokeWidth="1" />
        <path d="M52 2V22H72" fill="#ececf0" stroke="rgba(0,0,0,.12)" strokeWidth="1" />
        {[32, 40, 48, 56, 64].map((y) => (
          <rect key={y} x="12" y={y} width={y === 64 ? 30 : 50} height="3" rx="1.5" fill="#d9d9de" />
        ))}
      </svg>
      <ExtBadge ext={ext} size={size} />
    </span>
  )
}

/* ---------- Symbols ---------- */

export function AppleLogo({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor" aria-hidden>
      <path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z" />
    </svg>
  )
}

export function Battery({ level = 0.82, dark = true }: { level?: number; dark?: boolean }) {
  const c = dark ? '#1d1d1f' : '#fff'
  return (
    <svg width="25" height="12" viewBox="0 0 25 12" aria-label="Battery">
      <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" fill="none" stroke={c} strokeOpacity=".4" />
      <rect x="2" y="2" width={18 * level} height="8" rx="2" fill={c} />
      <path d="M23 4v4c.8-.3 1.3-1 1.3-2s-.5-1.7-1.3-2z" fill={c} fillOpacity=".45" />
    </svg>
  )
}

export function Signal({ dark = true }: { dark?: boolean }) {
  const c = dark ? '#1d1d1f' : '#fff'
  return (
    <svg width="17" height="11" viewBox="0 0 17 11" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 4.5} y={8 - i * 2.6} width="3" height={3 + i * 2.6} rx="1" fill={c} />
      ))}
    </svg>
  )
}

export function Wifi({ dark = true, size = 15 }: { dark?: boolean; size?: number }) {
  const c = dark ? '#1d1d1f' : '#fff'
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 16 11.5" aria-label="Wi-Fi">
      <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.1-1.2C13.2 1.8 10.7.7 8 .7S2.8 1.8.9 3.6L2 4.8c1.6-1.5 3.7-2.4 6-2.4z" fill={c} />
      <path d="M8 5.6c1.4 0 2.6.5 3.6 1.4l1.1-1.2C11.4 4.6 9.8 3.9 8 3.9s-3.4.7-4.7 1.9L4.4 7c1-.9 2.2-1.4 3.6-1.4z" fill={c} />
      <path d="M8 8.7c.6 0 1.1.2 1.5.6L8 11 6.5 9.3c.4-.4.9-.6 1.5-.6z" fill={c} />
    </svg>
  )
}
