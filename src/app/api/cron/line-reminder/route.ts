import { loadUserCalendarEvents } from '@/lib/user-calendar-events'
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServiceClient } from '@/lib/supabase/server'
import { isAccountActive } from '../../../../../shared/account-lifecycle'
import { retryAccountDeletions } from '@/lib/account-deletion-server'
import { sendInquiryNotifications } from '@/lib/inquiry-notifications'
import { timingSafeEqual } from 'node:crypto'

export const maxDuration = 60

function getTomorrowJST(): string {
  const now = new Date()
  const jstMs = now.getTime() + 9 * 60 * 60 * 1000
  const jstNow = new Date(jstMs)
  const tomorrow = new Date(jstNow)
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
  return tomorrow.toISOString().slice(0, 10)
}

async function sendPushMessage(to: string, text: string): Promise<void> {
  const accessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN
  if (!accessToken) throw new Error('LINE_TOKEN_MISSING')

  const res = await fetch('https://api.line.me/v2/bot/message/push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      to,
      messages: [{ type: 'text', text }],
    }),
  })

  if (!res.ok) throw new Error('LINE_PUSH_FAILED')
}

/**
 * parsed_pdfs を {hash}% 前方一致で一括取得し、en > ja > bare の優先順位で返す。
 * 新形式 {hash}_{lang}_{fiscalYear}、旧形式 {hash}_{lang}、bare {hash} をすべて拾える。
 */


export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) return NextResponse.json({ error: 'CRON_NOT_CONFIGURED' }, { status: 503 })
  const expected = Buffer.from(`Bearer ${cronSecret}`)
  const supplied = Buffer.from(request.headers.get('authorization') ?? '')
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await retryAccountDeletions()

  try { await sendInquiryNotifications({ limit: 10, budgetMs: 10000 }) }
  catch { console.error('[inquiry-notifications] scheduled retry deferred') }

  const serviceClient = getSupabaseServiceClient()
  const tomorrowStr = getTomorrowJST()

  const { data: lineLinks, error } = await serviceClient
    .from('line_links')
    .select('user_id, line_source_id')

  if (error || !lineLinks || lineLinks.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, date: tomorrowStr })
  }

  let sentCount = 0
  let failedCount = 0

  for (const link of lineLinks) {
    try {
      if (!await isAccountActive(serviceClient,link.user_id)) continue
      const { data: job } = await serviceClient
        .from('jobs')
        .select('id, pdf_hash, parser_mode')
        .eq('user_id', link.user_id)
        .eq('status', 'completed')
        .or('parser_mode.eq.garbage,parser_mode.is.null')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (!job?.pdf_hash) continue

      const parsedResult = await loadUserCalendarEvents(serviceClient, link.user_id, job)
      if (!parsedResult) continue

      const { events, lang } = parsedResult

      const tomorrowEvents = events.filter((ev) => ev.date === tomorrowStr)
      if (tomorrowEvents.length === 0) continue

      const hasRare = tomorrowEvents.some((ev) => {
        const monthCount = events.filter((e) => e.title === ev.title).length
        return monthCount <= 2
      })

      let message: string

      if (lang === 'en') {
        const lines = tomorrowEvents
          .map((ev) => `- ${ev.title}${ev.description ? ` (${ev.description})` : ''}`)
          .join('\n')

        const openings = [
          "Hey! Don't forget to take out the trash tomorrow!",
          "Heads up! Tomorrow is garbage day — don't sleep through it.",
          "Just a reminder — trash goes out tomorrow morning!",
          "Don't forget: garbage day is tomorrow!",
          "Good work today! Reminder: trash goes out tomorrow 🗑️",
        ]
        const opening = openings[Math.floor(Math.random() * openings.length)]

        const closings = [
          "Don't forget to sort it properly!",
          "Seriously, don't miss it again!",
          "Set an alarm if you have to!",
          "You always cut it close in the morning — prep tonight!",
        ]
        const closing = closings[Math.floor(Math.random() * closings.length)]

        message = [
          opening,
          '',
          `📅 ${tomorrowStr} (Tomorrow) collection`,
          lines,
          hasRare ? '\n⚠️ This only happens a few times a month — absolutely do not miss it!' : '',
          '',
          closing,
        ]
          .join('\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
      } else {
        const lines = tomorrowEvents
          .map((ev) => `・${ev.title}${ev.description ? `（${ev.description}）` : ''}`)
          .join('\n')

        const openings = [
          'あんた！まだ寝てないの？明日仕事休み？',
          'ちょっとあんた、、、あんたねぇ！良い加減長袖着なさいよ',
          'あら、まだ起きてるの？明日のゴミちゃんとまとめといてね！',
          'さむっ、お母さんもう寝るよ！そっちの電気消しといてね',
          'あんたの冷蔵庫の魚肉ソーセージ賞味期限切れてるわよ？捨てていーの？',
        ]
        const opening = openings[Math.floor(Math.random() * openings.length)]

        const closings = [
          '寒くなってきたんだからちゃんと布団かけて寝なさいね！',
          '明日お母さん遅くまで寝たいから、ゴミ出しお願いね！',
          '前あげた手袋どこやったの？寒くなってきたんだから使いなさいね！',
          'そういえば隣の奥さんヨガ始めたらしいわよ！',
        ]
        const closing = closings[Math.floor(Math.random() * closings.length)]

        message = [
          opening,
          '',
          `📅 ${tomorrowStr}（明日）の収集`,
          lines,
          hasRare ? '\n⚠️ 月数回しかない日だから絶対に忘れないでね！' : '',
          '',
          closing,
        ]
          .join('\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
      }

      if (!await isAccountActive(serviceClient,link.user_id)) continue
      const { data: currentLink, error: linkError } = await serviceClient.from('line_links')
        .select('id').eq('user_id', link.user_id).eq('line_source_id', link.line_source_id).maybeSingle()
      if (linkError) throw linkError
      if (!currentLink) continue
      await sendPushMessage(link.line_source_id, message)
      sentCount++
    } catch {
      failedCount++
      console.error('[line-reminder] send failed')
    }
  }

  return NextResponse.json({
    ok: true,
    sent: sentCount,
    total: lineLinks.length,
    date: tomorrowStr,
    failed: failedCount,
  })
}
