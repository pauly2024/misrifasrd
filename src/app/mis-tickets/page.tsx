'use client'

import { useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Ticket, CheckCircle, Clock, XCircle, Search, Phone, Loader2 } from 'lucide-react'

interface TicketInfo {
  number: number
  status: string
  raffle_name: string
  raffle_prize: string
  raffle_draw_date: string
  ticket_price_cents: number
}

interface BuyerData {
  phone: string
  name: string
  tickets: TicketInfo[]
}

export default function MisTicketsPage() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'phone' | 'code' | 'result'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<BuyerData | null>(null)

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) return

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/mis-tickets/request-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al enviar código')
      }

      setStep('code')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || code.length !== 6) return

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/mis-tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Código inválido')
      }

      const buyerData = await res.json()
      setData(buyerData)
      setStep('result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const statusConfig = {
    paid: { icon: CheckCircle, color: 'text-green-600 bg-green-100', label: 'Pagado' },
    reserved: { icon: Clock, color: 'text-yellow-600 bg-yellow-100', label: 'Reservado (15 min)' },
    available: { icon: Ticket, color: 'text-gray-400 bg-gray-100', label: 'Disponible' },
    cancelled: { icon: XCircle, color: 'text-red-600 bg-red-100', label: 'Cancelado' },
  }

  if (step === 'phone') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-100 flex items-center justify-center">
              <Ticket className="h-8 w-8 text-orange-600" />
            </div>
            <CardTitle className="text-2xl">Verifica tus Boletos</CardTitle>
            <p className="text-gray-600">Ingresa tu WhatsApp para recibir un código de acceso</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="phone">WhatsApp (ej: 8291234567)</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="8291234567"
                  maxLength={10}
                  required
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Enviar código'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === 'code') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
              <Phone className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Código de verificación</CardTitle>
            <p className="text-gray-600">Enviamos un código de 6 dígitos a <strong>{phone}</strong></p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCodeSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="code">Código de 6 dígitos</Label>
                <Input
                  id="code"
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="123456"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  disabled={loading}
                  className="text-center text-2xl tracking-widest font-mono"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verificar'}
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setStep('phone')}>
                Cambiar número
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Results
  const paidTickets = data?.tickets.filter(t => t.status === 'paid') || []
  const reservedTickets = data?.tickets.filter(t => t.status === 'reserved') || []

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mis Boletos</h1>
            <p className="text-gray-600">{data?.name} • {data?.phone}</p>
          </div>
          <Button variant="outline" onClick={() => { setStep('phone'); setData(null); setCode(''); }}>
            <Phone className="h-4 w-4 mr-2" />
            Cambiar número
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-green-600">{paidTickets.length}</p>
              <p className="text-sm text-gray-500">Pagados</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-yellow-600">{reservedTickets.length}</p>
              <p className="text-sm text-gray-500">Reservados</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-orange-600">
                {formatCurrency(paidTickets.reduce((sum, t) => sum + t.ticket_price_cents, 0))}
              </p>
              <p className="text-sm text-gray-500">Total invertido</p>
            </CardContent>
          </Card>
        </div>

        {/* Tickets by Raffle */}
        {data?.tickets.length > 0 && (
          <div className="space-y-6">
            {Object.entries(
              data.tickets.reduce((acc, ticket) => {
                const key = ticket.raffle_name
                if (!acc[key]) acc[key] = []
                acc[key].push(ticket)
                return acc
              }, {} as Record<string, TicketInfo[]>)
            ).map(([raffleName, tickets]) => (
              <Card key={raffleName}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{raffleName}</CardTitle>
                      <p className="text-gray-600">{tickets[0].raffle_prize} • Sorteo: {formatDate(tickets[0].raffle_draw_date)}</p>
                    </div>
                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                      {tickets.length} tickets
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {tickets.map(ticket => {
                      const config = statusConfig[ticket.status as keyof typeof statusConfig] || statusConfig.available
                      const Icon = config.icon
                      return (
                        <div
                          key={ticket.number}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config.color}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">Ticket #{ticket.number}</p>
                              <p className="text-sm text-gray-500">
                                {config.label} • {formatCurrency(ticket.ticket_price_cents)}
                              </p>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
                            {config.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}