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

  const body = await req.json()
  const { reason } = body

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

  // Reject payment
  const { error: updateError } = await supabase
    .from('payments')
    .update({ status: 'rejected' })
    .eq('id', params.id)

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

  // Release ticket
  const { error: ticketError } = await supabase
    .from('tickets')
    .update({ status: 'available', buyer_id: null, reserved_until: null })
    .eq('id', payment.ticket.id)

  if (ticketError) return NextResponse.json({ error: ticketError.message }, { status: 500 })

  return NextResponse.json({
    success: true,
    whatsapp_link: `https://wa.me/${process.env.ADMIN_PHONE}?text=${encodeURIComponent(`❌ Pago rechazado para ticket #${payment.ticket.number} de "${payment.raffle.name}". Motivo: ${reason}. El ticket queda disponible.`)}`
  })
}