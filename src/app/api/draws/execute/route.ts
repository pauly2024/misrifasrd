import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { drawWinner, generateSeed, type DrawParticipant } from '@/lib/draw'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await req.json()
  const { raffle_id } = body

  // Get paid tickets with buyer info
  const { data: tickets, error } = await supabase
    .from('tickets')
    .select(`
      number,
      buyer:users!buyer_id(phone, name)
    `)
    .eq('raffle_id', raffle_id)
    .eq('status', 'paid')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (!tickets.length) {
    return NextResponse.json({ error: 'No hay tickets pagados para sortear' }, { status: 400 })
  }

  const participants: DrawParticipant[] = tickets.map(t => ({
    ticketNumber: t.number,
    buyerPhone: t.buyer?.phone || '',
    buyerName: t.buyer?.name || 'Anónimo',
  }))

  const seed = generateSeed()
  const { winner } = drawWinner(participants, seed)

  // Save draw
  const { data: draw, error: drawError } = await supabase
    .from('draws')
    .insert({
      raffle_id,
      seed,
      winner_ticket_id: tickets.find(t => t.number === winner.ticketNumber)?.id,
      participants_json: participants,
    })
    .select()
    .single()

  if (drawError) return NextResponse.json({ error: drawError.message }, { status: 500 })

  // Update raffle status
  await supabase
    .from('raffles')
    .update({ status: 'drawn' })
    .eq('id', raffle_id)

  return NextResponse.json({
    success: true,
    draw: {
      ...draw,
      winner,
    },
  })
}