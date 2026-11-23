import { NextResponse } from 'next/server'
import { getSupabaseServerClient, getSupabaseServiceClient } from '@/lib/supabase/server'
import { accountAccessError } from '@/lib/account-access'
import { randomInt } from 'node:crypto'

/** POST /api/line-link — LINE連携用の6桁コードを生成する */
export async function POST() {
  const supabase = await getSupabaseServerClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const serviceClient = getSupabaseServiceClient()
  const accessError = await accountAccessError(user.id)
  if (accessError) return accessError

  // 既存の未使用コードを削除（1ユーザー1コード）
  await serviceClient
    .from('line_link_codes')
    .delete()
    .eq('user_id', user.id)

  // 6桁のランダム数字コードを生成
  const code = String(randomInt(100000, 1000000))
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10分後

  const { data, error } = await serviceClient
    .from('line_link_codes')
    .insert({ user_id: user.id, code, expires_at: expiresAt })
    .select('code, expires_at')
    .single()

  if (error) {
    console.error('[line-link] code creation failed', error.code)
    return NextResponse.json({ error: 'LINE_LINK_FAILED' }, { status: 500 })
  }

  return NextResponse.json({ code: data.code, expiresAt: data.expires_at })
}

/** GET /api/line-link — LINE連携状態を返す */
export async function GET() {
  const supabase = await getSupabaseServerClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const serviceClient = getSupabaseServiceClient()
  const accessError = await accountAccessError(user.id)
  if (accessError) return accessError
  const { data, error } = await serviceClient
    .from('line_links')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()
  if (error) return NextResponse.json({ error: 'LINE_LINK_FAILED' }, { status: 503 })

  return NextResponse.json({ linked: !!data }, { headers: { 'Cache-Control': 'private, no-store' } })
}

/** DELETE /api/line-link — LINE連携を解除する */
export async function DELETE() {
  const supabase = await getSupabaseServerClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const serviceClient = getSupabaseServiceClient()
  const accessError = await accountAccessError(user.id)
  if (accessError) return accessError
  const { error } = await serviceClient.rpc('unlink_line_account', { p_user_id: user.id })
  if (error) {
    console.error('[line-link] unlink failed', error.code)
    return NextResponse.json({ error: 'LINE_UNLINK_FAILED' }, { status: 503 })
  }

  return new NextResponse(null, { status: 204 })
}
