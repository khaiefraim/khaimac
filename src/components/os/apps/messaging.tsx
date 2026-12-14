import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowUp,
  ChevronLeft,
  EyeOff,
  Inbox,
  Loader2,
  PenSquare,
  Send,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { profile } from '@/data/content'
import { cdn } from '@/lib/img'
import { sendAnonymousMessage } from '@/lib/anonymous-message'
import { useOs, type Win } from '../os-context'
import { SideItem, SideSection, ToolButton, Window } from '../Window'

function Avatar({ size = 36, src = profile.avatar }: { size?: number; src?: string }) {
  return (
    <img
      src={cdn(src, size * 3, { h: size * 3 })}
      alt=""
      className="rounded-full object-cover flex-none"
      style={{ width: size, height: size }}
    />
  )
}

/* ---------------------------------------------------------------- Mail */

interface Mail {
  id: string
  from: string
  subject: string
  preview: string
  date: string
  body: string[]
  cta?: boolean
  initials?: string
}

const INBOX: Mail[] = [
  {
    id: 'anon',
    from: profile.name,
    subject: 'Send me an anonymous message 💌',
    preview: 'Got feedback, a question or just want to say hi? Hit compose…',
    date: 'Today',
    cta: true,
    body: [
      'Hey, thanks for visiting my Mac!',
      'Got feedback on my projects, a question, a compliment or a secret? Write me a message right here. It’s 100% anonymous — I don’t see your name, email or anything else about you. Only what you type.',
      'Be kind ✌️',
      '— Khai',
    ],
  },
  {
    id: 'welcome',
    from: profile.name,
    subject: 'Welcome — here’s how to explore',
    preview: 'Open the Projects folder on the desktop to see what I’ve built…',
    date: 'Yesterday',
    body: [
      'A quick tour:',
      '• Projects folder — my Arduino, robotics and AI work.',
      '• School folder — my resume, reports and essays.',
      '• Photo Booth — take a selfie with me (well… with my photo).',
      '• Messages — another way to send me something anonymously.',
      'Drag windows around, double-click files, and have fun.',
    ],
  },
  {
    id: 'club',
    from: 'Robotics Club',
    initials: 'RC',
    subject: 'Arduino lab moved to Wednesday',
    preview: 'Bring your breadboards — we’re testing ultrasonic sensors…',
    date: 'Dec 10',
    body: [
      'Hi everyone,',
      'This week’s Arduino lab moves to Wednesday at 4:00 PM. Bring your breadboards — we’re testing ultrasonic sensors and buzzers.',
      'See you there!',
    ],
  },
]

interface SentMail {
  id: string
  subject: string
  body: string
  at: string
}

export function MailApp({ win }: { win: Win }) {
  const { mode } = useOs()
  const [box, setBox] = useState<'inbox' | 'sent'>('inbox')
  const [selected, setSelected] = useState<string | null>(mode === 'desktop' ? 'anon' : null)
  const [composing, setComposing] = useState(false)
  const [sent, setSent] = useState<SentMail[]>([])

  const list = box === 'inbox' ? INBOX : sent
  const current = box === 'inbox' ? INBOX.find((m) => m.id === selected) : undefined
  const currentSent = box === 'sent' ? sent.find((m) => m.id === selected) : undefined
  const touch = mode === 'touch'

  const compose = () => setComposing(true)

  const listView = (
    <div className={touch ? 'flex-1' : 'w-[290px] flex-none border-r border-black/5 overflow-auto scroll-thin'}>
      {list.length === 0 && (
        <div className="p-8 text-center text-black/40 text-[13px]">
          <Send className="mx-auto mb-2 opacity-50" />
          Nothing sent yet.
          <br />
          Your anonymous messages appear here after you send them.
        </div>
      )}
      {list.map((m) => {
        const isInbox = 'from' in m
        return (
          <button
            key={m.id}
            onClick={() => {
              setSelected(m.id)
              setComposing(false)
            }}
            className="w-full text-left px-4 py-3 flex gap-3 border-b border-black/5 transition"
            style={{
              background: selected === m.id && !composing && !touch ? 'var(--blue)' : undefined,
              color: selected === m.id && !composing && !touch ? '#fff' : undefined,
            }}
          >
            {isInbox ? (
              (m as Mail).initials ? (
                <span className="w-9 h-9 rounded-full grid place-items-center text-[12px] font-bold text-white flex-none bg-gradient-to-b from-orange-400 to-orange-600">
                  {(m as Mail).initials}
                </span>
              ) : (
                <Avatar />
              )
            ) : (
              <span className="w-9 h-9 rounded-full grid place-items-center flex-none bg-black/80 text-white">
                <EyeOff size={16} />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2">
                <span className="font-bold text-[13px] truncate">{isInbox ? (m as Mail).from : 'To: Khai Efraim'}</span>
                <span className="text-[11px] opacity-60 flex-none">{isInbox ? (m as Mail).date : (m as SentMail).at}</span>
              </span>
              <span className="block text-[12.5px] font-semibold truncate">{m.subject || '(No subject)'}</span>
              <span className="block text-[12px] opacity-60 truncate">
                {isInbox ? (m as Mail).preview : (m as SentMail).body}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )

  const reader = current ? (
    <article className="p-6 sm:p-8 max-w-2xl fade-in" key={current.id}>
      <div className="flex items-center gap-3">
        {current.initials ? (
          <span className="w-11 h-11 rounded-full grid place-items-center text-[13px] font-bold text-white bg-gradient-to-b from-orange-400 to-orange-600">
            {current.initials}
          </span>
        ) : (
          <Avatar size={44} />
        )}
        <div>
          <div className="font-bold text-[15px]">{current.from}</div>
          <div className="text-[12px] text-black/50">To: You · {current.date}</div>
        </div>
      </div>
      <h2 className="mt-5 text-[20px] font-bold tracking-tight">{current.subject}</h2>
      <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-black/80 select-text">
        {current.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {current.cta && (
        <button
          onClick={compose}
          className="mt-6 pill h-10 px-5 inline-flex items-center gap-2 text-white font-semibold text-[14px] shadow-lg transition active:scale-95"
          style={{ background: 'linear-gradient(180deg,#2c95ff,#0a7cff)' }}
        >
          <PenSquare size={16} /> Write an anonymous message
        </button>
      )}
    </article>
  ) : currentSent ? (
    <article className="p-6 sm:p-8 max-w-2xl fade-in">
      <div className="text-[12px] text-black/50">Sent anonymously · {currentSent.at}</div>
      <h2 className="mt-2 text-[20px] font-bold">{currentSent.subject || '(No subject)'}</h2>
      <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed select-text">{currentSent.body}</p>
    </article>
  ) : (
    <div className="h-full grid place-items-center text-black/35 text-[13px]">No message selected</div>
  )

  const composer = (
    <Composer
      onCancel={() => setComposing(false)}
      onSent={(m) => {
        setSent((s) => [m, ...s])
      }}
      onViewSent={() => {
        setComposing(false)
        setBox('sent')
        setSelected(sent[0]?.id ?? null)
      }}
    />
  )

  const backButton = touch && (selected || composing) && (
    <ToolButton
      label="Back"
      onClick={() => {
        setSelected(null)
        setComposing(false)
      }}
    >
      <ChevronLeft size={17} />
    </ToolButton>
  )

  return (
    <Window
      win={win}
      title={composing ? 'New Message' : box === 'inbox' ? 'Inbox' : 'Sent'}
      toolbar={
        <>
          {backButton}
          {!touch && current && (
            <ToolButton label="Delete" disabled>
              <Trash2 size={15} />
            </ToolButton>
          )}
          <ToolButton label="New message" onClick={compose}>
            <PenSquare size={16} />
          </ToolButton>
        </>
      }
      sidebar={
        <SideSection title="Mailboxes">
          <SideItem
            icon={<Inbox size={16} />}
            label="Inbox"
            count={INBOX.length}
            active={box === 'inbox'}
            onClick={() => {
              setBox('inbox')
              setComposing(false)
              setSelected(touch ? null : 'anon')
            }}
          />
          <SideItem
            icon={<Send size={16} />}
            label="Sent"
            count={sent.length || undefined}
            active={box === 'sent'}
            onClick={() => {
              setBox('sent')
              setComposing(false)
              setSelected(touch ? null : (sent[0]?.id ?? null))
            }}
          />
        </SideSection>
      }
      bodyClassName="flex bg-white/70"
    >
      {touch ? (
        <div className="flex-1 flex flex-col min-w-0">{composing ? composer : selected ? reader : listView}</div>
      ) : (
        <>
          {listView}
          <div className="flex-1 min-w-0 overflow-auto scroll-thin">{composing ? composer : reader}</div>
        </>
      )}
    </Window>
  )
}

type SendState = 'idle' | 'pending' | 'success' | 'error'

function Composer({
  onCancel,
  onSent,
  onViewSent,
}: {
  onCancel: () => void
  onSent: (m: SentMail) => void
  onViewSent: () => void
}) {
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')
  const [bot, setBot] = useState('')
  const [state, setState] = useState<SendState>('idle')
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bodyRef.current?.focus({ preventScroll: true })
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (state === 'pending' || message.trim().length < 2) return
    setState('pending')
    try {
      await sendAnonymousMessage({ topic: topic.trim(), message: message.trim(), channel: 'mail', botField: bot })
      onSent({
        id: Math.random().toString(36).slice(2),
        subject: topic.trim(),
        body: message.trim(),
        at: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      })
      setState('success')
    } catch {
      setState('error')
    }
  }

  if (state === 'success') {
    return (
      <div className="h-full min-h-[320px] grid place-items-center p-8 text-center fade-in">
        <div>
          <div
            className="mx-auto w-16 h-16 rounded-full grid place-items-center text-white shadow-lg"
            style={{ background: 'linear-gradient(180deg,#34d058,#20a83f)' }}
          >
            <ShieldCheck size={30} />
          </div>
          <h3 className="mt-4 text-[19px] font-bold">Sent anonymously</h3>
          <p className="mt-1 text-[13px] text-black/55 max-w-xs">
            Khai got your message. Your name and email were never attached to it.
          </p>
          <div className="mt-5 flex gap-2 justify-center">
            <button
              className="pill h-9 px-4 text-[13px] font-semibold glass glass-light glass-btn"
              onClick={() => {
                setTopic('')
                setMessage('')
                setState('idle')
              }}
            >
              Write another
            </button>
            <button
              className="pill h-9 px-4 text-[13px] font-semibold text-white"
              style={{ background: 'linear-gradient(180deg,#2c95ff,#0a7cff)' }}
              onClick={onViewSent}
            >
              View Sent
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form
      name="anonymous-message"
      onSubmit={submit}
      onChange={() => state === 'error' && setState('idle')}
      className="flex flex-col h-full min-h-[340px] fade-in"
    >
      <p hidden>
        <label>
          Leave empty
          <input name="bot-field" tabIndex={-1} autoComplete="off" value={bot} onChange={(e) => setBot(e.target.value)} />
        </label>
      </p>
      <fieldset disabled={state === 'pending'} className="flex flex-col flex-1 min-h-0">
        <div className="px-5 border-b border-black/5 h-11 flex items-center gap-2 text-[13px]">
          <span className="text-black/45 w-14">To:</span>
          <span className="inline-flex items-center gap-1.5 pill bg-[var(--blue)]/10 text-[var(--blue)] pl-0.5 pr-2.5 py-0.5 font-semibold">
            <Avatar size={20} /> {profile.name}
          </span>
        </div>
        <div className="px-5 border-b border-black/5 h-11 flex items-center gap-2 text-[13px]">
          <span className="text-black/45 w-14">From:</span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <EyeOff size={14} /> Anonymous
          </span>
          <span className="ml-auto text-[11px] text-black/40 hidden sm:inline">No name or email is collected</span>
        </div>
        <label className="px-5 border-b border-black/5 h-11 flex items-center gap-2 text-[13px]">
          <span className="text-black/45 w-14">Subject:</span>
          <input
            name="topic"
            className="field font-semibold"
            placeholder="Optional"
            maxLength={120}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </label>
        <label className="flex-1 flex min-h-[160px]">
          <span className="sr-only">Message</span>
          <textarea
            ref={bodyRef}
            name="message"
            required
            minLength={2}
            maxLength={2000}
            className="field flex-1 resize-none px-5 py-4 text-[14px] leading-relaxed"
            placeholder="Write your message to Khai…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        {state === 'error' && (
          <p role="alert" className="mx-5 mb-2 rounded-xl bg-red-500/10 text-red-700 text-[12.5px] px-3 py-2 flex gap-2 items-start">
            <TriangleAlert size={15} className="flex-none mt-0.5" />
            Your message wasn’t sent. It’s still here — check your connection and try again.
          </p>
        )}
        <div className="px-5 py-3 flex items-center gap-2 border-t border-black/5">
          <span className="text-[11px] text-black/40">{message.length}/2000</span>
          <button type="button" className="ml-auto pill h-9 px-4 text-[13px] font-semibold glass glass-light glass-btn" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={message.trim().length < 2 || state === 'pending'}
            className="pill h-9 px-4 inline-flex items-center gap-2 text-white text-[13px] font-semibold shadow-md transition active:scale-95 disabled:opacity-40"
            style={{ background: 'linear-gradient(180deg,#2c95ff,#0a7cff)' }}
          >
            {state === 'pending' ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {state === 'pending' ? 'Sending…' : 'Send'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}

/* ---------------------------------------------------------------- Messages */

interface Bubble {
  id: string
  me: boolean
  text: string
  status?: 'sending' | 'delivered' | 'failed'
}

const OPENERS: Bubble[] = [
  { id: 'o1', me: false, text: 'hey! 👋 it’s Khai' },
  { id: 'o2', me: false, text: 'texts here are anonymous — I can’t see who you are, only what you write' },
  { id: 'o3', me: false, text: 'tell me what you think of my projects, ask me anything, or just say hi 😄' },
]

export function MessagesApp({ win }: { win: Win }) {
  const { mode } = useOs()
  const [bubbles, setBubbles] = useState<Bubble[]>(OPENERS)
  const [text, setText] = useState('')
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [bubbles])

  async function deliver(b: Bubble) {
    setBubbles((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'sending' } : x)))
    try {
      await sendAnonymousMessage({ topic: 'iMessage', message: b.text, channel: 'messages' })
      setBubbles((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'delivered' } : x)))
      if (!bubbles.some((x) => x.id === 'thanks')) {
        setTimeout(
          () =>
            setBubbles((p) =>
              p.some((x) => x.id === 'thanks')
                ? p
                : [...p, { id: 'thanks', me: false, text: 'got it — thank you! 🙏 (this is an auto-reply, I’ll read it soon)' }],
            ),
          1400,
        )
      }
    } catch {
      setBubbles((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'failed' } : x)))
    }
  }

  function send(e?: FormEvent) {
    e?.preventDefault()
    const t = text.trim()
    if (!t) return
    const b: Bubble = { id: Math.random().toString(36).slice(2), me: true, text: t.slice(0, 2000), status: 'sending' }
    setBubbles((p) => [...p, b])
    setText('')
    void deliver(b)
  }

  const lastMine = [...bubbles].reverse().find((b) => b.me)

  return (
    <Window
      win={win}
      title={
        <span className="flex items-center gap-2">
          <Avatar size={22} /> {profile.name}
        </span>
      }
      sidebar={
        mode === 'desktop' ? (
          <SideSection>
            <button className="side-item !py-2" data-active="true">
              <Avatar size={38} />
              <span className="min-w-0 text-left">
                <span className="block font-bold">{profile.name}</span>
                <span className="block text-[11.5px] text-black/50 truncate">{bubbles[bubbles.length - 1].text}</span>
              </span>
            </button>
          </SideSection>
        ) : undefined
      }
      bodyClassName="flex flex-col bg-white/80"
    >
      <div ref={scroller} className="flex-1 overflow-auto scroll-thin px-4 py-4 flex flex-col gap-1.5">
        <div className="text-center mb-3">
          <Avatar size={60} />
          <div className="font-bold mt-1.5 text-[14px]">{profile.name}</div>
          <div className="inline-flex items-center gap-1 mt-1 pill bg-black/5 px-2.5 py-0.5 text-[11px] text-black/55">
            <EyeOff size={11} /> You’re anonymous in this chat
          </div>
        </div>
        {bubbles.map((b) => (
          <div key={b.id} className="flex flex-col fade-in">
            <div className={`bubble ${b.me ? 'me' : 'them'}`}>{b.text}</div>
            {b.me && b.status === 'failed' && (
              <button onClick={() => deliver(b)} className="ml-auto text-[11px] text-red-600 font-semibold mt-0.5" role="alert">
                Not Delivered · Tap to retry
              </button>
            )}
            {b.me && b === lastMine && b.status !== 'failed' && (
              <span className="ml-auto text-[11px] text-black/40 mt-0.5">
                {b.status === 'sending' ? 'Sending…' : 'Delivered'}
              </span>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex-none p-3 pt-1">
        <div className="glass glass-light pill flex items-end gap-2 pl-4 pr-1.5 py-1.5">
          <label className="flex-1 flex">
            <span className="sr-only">Message</span>
            <textarea
              rows={1}
              value={text}
              maxLength={2000}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              placeholder="iMessage"
              className="field resize-none text-[14px] py-1 max-h-24"
            />
          </label>
          <button
            type="submit"
            aria-label="Send"
            disabled={!text.trim()}
            className="w-8 h-8 rounded-full grid place-items-center text-white disabled:opacity-30 transition active:scale-90"
            style={{ background: 'var(--blue)' }}
          >
            <ArrowUp size={18} strokeWidth={2.6} />
          </button>
        </div>
      </form>
    </Window>
  )
}
