'use client'

import { useEffect, useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { TicketPlus, CreditCard, RotateCcw, Users, Ticket, DollarSign, TrendingUp, Calendar } from 'lucide-react'

interface Stats {
  totalRaffles: number
  activeRaffles: number
  totalTicketsSold: number
  pendingPayments: number
  totalRevenue: number
}

interface RecentRaffle {
  id: string
  name: string
  prize: string
  status: string
  draw_date: string
  tickets_sold: number
  total_tickets: number
  revenue: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentRaffles, setRecentRaffles] = useState<RecentRaffle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data.stats)
        setRecentRaffles(data.recentRaffles)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  const statCards = [
    {
      title: 'Rifas totales',
      value: stats?.totalRaffles || 0,
      icon: TicketPlus,
      color: 'bg-blue-100 text-blue-600',
      href: '/admin/rifas',
    },
    {
      title: 'Rifas activas',
      value: stats?.activeRaffles || 0,
      icon: Ticket,
      color: 'bg-green-100 text-green-600',
      href: '/admin/rifas?status=active',
    },
    {
      title: 'Tickets vendidos',
      value: stats?.totalTicketsSold || 0,
      icon: TrendingUp,
      color: 'bg-purple-100 text-purple-600',
      href: '/admin/pagos',
    },
    {
      title: 'Pagos pendientes',
      value: stats?.pendingPayments || 0,
      icon: CreditCard,
      color: 'bg-yellow-100 text-yellow-600',
      href: '/admin/pagos?status=pending',
    },
    {
      title: 'Ingresos totales',
      value: formatCurrency(stats?.totalRevenue || 0),
      icon: DollarSign,
      color: 'bg-orange-100 text-orange-600',
      href: '/admin/pagos?status=approved',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Resumen de tu plataforma de rifas</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((stat, i) => (
          <Link key={i} href={stat.href} className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        <Link href="/admin/rifas/nueva">
          <Button>
            <TicketPlus className="h-4 w-4 mr-2" />
            Nueva Rifa
          </Button>
        </Link>
        <Link href="/admin/pagos?status=pending">
          <Button variant="outline">
            <CreditCard className="h-4 w-4 mr-2" />
            Ver pagos pendientes
          </Button>
        </Link>
        <Link href="/admin/rifas">
          <Button variant="outline">
            <Ticket className="h-4 w-4 mr-2" />
            Ver todas las rifas
          </Button>
        </Link>
      </div>

      {/* Recent Raffles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Rifas recientes</CardTitle>
          <Link href="/admin/rifas" className="text-sm text-orange-600 hover:underline">
            Ver todas
          </Link>
        </CardHeader>
        <CardContent>
          {recentRaffles.length === 0 ? (
            <div className="text-center py-8">
              <TicketPlus className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No hay rifas aún</p>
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
                  <tr className="text-left text-sm text-gray-500 border-b border-gray-200">
                    <th className="pb-3 font-medium">Rifa</th>
                    <th className="pb-3 font-medium">Estado</th>
                    <th className="pb-3 font-medium">Progreso</th>
                    <th className="pb-3 font-medium">Sorteo</th>
                    <th className="pb-3 font-medium">Ingresos</th>
                    <th className="pb-3 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentRaffles.map(raffle => (
                    <tr key={raffle.id} className="hover:bg-gray-50">
                      <td className="py-4">
                        <div className="font-medium text-gray-900">{raffle.name}</div>
                        <div className="text-sm text-gray-500">{raffle.prize}</div>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          raffle.status === 'active' ? 'bg-green-100 text-green-700' :
                          raffle.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                          raffle.status === 'drawn' ? 'bg-blue-100 text-blue-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {raffle.status}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-orange-500 rounded-full"
                              style={{ width: `${(raffle.tickets_sold / raffle.total_tickets) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">
                            {raffle.tickets_sold}/{raffle.total_tickets}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-gray-600">
                        {formatDate(raffle.draw_date)}
                      </td>
                      <td className="py-4 font-medium text-gray-900">
                        {formatCurrency(raffle.revenue)}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/rifas/${raffle.id}`} className="text-orange-600 hover:underline text-sm">
                            Ver
                          </Link>
                          {raffle.status === 'active' && (
                            <Link href={`/admin/rifas/${raffle.id}/sorteo`} className="text-blue-600 hover:underline text-sm">
                              Sortear
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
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