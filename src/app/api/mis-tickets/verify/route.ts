import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { phone, code } = body

  if (!phone || !code) {
    return NextResponse.json({ error: 'Teléfono y código requeridos' }, { status: 400 })
  }

  // Verify code
  const { data: verification, error: verifyError } = await supabase
    .from('verification_codes')
    .select('*')
    .eq('phone', phone)
    .eq('code', code)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (verifyError || !verification) {
    return NextResponse.json({ error: 'Código inválido o expirado' }, { status: 401 })
  }

  // Get user with tickets
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id, name, phone')
    .eq('phone', phone)
    .single()

  if (userError || !user) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
  }

  // Get tickets with raffle info
  const { data: tickets, error: ticketsError } = await supabase
    .from('tickets')
    .select(`
      number,
      status,
      raffle:raffles(name, prize, draw_date, ticket_price_cents)
    `)
    .eq('buyer_id', user.id)

  if (ticketsError) {
    return NextResponse.json({ error: ticketsError.message }, { status: 500 })
  }

  // Delete used code
  await supabase.from('verification_codes').delete().eq('phone', phone)

  return NextResponse.json({
    phone: user.phone,
    name: user.name,
    tickets: tickets.map(t => ({
      number: t.number,
      status: t.status,
      raffle_name: t.raffle.name,
      raffle_prize: t.raffle.prize,
      raffle_draw_date: t.raffle.draw_date,
      ticket_price_cents: t.raffle.ticket_price_cents,
    })),
  })
}