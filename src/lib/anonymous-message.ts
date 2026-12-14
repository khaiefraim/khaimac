/**
 * Sends an anonymous message to Khai through Netlify Forms.
 * The form is registered by the static file public/anonymous-message.html —
 * keep the field names here and there identical.
 */
export type MessageChannel = 'mail' | 'messages'

export async function sendAnonymousMessage(input: {
  topic: string
  message: string
  channel: MessageChannel
  botField?: string
}) {
  const body = new URLSearchParams({
    'form-name': 'anonymous-message',
    subject: 'New anonymous message for Khai',
    channel: input.channel,
    topic: input.topic,
    message: input.message,
    'bot-field': input.botField ?? '',
  })
  const response = await fetch('/anonymous-message.html', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error('Submission failed')
  // A plain preview server returns the unprocessed registration file with 200.
  if (/\bdata-netlify\s*=/i.test(await response.text())) throw new Error('Form handling unavailable')
}
