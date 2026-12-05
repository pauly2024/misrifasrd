'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { TicketPlus, Eye, Edit, RotateCcw, CreditCard, Trash2, Ticket, Calendar, DollarSign, TrendingUp, Download } from 'lucide-react'
import { TicketGrid } from '@/components/raffle/TicketGrid'
import { PaymentRow } from '@/components/admin/PaymentRow'

interface Raffle {
  id: string
  name: string
  prize: string
  prize_images: string[]
  total_tickets: number
  ticket_price_cents: number
  draw_date: string
  status: string
  tickets: { id: string; number: number; status: string; reserved_until?: string; buyer_id?: string }[]
  payments: {
    id: string
    amount_cents: number
    status: string
    buyer_phone: string
    buyer_name?: string
    proof_url?: string
    created_at: string
    ticket: { number: number }
  }[]
  admin: { name: string; phone: string }
}

export default function AdminRaffleDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [raffle, setRaffle] = useState<Raffle | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState({ name: '', prize: '', total_tickets: '', ticket_price_cents: '', draw_date: '' })

  useEffect(() => {
    fetch(`/api/raffles/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Rifa no encontrada')
        return res.json()
      })
      .then(data => {
        setRaffle(data)
        setEditData({
          name: data.name,
          prize: data.prize,
          total_tickets: data.total_tickets.toString(),
          ticket_price_cents: data.ticket_price_cents.toString(),
          draw_date: data.draw_date.slice(0, 16),
        })
        setLoading(false)
      })
      .catch(() => {
        router.push('/admin/rifas')
      })
  }, [id, router])

  const handleUpdate = async () => {
    try {
      const res = await fetch(`/api/raffles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editData.name,
          prize: editData.prize,
          total_tickets: parseInt(editData.total_tickets),
          ticket_price_cents: parseInt(editData.ticket_price_cents),
          draw_date: editData.draw_date,
        }),
      })
      if (res.ok) {
        setRaffle(prev => prev ? { ...prev, ...editData, total_tickets: parseInt(editData.total_tickets), ticket_price_cents: parseInt(editData.ticket_price_cents) } : null)
        setEditing(false)
      }
    } catch {
      alert('Error al actualizar')
    }
  }

  const handleApprovePayment = async (paymentId: string) => {
    try {
      const res = await fetch(`/api/payments/${paymentId}/approve`, { method: 'POST' })
      if (res.ok) {
        const result = await res.json()
        if (result.whatsapp_link) window.open(result.whatsapp_link, '_blank')
        setRaffle(prev => prev ? {
          ...prev!,
          payments: prev!.payments.map(p => p.id === paymentId ? { ...p, status: 'approved' } : p),
          tickets: prev!.tickets.map(t => t.number === prev!.payments.find(p => p.id === paymentId)?.ticket.number ? { ...t, status: 'paid' } : t),
        } : null)
      }
    } catch {
      alert('Error al aprobar')
    }
  }

  const handleRejectPayment = async (paymentId: string, reason: string) => {
    try {
      const res = await fetch(`/api/payments/${paymentId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })
      if (res.ok) {
        const result = await res.json()
        if (result.whatsapp_link) window.open(result.whatsapp_link, '_blank')
        setRaffle(prev => prev ? {
          ...prev!,
          payments: prev!.payments.map(p => p.id === paymentId ? { ...p, status: 'rejected' } : p),
          tickets: prev!.tickets.map(t => t.number === prev!.payments.find(p => p.id === paymentId)?.ticket.number ? { ...t, status: 'available', buyer_id: undefined, reserved_until: undefined } : t),
        } : null)
      }
    } catch {
      alert('Error al rechazar')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  if (!raffle) return null

  const soldCount = raffle.tickets?.filter(t => t.status === 'paid').length || 0
  const reservedCount = raffle.tickets?.filter(t => t.status === 'reserved').length || 0
  const availableCount = raffle.tickets?.filter(t => t.status === 'available').length || 0
  const pendingPayments = raffle.payments?.filter(p => p.status === 'pending') || []
  const approvedPayments = raffle.payments?.filter(p => p.status === 'approved') || []
  const revenue = approvedPayments.reduce((sum, p) => sum + p.amount_cents, 0)

  const canActivate = raffle.status === 'draft'
  const canDraw = raffle.status === 'active' && soldCount > 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/admin/rifas" className="text-orange-600 hover:underline text-sm mb-2 inline-block">
            ← Volver a rifas
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{raffle.name}</h1>
          <p className="text-gray-600">{raffle.prize}</p>
        </div>
        <div className="flex gap-2">
          {canActivate && (
            <Button onClick={() => {
              fetch(`/api/raffles/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'active' }),
              }).then(() => router.refresh())
            }}>
              Activar rifa
            </Button>
          )}
          {canDraw && (
            <Link href={`/admin/rifas/${id}/sorteo`}>
              <Button>
                <RotateCcw className="h-4 w-4 mr-2" />
                Sortear
              </Button>
            </Link>
          )}
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
        </div>
      </div>

      {/* Status Badge */}
      <div className="flex flex-wrap gap-2">
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          raffle.status === 'active' ? 'bg-green-100 text-green-700' :
          raffle.status === 'draft' ? 'bg-gray-100 text-gray-700' :
          raffle.status === 'drawn' ? 'bg-blue-100 text-blue-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {raffle.status.toUpperCase()}
        </span>
        {pendingPayments.length > 0 && (
          <Link href="/admin/pagos">
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-700">
              {pendingPayments.length} pagos pendientes
            </span>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Tickets vendidos</p>
            <p className="text-3xl font-bold text-green-600">{soldCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Tickets reservados</p>
            <p className="text-3xl font-bold text-yellow-600">{reservedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Disponibles</p>
            <p className="text-3xl font-bold text-gray-600">{availableCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Ingresos confirmados</p>
            <p className="text-3xl font-bold text-orange-600">{formatCurrency(revenue)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Ticket Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Grid de tickets ({raffle.total_tickets} total)</span>
            <span className="text-sm font-normal text-gray-500">
              Verde=Disponible • Amarillo=Reservado • Azul=Pagado • Rojo=Vendido
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TicketGrid
            tickets={raffle.tickets}
            totalTickets={raffle.total_tickets}
            ticketPrice={raffle.ticket_price_cents}
            onSelect={() => {}}
            maxSelect={0}
          />
        </CardContent>
      </Card>

      {/* Pending Payments */}
      {pendingPayments.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pagos pendientes de verificación</CardTitle>
            <Link href="/admin/pagos" className="text-sm text-orange-600 hover:underline">
              Ver todos
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingPayments.map(payment => (
                <PaymentRow
                  key={payment.id}
                  payment={{
                    ...payment,
                    ticket_number: payment.ticket.number,
                    raffle_name: raffle.name,
                  }}
                  onApprove={handleApprovePayment}
                  onReject={handleRejectPayment}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Payments History */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de pagos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b border-gray-200">
                  <th className="p-3 font-medium">Ticket</th>
                  <th className="p-3 font-medium">Comprador</th>
                  <th className="p-3 font-medium">Monto</th>
                  <th className="p-3 font-medium">Estado</th>
                  <th className="p-3 font-medium">Fecha</th>
                  <th className="p-3 font-medium">Comprobante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {raffle.payments
                  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                  .map(payment => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono text-sm text-gray-600">#{payment.ticket.number}</td>
                      <td className="p-3">
                        <div className="font-medium text-gray-900">{payment.buyer_name || 'Sin nombre'}</div>
                        <div className="text-sm text-gray-500">{payment.buyer_phone}</div>
                      </td>
                      <td className="p-3 text-gray-900">{formatCurrency(payment.amount_cents)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          payment.status === 'approved' ? 'bg-green-100 text-green-700' :
                          payment.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-gray-500">{formatDate(payment.created_at)}</td>
                      <td className="p-3">
                        {payment.proof_url && (
                          <a href={payment.proof_url} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline text-sm">
                            Ver
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Editar rifa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nombre</Label>
                <Input id="edit-name" value={editData.name} onChange={e => setEditData(prev => ({ ...prev, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-prize">Premio</Label>
                <Input id="edit-prize" value={editData.prize} onChange={e => setEditData(prev => ({ ...prev, prize: e.target.value }))} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-total">Total tickets</Label>
                  <Input id="edit-total" type="number" value={editData.total_tickets} onChange={e => setEditData(prev => ({ ...prev, total_tickets: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-price">Precio (centavos)</Label>
                  <Input id="edit-price" type="number" value={editData.ticket_price_cents} onChange={e => setEditData(prev => ({ ...prev, ticket_price_cents: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-date">Fecha sorteo</Label>
                <Input id="edit-date" type="datetime-local" value={editData.draw_date} onChange={e => setEditData(prev => ({ ...prev, draw_date: e.target.value }))} />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
                <Button onClick={handleUpdate}>Guardar cambios</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}