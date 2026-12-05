import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  // Get payment with ticket and raffle
  const { data: payment, error: payError } = await supabase
    .from('payments')
    .select(`
      *,
      ticket:tickets(number, raffle_id),
      raffle:raffles(name)
    `)
    .eq('id', params.id)
    .single()

  if (payError || !payment) {
    return NextResponse.json({ error: 'Pago no encontrado' }, { status: 404 })
  }

  if (payment.status !== 'pending') {
    return NextResponse.json({ error: 'Pago ya procesado' }, { status: 400 })
  }

  // Approve payment
  const { error: updateError } = await supabase
    .from('payments')
    .update({
      status: 'approved',
      approved_by_id: (session.user as any).id,
      approved_at: new Date().toISOString(),
    })
    .eq('id', params.id)

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

  // Update ticket to paid
  const { error: ticketError } = await supabase
    .from('tickets')
    .update({ status: 'paid' })
    .eq('id', payment.ticket.id)

  if (ticketError) return NextResponse.json({ error: ticketError.message }, { status: 500 })

  return NextResponse.json({
    success: true,
    whatsapp_link: `https://wa.me/${process.env.ADMIN_PHONE}?text=${encodeURIComponent(`✅ Pago confirmado. Ticket #${payment.ticket.number} de "${payment.raffle.name}" aprobado.`)}`
  })
}