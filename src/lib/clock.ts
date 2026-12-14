import { useEffect, useState } from 'react'

/** Current time, updated every second. `null` until mounted so SSR and hydration match. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export const fmtTime = (d: Date | null, opts: { seconds?: boolean } = {}) =>
  d
    ? d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        ...(opts.seconds ? { second: '2-digit' } : {}),
      }).replace(/\s?[AP]M$/, '')
    : ''

export const fmtAmPm = (d: Date | null) =>
  d ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''

export const fmtLongDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''

export const fmtMenuDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : ''
