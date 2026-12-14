import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Library,
  ListMusic,
  Lock,
  Pause,
  Play,
  RotateCw,
  Shield,
  SkipBack,
  SkipForward,
  Sparkles,
  StickyNote,
} from 'lucide-react'
import { featuredProjects, getNode, musicTracks, notes, profile, weeklyEvents } from '@/data/content'
import { cdn } from '@/lib/img'
import { NodeIcon } from '../icons'
import { useOs, type Win } from '../os-context'
import { SideItem, SideSection, ToolButton, Window } from '../Window'

/* ---------------------------------------------------------------- Notes */

export function NotesApp({ win }: { win: Win }) {
  const { mode } = useOs()
  const [id, setId] = useState(notes[0].id)
  const note = notes.find((n) => n.id === id) ?? notes[0]
  return (
    <Window
      win={win}
      title={note.title}
      sidebar={
        <SideSection title="iCloud · Notes">
          {notes.map((n) =>
            mode === 'touch' ? (
              <SideItem key={n.id} label={n.title} active={n.id === id} onClick={() => setId(n.id)} />
            ) : (
              <button
                key={n.id}
                className="side-item !items-start !py-2"
                data-active={n.id === id}
                onClick={() => setId(n.id)}
              >
                <StickyNote size={15} className="mt-0.5 !text-[#e0a800]" />
                <span className="min-w-0">
                  <span className="block font-bold truncate">{n.title}</span>
                  <span className="block text-[11.5px] text-black/45 truncate">
                    {n.date} · {n.body[0]}
                  </span>
                </span>
              </button>
            ),
          )}
        </SideSection>
      }
      bodyClassName="bg-[#fffdf6]"
    >
      <article key={note.id} className="max-w-2xl px-7 py-6 fade-in select-text">
        <p className="text-[11px] text-black/35 text-center mb-4">{note.date}</p>
        <h1 className="text-[24px] font-bold tracking-tight">{note.title}</h1>
        <div className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-black/80">
          {note.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>
    </Window>
  )
}

/* ---------------------------------------------------------------- Safari */

export function SafariApp({ win }: { win: Win }) {
  const { open, openNode, mode } = useOs()
  const [host, setHost] = useState('khai.mac')
  useEffect(() => setHost(window.location.host), [])

  const favs = [
    { label: 'Projects', run: () => openNode('projects'), node: 'projects' },
    { label: 'Resume', run: () => openNode('doc-resume'), node: 'doc-resume' },
    { label: 'School', run: () => openNode('school'), node: 'school' },
    { label: 'Arduino', run: () => openNode('arduino'), node: 'arduino' },
  ]
  return (
    <Window
      win={win}
      title={
        mode === 'desktop' ? (
          <span className="glass glass-light pill h-8 w-[min(380px,40vw)] flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-black/70">
            <Lock size={11} /> {host}
          </span>
        ) : (
          'Safari'
        )
      }
      centerTitle={mode === 'desktop'}
      leading={
        mode === 'desktop' && (
          <div className="flex gap-1">
            <ToolButton label="Back" disabled>
              <ChevronLeft size={17} />
            </ToolButton>
            <ToolButton label="Forward" disabled>
              <ChevronRight size={17} />
            </ToolButton>
          </div>
        )
      }
      toolbar={
        <ToolButton label="Reload">
          <RotateCw size={14} />
        </ToolButton>
      }
      bodyClassName="bg-gradient-to-b from-[#f5f6fa] to-[#eceef4]"
    >
      <div className="max-w-3xl mx-auto px-6 py-8 fade-in">
        <h2 className="text-[20px] font-bold">Favourites</h2>
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-4">
          {favs.map((f) => (
            <button key={f.label} onClick={f.run} className="flex flex-col items-center gap-1.5 group">
              <span className="w-16 h-16 rounded-2xl bg-white grid place-items-center shadow-sm ring-1 ring-black/5 transition group-hover:-translate-y-0.5">
                <NodeIcon node={getNode(f.node)!} size={40} />
              </span>
              <span className="text-[11.5px] font-medium">{f.label}</span>
            </button>
          ))}
          <button onClick={() => open('mail')} className="flex flex-col items-center gap-1.5 group">
            <span className="w-16 h-16 rounded-2xl bg-white grid place-items-center shadow-sm ring-1 ring-black/5 overflow-hidden transition group-hover:-translate-y-0.5">
              <img src={cdn(profile.avatar, 128, { h: 128 })} alt="" className="w-full h-full object-cover" />
            </span>
            <span className="text-[11.5px] font-medium">Message Khai</span>
          </button>
        </div>

        <h2 className="mt-9 text-[20px] font-bold">Reading List</h2>
        <div className="mt-3 grid sm:grid-cols-3 gap-3">
          {featuredProjects.map((id) => {
            const n = getNode(id)!
            if (n.kind !== 'doc') return null
            return (
              <button
                key={id}
                onClick={() => openNode(id)}
                className="text-left rounded-2xl overflow-hidden bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {n.cover && <img src={cdn(n.cover, 480, { h: 280 })} alt="" className="w-full aspect-[16/9] object-cover" />}
                <span className="block p-3">
                  <span className="block font-bold text-[13px]">{n.title}</span>
                  <span className="block text-[11.5px] text-black/50">{n.subtitle}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-9 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 flex items-center gap-3">
          <Shield className="text-black/60" />
          <div>
            <div className="font-bold text-[13px]">Privacy Report</div>
            <div className="text-[12px] text-black/50">
              No trackers on this Mac. Messages you send Khai are anonymous.
            </div>
          </div>
        </div>
      </div>
    </Window>
  )
}

/* ---------------------------------------------------------------- Music */

const toSec = (s: string) => {
  const [m, x] = s.split(':').map(Number)
  return m * 60 + x
}
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function BaymaxCover({ size = 160 }: { size?: number }) {
  return (
    <span
      className="block rounded-xl shadow-lg relative overflow-hidden flex-none"
      style={{ width: size, height: size, background: 'linear-gradient(160deg,#ffffff,#e9edf3)' }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0">
        <circle cx="34" cy="50" r="7" fill="#111" />
        <circle cx="66" cy="50" r="7" fill="#111" />
        <rect x="34" y="49" width="32" height="2" fill="#111" />
      </svg>
    </span>
  )
}

export function MusicApp({ win }: { win: Win }) {
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const track = musicTracks[idx]
  const len = toSec(track.length)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((x) => x + 1), 1000)
    return () => clearInterval(id)
  }, [playing])
  useEffect(() => {
    if (t >= len) {
      setT(0)
      setIdx((i) => (i + 1) % musicTracks.length)
    }
  }, [t, len])

  const pick = (i: number) => {
    setIdx(i)
    setT(0)
    setPlaying(true)
  }

  return (
    <Window
      win={win}
      title="Late-night coding"
      sidebar={
        <>
          <SideSection title="Apple Music">
            <SideItem icon={<Sparkles size={16} className="!text-[#fa2d48]" />} label="Listen Now" />
            <SideItem icon={<Library size={16} className="!text-[#fa2d48]" />} label="Library" />
          </SideSection>
          <SideSection title="Playlists">
            <SideItem icon={<ListMusic size={16} className="!text-[#fa2d48]" />} label="Late-night coding" active />
          </SideSection>
        </>
      }
      bodyClassName="flex flex-col bg-white/75"
    >
      <div className="flex-1 overflow-auto scroll-thin">
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 p-6">
          <BaymaxCover />
          <div className="text-center sm:text-left">
            <div className="text-[22px] font-bold tracking-tight">Late-night coding</div>
            <div className="text-[14px] text-[#fa2d48] font-semibold">{profile.name}</div>
            <div className="text-[12px] text-black/45 mt-0.5">{musicTracks.length} songs · for debugging at 2 AM</div>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="mt-3 pill h-9 px-5 inline-flex items-center gap-2 text-white font-semibold text-[13px] bg-[#fa2d48] active:scale-95 transition"
            >
              {playing ? <Pause size={15} fill="#fff" /> : <Play size={15} fill="#fff" />}
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>
        <ol className="px-4 pb-4">
          {musicTracks.map((tr, i) => (
            <li key={tr.title}>
              <button
                onClick={() => pick(i)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-black/[.04] text-left"
                style={{ color: i === idx ? '#fa2d48' : undefined }}
              >
                <span className="w-5 text-[12px] text-black/40 text-right">{i === idx && playing ? '♪' : i + 1}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] font-semibold truncate">{tr.title}</span>
                  <span className="block text-[11.5px] text-black/45">{tr.artist}</span>
                </span>
                <span className="text-[12px] text-black/40">{tr.length}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex-none m-3 mt-0 glass glass-light rounded-2xl p-2.5 flex items-center gap-3">
        <BaymaxCover size={40} />
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-bold truncate">{track.title}</div>
          <div className="flex items-center gap-2 text-[10.5px] text-black/45">
            <span>{fmt(t)}</span>
            <span className="flex-1 h-1 rounded-full bg-black/10 overflow-hidden">
              <span className="block h-full bg-black/55 transition-[width] duration-1000 ease-linear" style={{ width: `${(t / len) * 100}%` }} />
            </span>
            <span>{track.length}</span>
          </div>
        </div>
        <button aria-label="Previous" onClick={() => pick((idx - 1 + musicTracks.length) % musicTracks.length)}>
          <SkipBack size={18} fill="currentColor" />
        </button>
        <button aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <button aria-label="Next" onClick={() => pick((idx + 1) % musicTracks.length)}>
          <SkipForward size={18} fill="currentColor" />
        </button>
      </div>
    </Window>
  )
}

/* ---------------------------------------------------------------- Calendar */

export function CalendarApp({ win }: { win: Win }) {
  const [base, setBase] = useState<Date | null>(null)
  const [offset, setOffset] = useState(0)
  useEffect(() => setBase(new Date()), [])
  if (!base) return null

  const view = new Date(base.getFullYear(), base.getMonth() + offset, 1)
  const first = view.getDay()
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => i - first + 1)
  const isToday = (d: number) =>
    offset === 0 && d === base.getDate()

  const upcoming = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)
    return weeklyEvents.filter((e) => e.day === d.getDay()).map((e) => ({ ...e, date: d }))
  }).flat()

  return (
    <Window
      win={win}
      title={view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
      toolbar={
        <>
          <ToolButton label="Previous month" onClick={() => setOffset((o) => o - 1)}>
            <ChevronLeft size={16} />
          </ToolButton>
          <ToolButton label="Today" onClick={() => setOffset(0)} className="!px-3 text-[12px] font-semibold">
            Today
          </ToolButton>
          <ToolButton label="Next month" onClick={() => setOffset((o) => o + 1)}>
            <ChevronRight size={16} />
          </ToolButton>
        </>
      }
      bodyClassName="flex flex-col sm:flex-row bg-white/75"
    >
      <div className="flex-1 flex flex-col min-h-[300px]">
        <div className="grid grid-cols-7 text-[11px] font-semibold text-black/40 px-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-right px-2 py-1.5">
              {d}
            </div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-7 auto-rows-fr border-t border-black/5">
          {cells.map((d, i) => {
            const inMonth = d >= 1 && d <= days
            const ev = inMonth ? weeklyEvents.filter((e) => e.day === i % 7) : []
            return (
              <div key={i} className="border-r border-b border-black/5 p-1 min-h-[52px] overflow-hidden">
                {inMonth && (
                  <>
                    <div className="flex justify-end">
                      <span
                        className="text-[12px] w-6 h-6 grid place-items-center rounded-full font-semibold"
                        style={isToday(d) ? { background: '#ff3b30', color: '#fff' } : undefined}
                      >
                        {d}
                      </span>
                    </div>
                    {ev.map((e) => (
                      <div
                        key={e.title}
                        className="text-[10px] font-semibold truncate rounded px-1 mt-0.5 hidden sm:block"
                        style={{ background: `${e.color}22`, color: e.color }}
                      >
                        {e.title}
                      </div>
                    ))}
                    {ev.length > 0 && (
                      <div className="sm:hidden flex justify-center gap-0.5 mt-0.5">
                        {ev.map((e) => (
                          <span key={e.title} className="w-1 h-1 rounded-full" style={{ background: e.color }} />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <aside className="sm:w-56 flex-none p-4 border-t sm:border-t-0 sm:border-l border-black/5">
        <div className="text-[11px] font-bold text-black/40 uppercase tracking-wide">Up next</div>
        <ul className="mt-2 space-y-2">
          {upcoming.map((e) => (
            <li key={e.title + e.date.toDateString()} className="flex gap-2">
              <span className="w-1 rounded-full flex-none" style={{ background: e.color }} />
              <span>
                <span className="block text-[13px] font-semibold">{e.title}</span>
                <span className="flex items-center gap-1 text-[11px] text-black/45">
                  <Clock3 size={10} />
                  {e.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · {e.time}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </Window>
  )
}
