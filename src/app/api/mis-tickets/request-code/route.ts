import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { phone } = body

  if (!phone) {
    return NextResponse.json({ error: 'Teléfono requerido' }, { status: 400 })
  }

  // Generate 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 minutes

  // Store or update verification code
  const { error } = await supabase
    .from('verification_codes')
    .upsert({
      phone,
      code,
      expires_at: expiresAt,
    }, { onConflict: 'phone' })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // TODO: Send code via WhatsApp (for now, just return it in dev)
  console.log(`Código para ${phone}: ${code}`)

  return NextResponse.json({ success: true, code: process.env.NODE_ENV === 'development' ? code : undefined })
}