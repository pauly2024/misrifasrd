import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { data: tickets, error } = await supabase
    .from('tickets')
    .select(`
      number,
      buyer:users!buyer_id(phone, name)
    `)
    .eq('raffle_id', params.id)
    .eq('status', 'paid')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const participants = (tickets || []).map(t => ({
    ticketNumber: t.number,
    buyerPhone: t.buyer?.phone || '',
    buyerName: t.buyer?.name || 'Anónimo',
  }))

  return NextResponse.json({ participants })
}