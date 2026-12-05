'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TicketGrid } from '@/components/raffle/TicketGrid'
import { Calendar, DollarSign, Ticket, Users, Clock, ArrowLeft } from 'lucide-react'

interface Raffle {
  id: string
  name: string
  prize: string
  prize_images: string[]
  total_tickets: number
  ticket_price_cents: number
  draw_date: string
  status: string
  tickets: { number: number; status: string }[]
  admin: { name: string; phone: string }
}

export default function RafflePage() {
  const params = useParams()
  const id = params.id as string
  const [raffle, setRaffle] = useState<Raffle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/raffles/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Rifa no encontrada')
        return res.json()
      })
      .then(data => {
        setRaffle(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [id])

  const handleSelectTickets = (numbers: number[]) => {
    if (numbers.length === 0) return
    window.location.href = `/comprar/${id}?tickets=${numbers.join(',')}`
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  if (error || !raffle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Rifa no encontrada</h1>
          <Link href="/" className="text-orange-600 hover:underline">Volver al inicio</Link>
        </div>
      </div>
    )
  }

  if (raffle.status !== 'active') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-100 flex items-center justify-center">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Esta rifa no está activa</h1>
            <p className="text-gray-600 mb-6">
              {raffle.status === 'draft' ? 'La rifa está en borrador.' : 'La rifa ya finalizó.'}
            </p>
            <Link href="/" className="text-orange-600 hover:underline">Ver otras rifas</Link>
          </div>
        </div>
      </div>
    )
  }

  const soldCount = raffle.tickets.filter(t => t.status === 'paid').length
  const availableCount = raffle.tickets.filter(t => t.status === 'available').length
  const progress = (soldCount / raffle.total_tickets) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-orange-600 font-bold text-lg">
            <Ticket className="h-6 w-6" />
            misrifasrd
          </Link>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>Admin: {raffle.admin.name}</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Prize Image */}
        {raffle.prize_images.length > 0 && (
          <div className="mb-8 rounded-xl overflow-hidden shadow-lg">
            <img
              src={raffle.prize_images[0]}
              alt={raffle.prize}
              className="w-full h-64 md:h-80 object-cover"
            />
          </div>
        )}

        {/* Raffle Info */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{raffle.name}</h1>
              <p className="text-xl text-orange-600 font-semibold">{raffle.prize}</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-orange-600" />
                  Información de la rifa
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                      <DollarSign className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Precio por ticket</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(raffle.ticket_price_cents)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <Ticket className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tickets totales</p>
                      <p className="text-2xl font-bold text-gray-900">{raffle.total_tickets.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Fecha del sorteo</p>
                      <p className="text-lg font-bold text-gray-900">{formatDate(raffle.draw_date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Vendidos / Disponibles</p>
                      <p className="text-2xl font-bold text-gray-900">{soldCount} / {availableCount}</p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Progreso</span>
                    <span className="font-semibold text-gray-900">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* How to buy */}
            <Card className="bg-orange-50 border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-orange-600" />
                  ¿Cómo comprar?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-sm flex items-center justify-center font-bold">1</span>
                    <span>Elige tus tickets abajo (click para seleccionar)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-sm flex items-center justify-center font-bold">2</span>
                    <span>Click "Continuar a WhatsApp" - se abre el chat con tu pedido listo</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-sm flex items-center justify-center font-bold">3</span>
                    <span>Envía el comprobante de depósito a BHD cuenta <strong>8373847747</strong></span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-sm flex items-center justify-center font-bold">4</span>
                    <span>El admin verifica y aprueba - tus tickets quedan confirmados</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>

          {/* Right: Ticket Grid */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Elige tus tickets</span>
                  <span className="text-sm font-normal text-gray-500">
                    {formatCurrency(raffle.ticket_price_cents)} c/u
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TicketGrid
                  tickets={raffle.tickets}
                  totalTickets={raffle.total_tickets}
                  ticketPrice={raffle.ticket_price_cents}
                  onSelect={handleSelectTickets}
                  maxSelect={10}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}