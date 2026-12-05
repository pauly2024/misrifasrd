'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { generateWhatsAppLink } from '@/lib/whatsapp'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, DollarSign, Smartphone, Banknote, Shield, ArrowLeft, Ticket, Clock } from 'lucide-react'

interface Raffle {
  id: string
  name: string
  prize: string
  ticket_price_cents: number
}

export default function ComprarPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const id = params.id as string
  const ticketsParam = searchParams.get('tickets')
  const [raffle, setRaffle] = useState<Raffle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const ticketNumbers = ticketsParam ? ticketsParam.split(',').map(Number) : []
  const totalAmount = raffle ? ticketNumbers.length * raffle.ticket_price_cents : 0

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

  const whatsappLink = raffle
    ? generateWhatsAppLink(raffle.name, ticketNumbers)
    : ''

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  if (error || !raffle) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <Link href={`/rifa/${id}`} className="text-orange-600 hover:underline">Volver a la rifa</Link>
        </div>
      </div>
    )
  }

  if (ticketNumbers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No hay tickets seleccionados</h1>
          <Link href={`/rifa/${id}`} className="text-orange-600 hover:underline">Seleccionar tickets</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Back link */}
        <Link href={`/rifa/${id}`} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5" />
          Volver a la rifa
        </Link>

        {/* Confirmation Card */}
        <Card className="mb-6">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Confirmar tu compra</CardTitle>
            <p className="text-gray-600 mt-2">{raffle.name}</p>
            <p className="text-orange-600 font-semibold mt-1">{raffle.prize}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Tickets selected */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Ticket className="h-5 w-5 text-orange-600" />
                Tickets seleccionados ({ticketNumbers.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {ticketNumbers.map(n => (
                  <span
                    key={n}
                    className="px-3 py-1 bg-white border border-orange-200 rounded-full text-sm font-medium text-orange-700"
                  >
                    #{n}
                  </span>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center">
              <p className="text-sm text-orange-700 mb-1">Total a pagar</p>
              <p className="text-4xl font-bold text-orange-600">{formatCurrency(totalAmount)}</p>
              <p className="text-sm text-orange-700 mt-1">
                {ticketNumbers.length} ticket(s) × {formatCurrency(raffle.ticket_price_cents)}
              </p>
            </div>

            {/* Bank Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Banknote className="h-5 w-5 text-blue-600" />
                Datos para el depósito
              </h3>
              <div className="space-y-3 text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-500">Banco:</span>
                  <span className="font-mono font-semibold text-lg">BHD</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Cuenta:</span>
                  <span className="font-mono font-semibold text-lg bg-white px-3 py-1 rounded border">8373847747</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Monto:</span>
                  <span className="font-semibold">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Referencia:</span>
                  <span className="font-mono text-sm">Rifa: {raffle.name} - Tickets: {ticketNumbers.join(', ')}</span>
                </div>
              </div>
              <p className="text-xs text-blue-600 mt-4 flex items-center gap-1">
                <Shield className="h-3 w-3" />
                El admin verifica el depósito en su app BHD y aprueba manualmente
              </p>
            </div>

            {/* WhatsApp Button */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button
                className="w-full py-4 text-lg"
                style={{ backgroundColor: '#25D366', borderColor: '#25D366', color: 'white' }}
              >
                <Smartphone className="h-6 w-6 mr-2" />
                Continuar en WhatsApp
                <span className="ml-2 text-sm opacity-80">({ticketNumbers.length} tickets)</span>
              </Button>
            </a>

            {/* Steps */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="font-semibold text-gray-900 mb-4 text-center">Qué pasa después</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-green-100 flex items-center justify-center">
                    <Smartphone className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">1. WhatsApp</p>
                  <p className="text-xs text-gray-500">Se abre chat con tu pedido</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-blue-100 flex items-center justify-center">
                    <Banknote className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">2. Depositas</p>
                  <p className="text-xs text-gray-500">Envías comprobante por chat</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-orange-100 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-orange-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">3. Confirmado</p>
                  <p className="text-xs text-gray-500">Admin aprueba, tickets tuyos</p>
                </div>
              </div>
            </div>

            {/* Important notes */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Importante
              </h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Tienes <strong>15 minutos</strong> para enviar el comprobante antes que se liberen los tickets</li>
                <li>• El comprobante debe ser <strong>legible</strong> (monto, fecha, cuenta destino visible)</li>
                <li>• El admin verifica en su app BHD - la aprobación puede tardar unos minutos</li>
                <li>• Recibirás confirmación por WhatsApp cuando se apruebe</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          ¿Problemas? Contacta al admin por WhatsApp: <a href="https://wa.me/18293837441" className="text-orange-600 underline">+1 829 383 7441</a>
        </p>
      </div>
    </div>
  )
}