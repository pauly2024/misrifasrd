import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { raffle_id, ticket_numbers, buyer_phone, buyer_name } = body

  if (!raffle_id || !ticket_numbers?.length || !buyer_phone) {
    return NextResponse.json({ error: 'Faltan datos requeridos' }, { status: 400 })
  }

  // Check tickets availability
  const { data: tickets, error: checkError } = await supabase
    .from('tickets')
    .select('id, number, status')
    .eq('raffle_id', raffle_id)
    .in('number', ticket_numbers)

  if (checkError) return NextResponse.json({ error: checkError.message }, { status: 500 })

  const unavailable = tickets.filter(t => t.status !== 'available')
  if (unavailable.length > 0) {
    return NextResponse.json(
      { error: `Tickets no disponibles: ${unavailable.map(t => t.number).join(', ')}` },
      { status: 400 }
    )
  }

  // Reserve tickets (15 minutes)
  const reservedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString()

  // Get or create buyer user
  let { data: buyer } = await supabase
    .from('users')
    .select('id')
    .eq('phone', buyer_phone)
    .single()

  if (!buyer) {
    const { data: newBuyer } = await supabase
      .from('users')
      .insert({ phone: buyer_phone, name: buyer_name, role: 'buyer' })
      .select('id')
      .single()
    buyer = newBuyer
  }

  // Update tickets
  const { error: updateError } = await supabase
    .from('tickets')
    .update({
      status: 'reserved',
      reserved_until: reservedUntil,
      buyer_id: buyer?.id,
    })
    .eq('raffle_id', raffle_id)
    .in('number', ticket_numbers)

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

  // Get raffle info for WhatsApp link
  const { data: raffle } = await supabase
    .from('raffles')
    .select('name, ticket_price_cents')
    .eq('id', raffle_id)
    .single()

  const totalAmount = (raffle?.ticket_price_cents || 0) * ticket_numbers.length

  return NextResponse.json({
    success: true,
    reserved_until: reservedUntil,
    total_amount: totalAmount,
    tickets: ticket_numbers,
  })
}