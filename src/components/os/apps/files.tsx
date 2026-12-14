import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  FileText,
  Folder,
  HardDrive,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Monitor,
  Send,
} from 'lucide-react'
import { finderSidebar, getNode, profile, type DocBlock, type FsNode } from '@/data/content'
import { cdn } from '@/lib/img'
import { NodeIcon } from '../icons'
import { useOs, type Win } from '../os-context'
import { SideItem, SideSection, ToolButton, Window } from '../Window'

const kindLabel = (n: FsNode) =>
  n.kind === 'folder'
    ? 'Folder'
    : n.kind === 'image'
      ? 'JPEG image'
      : { docx: 'Word document', pdf: 'PDF document', txt: 'Plain text', ino: 'Arduino sketch', pages: 'Pages document' }[n.ext]

/* ---------------------------------------------------------------- Finder */

export function FinderApp({ win }: { win: Win }) {
  const { setFolder, openNode, mode } = useOs()
  const folderId = win.folderId ?? 'desktop'
  const folder = getNode(folderId)
  const [history, setHistory] = useState<string[]>([folderId])
  const [pos, setPos] = useState(0)
  const [view, setView] = useState<'icons' | 'list'>('icons')
  const [selected, setSelected] = useState<string | null>(null)

  // keep history in sync if the folder was changed from outside (dock, desktop)
  if (history[pos] !== folderId) {
    const next = [...history.slice(0, pos + 1), folderId]
    setHistory(next)
    setPos(next.length - 1)
  }

  const go = (id: string) => {
    setSelected(null)
    setFolder(win.id, id)
  }
  const step = (d: number) => {
    const p = pos + d
    if (p < 0 || p >= history.length) return
    setPos(p)
    setSelected(null)
    setFolder(win.id, history[p])
  }
  const activate = (id: string) => {
    const n = getNode(id)
    if (n?.kind === 'folder') go(id)
    else openNode(id)
  }

  const children = folder && folder.kind === 'folder' ? folder.children.map((c) => getNode(c)!).filter(Boolean) : []
  const icon = (id: string) =>
    id === 'desktop' ? <Monitor size={16} /> : id === 'pictures' ? <ImageIcon size={16} /> : <Folder size={16} />

  return (
    <Window
      win={win}
      title={folder?.name ?? 'Finder'}
      leading={
        <div className="flex gap-1">
          <ToolButton label="Back" onClick={() => step(-1)} disabled={pos === 0}>
            <ChevronLeft size={17} />
          </ToolButton>
          <ToolButton label="Forward" onClick={() => step(1)} disabled={pos >= history.length - 1}>
            <ChevronRight size={17} />
          </ToolButton>
        </div>
      }
      toolbar={
        <div className="glass glass-light pill flex p-0.5">
          {(['icons', 'list'] as const).map((v) => (
            <button
              key={v}
              aria-label={v === 'icons' ? 'Icon view' : 'List view'}
              onClick={() => setView(v)}
              className="w-9 h-7 grid place-items-center rounded-full transition"
              style={{ background: view === v ? 'rgba(0,0,0,.09)' : undefined }}
            >
              {v === 'icons' ? <LayoutGrid size={15} /> : <List size={15} />}
            </button>
          ))}
        </div>
      }
      sidebar={
        <>
          <SideSection title="Favourites">
            {finderSidebar.map((s) => (
              <SideItem key={s.id} icon={icon(s.id)} label={s.label} active={folderId === s.id} onClick={() => go(s.id)} />
            ))}
          </SideSection>
          {mode === 'desktop' && (
            <SideSection title="Locations">
              <SideItem icon={<Cloud size={16} />} label="iCloud Drive" onClick={() => go('projects')} />
              <SideItem icon={<HardDrive size={16} />} label="Khai’s MacBook" onClick={() => go('desktop')} />
            </SideSection>
          )}
        </>
      }
      bodyClassName="flex flex-col bg-white/60"
    >
      <div className="flex-1 overflow-auto scroll-thin" onClick={() => setSelected(null)}>
        {view === 'icons' ? (
          <div className="grid gap-2 p-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))' }}>
            {children.map((n) => (
              <button
                key={n.id}
                className="desk-icon mx-auto"
                data-selected={selected === n.id}
                onClick={(e) => {
                  e.stopPropagation()
                  if (mode === 'touch') activate(n.id)
                  else setSelected(n.id)
                }}
                onDoubleClick={() => activate(n.id)}
                onKeyDown={(e) => e.key === 'Enter' && activate(n.id)}
              >
                <span className="art h-[72px] w-[84px] grid place-items-center">
                  <NodeIcon node={n} size={60} />
                </span>
                <span className="label">{n.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <table className="w-full text-[12.5px]">
            <thead className="text-left text-[11px] text-black/45 sticky top-0 bg-white/80 backdrop-blur">
              <tr>
                <th className="font-semibold py-1.5 pl-4">Name</th>
                <th className="font-semibold">Date Modified</th>
                <th className="font-semibold">Size</th>
                <th className="font-semibold pr-4 hidden sm:table-cell">Kind</th>
              </tr>
            </thead>
            <tbody>
              {children.map((n, i) => (
                <tr
                  key={n.id}
                  className="cursor-default"
                  style={{
                    background: selected === n.id ? 'var(--blue)' : i % 2 ? 'rgba(0,0,0,.03)' : undefined,
                    color: selected === n.id ? '#fff' : undefined,
                  }}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (mode === 'touch') activate(n.id)
                    else setSelected(n.id)
                  }}
                  onDoubleClick={() => activate(n.id)}
                >
                  <td className="py-1.5 pl-4">
                    <span className="flex items-center gap-2">
                      <span className="w-5 grid place-items-center">
                        <NodeIcon node={n} size={18} />
                      </span>
                      {n.name}
                    </span>
                  </td>
                  <td className="opacity-70">{n.kind === 'folder' ? '—' : n.modified}</td>
                  <td className="opacity-70">{n.kind === 'folder' ? `${n.children.length} items` : n.size}</td>
                  <td className="opacity-70 pr-4 hidden sm:table-cell">{kindLabel(n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="flex-none h-7 border-t border-black/5 text-[11px] text-black/45 grid place-items-center">
        {children.length} items · {mode === 'desktop' ? 'Double-click to open' : 'Tap to open'}
      </div>
    </Window>
  )
}

/* ---------------------------------------------------------------- Documents */

function Block({ b }: { b: DocBlock }) {
  switch (b.t) {
    case 'h2':
      return <h2>{b.text}</h2>
    case 'p':
      return <p className="mt-2">{b.text}</p>
    case 'ul':
      return (
        <ul className="mt-2">
          {b.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )
    case 'code':
      return <pre>{b.text}</pre>
    case 'img':
      return (
        <figure className="my-4">
          <img src={cdn(b.src, 1000)} alt={b.caption ?? ''} className="rounded-lg w-full" />
          {b.caption && <figcaption className="text-xs text-black/50 mt-1">{b.caption}</figcaption>}
        </figure>
      )
    case 'meta':
      return (
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4">
          {b.items.map(([k, v]) => (
            <div key={k} className="rounded-xl bg-black/[.035] px-3 py-2">
              <dt className="text-[10.5px] uppercase tracking-wide text-black/45 font-semibold">{k}</dt>
              <dd className="text-[13px] font-semibold leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      )
  }
}

export function DocApp({ win }: { win: Win }) {
  const { open } = useOs()
  const node = win.nodeId ? getNode(win.nodeId) : undefined
  if (!node || node.kind !== 'doc') return null
  const code = node.ext === 'ino' || node.ext === 'txt'
  return (
    <Window
      win={win}
      title={
        <span className="flex items-center gap-2">
          <FileText size={15} className="opacity-60" />
          {node.name}
        </span>
      }
      toolbar={
        <ToolButton label="Message Khai about this" onClick={() => open('mail')}>
          <Send size={15} />
        </ToolButton>
      }
      bodyClassName={code ? 'bg-[#1c1d21]' : 'bg-[#e8e8ec] p-3 sm:p-6'}
    >
      {code ? (
        <div className="paper !bg-transparent !shadow-none !p-0 !max-w-none !text-[#e6e6ea]">
          {node.blocks.map((b, i) =>
            b.t === 'code' ? (
              <pre key={i} className="!rounded-none !bg-transparent">
                {b.text}
              </pre>
            ) : (
              <div key={i} className="p-6 font-mono text-[13px] leading-7">
                {b.t === 'ul' && b.items.map((it) => <div key={it}>{it}</div>)}
              </div>
            ),
          )}
        </div>
      ) : (
        <article className="paper fade-in">
          {node.cover && (
            <img
              src={cdn(node.cover, 1100, { h: 520 })}
              alt=""
              className="w-full aspect-[2.1/1] object-cover rounded-xl mb-6"
            />
          )}
          <h1>{node.title}</h1>
          {node.subtitle && <p className="text-[13px] text-black/50 mt-1 font-semibold">{node.subtitle}</p>}
          {node.blocks.map((b, i) => (
            <Block key={i} b={b} />
          ))}
          <p className="mt-8 pt-4 border-t border-black/5 text-[11px] text-black/40">
            {profile.name} · Last edited {node.modified}
          </p>
        </article>
      )}
    </Window>
  )
}

export function PreviewApp({ win }: { win: Win }) {
  const node = win.nodeId ? getNode(win.nodeId) : undefined
  if (!node || node.kind !== 'image') return null
  return (
    <Window win={win} title={node.name} bodyClassName="bg-[#1d1d1f] grid place-items-center p-4">
      <img src={cdn(node.src, 1400)} alt={node.name} className="max-w-full max-h-full object-contain rounded-md fade-in" />
    </Window>
  )
}

/* ---------------------------------------------------------------- About */

export function AboutApp({ win }: { win: Win }) {
  const { open } = useOs()
  return (
    <Window win={win} title="" bodyClassName="flex flex-col items-center text-center px-8 pb-8">
      <img
        src={cdn(profile.avatar, 320, { h: 320 })}
        alt={profile.name}
        className="w-28 h-28 rounded-full object-cover shadow-lg ring-4 ring-white"
      />
      <h2 className="mt-4 text-[22px] font-bold tracking-tight">{profile.name}</h2>
      <p className="text-[13px] text-black/50">
        {profile.role} · {profile.school}
      </p>
      <dl className="mt-5 w-full text-[12.5px] grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-left">
        <dt className="text-black/45 text-right">Chip</dt>
        <dd className="font-semibold">Curiosity Pro, 12-core</dd>
        <dt className="text-black/45 text-right">Memory</dt>
        <dd className="font-semibold">Every bug ever fixed</dd>
        <dt className="text-black/45 text-right">Skills</dt>
        <dd className="font-semibold">{profile.skills.slice(0, 4).join(', ')}</dd>
        <dt className="text-black/45 text-right">macOS</dt>
        <dd className="font-semibold">Khai 26</dd>
      </dl>
      <button
        className="mt-6 pill px-5 h-9 text-white font-semibold text-[13px] shadow-md"
        style={{ background: 'linear-gradient(180deg,#2c95ff,#0a7cff)' }}
        onClick={() => open('mail')}
      >
        Send me an anonymous message
      </button>
    </Window>
  )
}
