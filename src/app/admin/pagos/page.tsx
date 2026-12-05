'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PaymentRow } from '@/components/admin/PaymentRow'
import { Search, Filter, CreditCard, Download, Clock, CheckCircle, XCircle } from 'lucide-react'

interface Payment {
  id: string
  amount_cents: number
  status: 'pending' | 'approved' | 'rejected'
  buyer_phone: string
  buyer_name?: string
  proof_url?: string
  created_at: string
  ticket: { number: number }
  raffle: { name: string; id: string }
}

export default function AdminPagosPage() {
  const searchParams = useSearchParams()
  const statusFilter = searchParams.get('status') || 'all'
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/admin/payments')
      .then(res => res.json())
      .then(data => {
        setPayments(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filteredPayments = payments.filter(p => {
    const matchesSearch = p.raffle.name.toLowerCase().includes(search.toLowerCase()) ||
      p.buyer_phone.includes(search) ||
      p.ticket.number.toString().includes(search)
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/payments/${id}/approve`, { method: 'POST' })
      if (res.ok) {
        const result = await res.json()
        if (result.whatsapp_link) window.open(result.whatsapp_link, '_blank')
        setPayments(payments.map(p => p.id === id ? { ...p, status: 'approved' } : p))
      }
    } catch {
      alert('Error al aprobar')
    }
  }

  const handleReject = async (id: string, reason: string) => {
    try {
      const res = await fetch(`/api/payments/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })
      if (res.ok) {
        const result = await res.json()
        if (result.whatsapp_link) window.open(result.whatsapp_link, '_blank')
        setPayments(payments.map(p => p.id === id ? { ...p, status: 'rejected' } : p))
      }
    } catch {
      alert('Error al rechazar')
    }
  }

  const statusTabs = [
    { value: 'all', label: 'Todos', icon: CreditCard },
    { value: 'pending', label: 'Pendientes', icon: Clock },
    { value: 'approved', label: 'Aprobados', icon: CheckCircle },
    { value: 'rejected', label: 'Rechazados', icon: XCircle },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pagos</h1>
          <p className="text-gray-600">Verifica y administra los pagos de tus rifas</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', count: payments.length, color: 'bg-gray-100 text-gray-600' },
          { label: 'Pendientes', count: payments.filter(p => p.status === 'pending').length, color: 'bg-yellow-100 text-yellow-600' },
          { label: 'Aprobados', count: payments.filter(p => p.status === 'approved').length, color: 'bg-green-100 text-green-600' },
          { label: 'Rechazados', count: payments.filter(p => p.status === 'rejected').length, color: 'bg-red-100 text-red-600' },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold" style={{ color: stat.color.split(' ')[1] }}>{stat.count}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por rifa, comprador, ticket..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="flex gap-2" role="tablist">
              {statusTabs.map(tab => (
                <button
                  key={tab.value}
                  role="tab"
                  aria-selected={statusFilter === tab.value}
                  onClick={() => window.history.pushState(null, '', `?status=${tab.value}`)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    statusFilter === tab.value
                      ? 'bg-orange-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="h-4 w-4 inline mr-1" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <Card>
        <CardContent className="p-0">
          {filteredPayments.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No hay pagos con esos filtros</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b border-gray-200 bg-gray-50">
                    <th className="p-4 font-medium">Ticket</th>
                    <th className="p-4 font-medium">Rifa</th>
                    <th className="p-4 font-medium">Comprador</th>
                    <th className="p-4 font-medium">Monto</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium">Fecha</th>
                    <th className="p-4 font-medium">Comprobante</th>
                    <th className="p-4 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPayments.map(payment => (
                    <PaymentRow
                      key={payment.id}
                      payment={payment}
                      onApprove={handleApprove}
                      onReject={handleReject}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}