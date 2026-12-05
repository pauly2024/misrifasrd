'use client'

import { useEffect, useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { TicketPlus, Search, Filter, Ticket, Calendar, DollarSign, Trash2, Edit, Eye, RotateCcw } from 'lucide-react'

interface Raffle {
  id: string
  name: string
  prize: string
  status: string
  draw_date: string
  total_tickets: number
  ticket_price_cents: number
  tickets: { number: number; status: string }[]
  payments: { amount_cents: number; status: string }[]
}

export default function AdminRifasPage() {
  const [raffles, setRaffles] = useState<Raffle[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetch('/api/raffles')
      .then(res => res.json())
      .then(data => {
        setRaffles(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filteredRaffles = raffles.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.prize.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta rifa? Se borrarán todos sus tickets y pagos.')) return

    try {
      const res = await fetch(`/api/raffles/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setRaffles(raffles.filter(r => r.id !== id))
      } else {
        alert('Error al eliminar')
      }
    } catch {
      alert('Error de conexión')
    }
  }

  const handleActivate = async (id: string) => {
    try {
      const res = await fetch(`/api/raffles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' }),
      })
      if (res.ok) {
        setRaffles(raffles.map(r => r.id === id ? { ...r, status: 'active' } : r))
      }
    } catch {
      alert('Error al activar')
    }
  }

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
          <h1 className="text-3xl font-bold text-gray-900">Rifas</h1>
          <p className="text-gray-600">Administra tus rifas, tickets y sorteos</p>
        </div>
        <Link href="/admin/rifas/nueva">
          <Button>
            <TicketPlus className="h-4 w-4 mr-2" />
            Nueva Rifa
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nombre o premio..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">Todos los estados</option>
              <option value="draft">Borrador</option>
              <option value="active">Activa</option>
              <option value="drawn">Sorteada</option>
              <option value="completed">Completada</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {filteredRaffles.length === 0 ? (
            <div className="text-center py-12">
              <TicketPlus className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No hay rifas</p>
              <Link href="/admin/rifas/nueva">
                <Button className="mt-4" size="sm">
                  <TicketPlus className="h-4 w-4 mr-2" />
                  Crear primera rifa
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b border-gray-200 bg-gray-50">
                    <th className="p-4 font-medium">Rifa</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium">Tickets</th>
                    <th className="p-4 font-medium">Precio</th>
                    <th className="p-4 font-medium">Sorteo</th>
                    <th className="p-4 font-medium">Ingresos</th>
                    <th className="p-4 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredRaffles.map(raffle => {
                    const soldCount = raffle.tickets?.filter(t => t.status === 'paid').length || 0
                    const approvedPayments = raffle.payments?.filter(p => p.status === 'approved') || []
                    const revenue = approvedPayments.reduce((sum, p) => sum + p.amount_cents, 0)
                    const pendingCount = raffle.payments?.filter(p => p.status === 'pending').length || 0

                    return (
                      <tr key={raffle.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="font-medium text-gray-900">{raffle.name}</div>
                          <div className="text-sm text-gray-500">{raffle.prize}</div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            raffle.status === 'active' ? 'bg-green-100 text-green-700' :
                            raffle.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                            raffle.status === 'drawn' ? 'bg-blue-100 text-blue-700' :
                            'bg-purple-100 text-purple-700'
                          }`}>
                            {raffle.status}
                          </span>
                          {pendingCount > 0 && (
                            <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                              {pendingCount} pendientes
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-orange-500 rounded-full"
                                style={{ width: `${(soldCount / raffle.total_tickets) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              {soldCount}/{raffle.total_tickets}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {formatCurrency(raffle.ticket_price_cents)}
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {formatDate(raffle.draw_date)}
                        </td>
                        <td className="p-4 font-medium text-gray-900">
                          {formatCurrency(revenue)}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Link href={`/admin/rifas/${raffle.id}`} className="p-2 text-gray-500 hover:text-orange-600" title="Ver detalles">
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link href={`/admin/rifas/${raffle.id}`} className="p-2 text-gray-500 hover:text-blue-600" title="Editar">
                              <Edit className="h-4 w-4" />
                            </Link>
                            {raffle.status === 'active' && (
                              <Link href={`/admin/rifas/${raffle.id}/sorteo`} className="p-2 text-gray-500 hover:text-purple-600" title="Sortear">
                                <RotateCcw className="h-4 w-4" />
                              </Link>
                            )}
                            {raffle.status === 'draft' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleActivate(raffle.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                Activar
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(raffle.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}