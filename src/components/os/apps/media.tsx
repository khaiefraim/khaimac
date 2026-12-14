import { useEffect, useRef, useState } from 'react'
import { Camera, Columns2, Film, Grid2x2, Image as ImageIcon, Images, Square, User, X } from 'lucide-react'
import { featuredProjects, getNode, profile } from '@/data/content'
import { cdn } from '@/lib/img'
import { useOs, type Win } from '../os-context'
import { SideItem, SideSection, Window } from '../Window'

export const EFFECTS = [
  { label: 'Sepia', filter: 'sepia(1) contrast(1.05)' },
  { label: 'Black & White', filter: 'grayscale(1) contrast(1.15)' },
  { label: 'Glow', filter: 'brightness(1.25) saturate(1.4) blur(0.6px)' },
  { label: 'Comic Book', filter: 'contrast(2.2) saturate(1.8) brightness(1.05)' },
  { label: 'Normal', filter: 'none' },
  { label: 'Colored Pencil', filter: 'grayscale(0.6) contrast(1.7) brightness(1.2)' },
  { label: 'Thermal Camera', filter: 'invert(0.15) hue-rotate(180deg) saturate(4) contrast(1.2)' },
  { label: 'X-Ray', filter: 'grayscale(1) invert(1) contrast(1.3)' },
  { label: 'Pop Art', filter: 'saturate(4) hue-rotate(95deg) contrast(1.3)' },
]

/* ---------------------------------------------------------------- Photo Booth */

export function PhotoBoothApp({ win }: { win: Win }) {
  const { captures, addCapture, mode } = useOs()
  const [effect, setEffect] = useState(EFFECTS[4])
  const [showEffects, setShowEffects] = useState(false)
  const [count, setCount] = useState<number | null>(null)
  const [flash, setFlash] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const feed = cdn(profile.photoBooth, 1200)

  function shoot() {
    if (count !== null) return
    setShowEffects(false)
    setCount(3)
    timers.current.push(window.setTimeout(() => setCount(2), 1000))
    timers.current.push(window.setTimeout(() => setCount(1), 2000))
    timers.current.push(
      window.setTimeout(() => {
        setCount(null)
        setFlash((f) => f + 1)
        addCapture({ filter: effect.filter, label: effect.label })
      }, 3000),
    )
  }

  return (
    <Window win={win} title="Photo Booth" centerTitle bodyClassName="flex flex-col bg-[#ececee]">
      <div className="pb-feed flex-1 min-h-0">
        {showEffects ? (
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-[2px] bg-black fade-in">
            {EFFECTS.map((e) => (
              <button
                key={e.label}
                onClick={() => {
                  setEffect(e)
                  setShowEffects(false)
                }}
                className="relative overflow-hidden group"
                style={{ outline: effect.label === e.label ? '3px solid var(--blue)' : undefined, outlineOffset: -3 }}
              >
                <img
                  src={cdn(profile.photoBooth, 400)}
                  alt=""
                  className="w-full h-full object-cover -scale-x-100 transition duration-300 group-hover:scale-x-[-1.06] group-hover:scale-y-[1.06]"
                  style={{ filter: e.filter }}
                  draggable={false}
                />
                <span className="absolute bottom-1.5 inset-x-0 text-center text-white text-[11px] font-semibold drop-shadow-[0_1px_3px_rgba(0,0,0,.8)]">
                  {e.label}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <>
            <img src={feed} alt="Photo Booth camera view" className="live" style={{ filter: effect.filter }} draggable={false} />
            <span className="absolute top-3 left-3 pill bg-black/45 text-white text-[11px] font-semibold px-2.5 py-1 flex items-center gap-1.5 backdrop-blur">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> FaceTime HD Camera
            </span>
            {effect.label !== 'Normal' && (
              <span className="absolute top-3 right-3 pill bg-black/45 text-white text-[11px] font-semibold px-2.5 py-1 backdrop-blur">
                {effect.label}
              </span>
            )}
          </>
        )}
        {count !== null && (
          <div key={count} className="pb-count">
            {count}
          </div>
        )}
        {flash > 0 && <div key={flash} className="pb-flash" />}
      </div>

      <div className="flex-none h-[70px] px-4 flex items-center justify-between gap-3 bg-gradient-to-b from-[#f7f7f8] to-[#e6e6e9] border-t border-black/10">
        <div className="flex rounded-md overflow-hidden border border-black/15 bg-white text-black/60">
          <span className="w-8 h-6 grid place-items-center" title="Four photos">
            <Grid2x2 size={13} />
          </span>
          <span className="w-8 h-6 grid place-items-center bg-[var(--blue)] text-white" title="Single photo">
            <Square size={12} />
          </span>
          <span className="w-8 h-6 grid place-items-center" title="Video">
            <Film size={13} />
          </span>
        </div>
        <button className="pb-shutter" aria-label="Take photo" onClick={shoot} disabled={count !== null}>
          <Camera size={22} />
        </button>
        <button
          onClick={() => setShowEffects((s) => !s)}
          className="h-7 px-4 rounded-md border border-black/15 bg-white text-[12px] font-semibold active:bg-black/5"
          data-active={showEffects}
          style={showEffects ? { background: 'var(--blue)', color: '#fff', borderColor: 'transparent' } : undefined}
        >
          Effects
        </button>
      </div>

      <div className="flex-none h-[84px] bg-[#2a2a2d] flex items-center gap-2 px-3 overflow-x-auto no-scrollbar">
        {captures.length === 0 ? (
          <span className="text-white/45 text-[12px] mx-auto">
            {mode === 'desktop' ? 'Click' : 'Tap'} the red button to take a photo — it saves to Photos.
          </span>
        ) : (
          captures.map((c) => (
            <img
              key={c.id}
              src={cdn(profile.photoBooth, 200)}
              alt={`Photo Booth capture, ${c.label}`}
              className="h-[62px] aspect-[4/3] object-cover -scale-x-100 rounded-sm ring-1 ring-white/20 fade-in flex-none"
              style={{ filter: c.filter }}
            />
          ))
        )}
      </div>
    </Window>
  )
}

/* ---------------------------------------------------------------- Photos */

type Album = 'library' | 'projects' | 'booth' | 'people'
interface Shot {
  key: string
  src: string
  filter?: string
  mirrored?: boolean
  caption: string
  nodeId?: string
}

export function PhotosApp({ win }: { win: Win }) {
  const { captures, openNode } = useOs()
  const [album, setAlbum] = useState<Album>('library')
  const [open, setOpen] = useState<Shot | null>(null)

  const projectShots: Shot[] = featuredProjects.map((id) => {
    const n = getNode(id)!
    return { key: id, src: n.kind === 'doc' ? n.cover! : '', caption: n.kind === 'doc' ? n.title : n.name, nodeId: id }
  })
  const boothShots: Shot[] = captures.map((c) => ({
    key: c.id,
    src: profile.photoBooth,
    filter: c.filter,
    mirrored: true,
    caption: `Photo Booth · ${c.label}`,
  }))
  const people: Shot[] = [
    { key: 'pfp', src: profile.avatar, caption: profile.name },
    { key: 'booth-src', src: profile.photoBooth, caption: `${profile.name} · selfie` },
  ]
  const shots =
    album === 'projects'
      ? projectShots
      : album === 'booth'
        ? boothShots
        : album === 'people'
          ? people
          : [...boothShots, ...projectShots, ...people]

  const titles: Record<Album, string> = {
    library: 'Library',
    projects: 'Projects',
    booth: 'Photo Booth',
    people: 'People',
  }

  return (
    <Window
      win={win}
      title={titles[album]}
      sidebar={
        <>
          <SideSection title="Photos">
            <SideItem icon={<Images size={16} />} label="Library" active={album === 'library'} onClick={() => setAlbum('library')} />
            <SideItem icon={<User size={16} />} label="People" active={album === 'people'} onClick={() => setAlbum('people')} />
          </SideSection>
          <SideSection title="Albums">
            <SideItem icon={<Columns2 size={16} />} label="Projects" active={album === 'projects'} count={projectShots.length} onClick={() => setAlbum('projects')} />
            <SideItem icon={<Camera size={16} />} label="Photo Booth" active={album === 'booth'} count={boothShots.length} onClick={() => setAlbum('booth')} />
          </SideSection>
        </>
      }
      bodyClassName="relative bg-white/70"
    >
      {shots.length === 0 ? (
        <div className="h-full grid place-items-center text-center text-black/40 text-[13px] p-6">
          <div>
            <ImageIcon className="mx-auto mb-2 opacity-60" />
            No Photo Booth pictures yet.
            <br />
            Open Photo Booth and take one!
          </div>
        </div>
      ) : (
        <div className="grid gap-[3px] p-[3px]" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
          {shots.map((s) => (
            <button key={s.key} className="aspect-square overflow-hidden bg-black/5 group" onClick={() => setOpen(s)}>
              <img
                src={cdn(s.src, 360, { h: 360 })}
                alt={s.caption}
                className={`w-full h-full object-cover transition duration-500 group-hover:scale-105 ${s.mirrored ? '-scale-x-100 group-hover:scale-x-[-1.05]' : ''}`}
                style={{ filter: s.filter }}
                draggable={false}
              />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="absolute inset-0 z-10 bg-black/92 flex flex-col fade-in" onClick={() => setOpen(null)}>
          <div className="flex-none flex items-center justify-between p-3 text-white">
            <span className="text-[13px] font-semibold">{open.caption}</span>
            <button aria-label="Close photo" className="w-8 h-8 rounded-full grid place-items-center bg-white/15">
              <X size={16} />
            </button>
          </div>
          <div className="flex-1 min-h-0 grid place-items-center p-4">
            <img
              src={cdn(open.src, 1400)}
              alt={open.caption}
              className={`max-w-full max-h-full object-contain ${open.mirrored ? '-scale-x-100' : ''}`}
              style={{ filter: open.filter }}
            />
          </div>
          {open.nodeId && (
            <div className="flex-none p-4 text-center">
              <button
                className="pill h-9 px-4 bg-white text-black text-[13px] font-semibold"
                onClick={(e) => {
                  e.stopPropagation()
                  openNode(open.nodeId!)
                }}
              >
                Open project
              </button>
            </div>
          )}
        </div>
      )}
    </Window>
  )
}
