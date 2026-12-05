import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data: raffles, error } = await supabase
    .from('raffles')
    .select(`
      *,
      tickets:tickets(count),
      payments:payments(count, status)
    `)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(raffles)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await req.json()
  const { name, prize, prize_images, total_tickets, ticket_price_cents, draw_date } = body

  const { data: raffle, error } = await supabase
    .from('raffles')
    .insert({
      name,
      prize,
      prize_images: prize_images || [],
      total_tickets,
      ticket_price_cents,
      draw_date,
      admin_id: (session.user as any).id,
      status: 'draft',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Create tickets
  const tickets = Array.from({ length: total_tickets }, (_, i) => ({
    number: i + 1,
    raffle_id: raffle.id,
    status: 'available',
  }))

  const { error: ticketsError } = await supabase.from('tickets').insert(tickets)
  if (ticketsError) return NextResponse.json({ error: ticketsError.message }, { status: 500 })

  return NextResponse.json(raffle)
}