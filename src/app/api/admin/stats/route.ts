import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  // Get all raffles
  const { data: raffles, error: rafflesError } = await supabase
    .from('raffles')
    .select(`
      id,
      name,
      prize,
      status,
      draw_date,
      total_tickets,
      ticket_price_cents,
      tickets:tickets(status),
      payments:payments(amount_cents, status)
    `)
    .order('created_at', { ascending: false })

  if (rafflesError) {
    return NextResponse.json({ error: rafflesError.message }, { status: 500 })
  }

  // Calculate stats
  const totalRaffles = raffles.length
  const activeRaffles = raffles.filter(r => r.status === 'active').length

  let totalTicketsSold = 0
  let totalRevenue = 0
  let pendingPayments = 0

  const recentRaffles = raffles.slice(0, 10).map(raffle => {
    const ticketsSold = raffle.tickets?.filter((t: any) => t.status === 'paid').length || 0
    const approvedPayments = raffle.payments?.filter((p: any) => p.status === 'approved') || []
    const revenue = approvedPayments.reduce((sum: number, p: any) => sum + p.amount_cents, 0)
    const pendingCount = raffle.payments?.filter((p: any) => p.status === 'pending').length || 0

    totalTicketsSold += ticketsSold
    totalRevenue += revenue
    pendingPayments += pendingCount

    return {
      id: raffle.id,
      name: raffle.name,
      prize: raffle.prize,
      status: raffle.status,
      draw_date: raffle.draw_date,
      tickets_sold: ticketsSold,
      total_tickets: raffle.total_tickets,
      revenue,
    }
  })

  return NextResponse.json({
    stats: {
      totalRaffles,
      activeRaffles,
      totalTicketsSold,
      pendingPayments,
      totalRevenue,
    },
    recentRaffles,
  })
}