'use client'

import { useEffect, useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, RotateCcw, CheckCircle, Download, Eye } from 'lucide-react'
import Link from 'next/link'

interface Draw {
  id: string
  seed: string
  winner_ticket_id: string | null
  participants_json: Array<{ticketNumber: number, buyerPhone: string, buyerName: string}>
  drawn_at: string
  raffle: {
    id: string
    name: string
    prize: string
    ticket_price_cents: number
  }
}

export default function AdminSorteosPage() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/draws')
      .then(res => res.json())
      .then(data => {
        setDraws(data)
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sorteos realizados</h1>
        <p className="text-gray-600">Historial de sorteos con seed verificable</p>
      </div>

      {draws.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Trophy className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No hay sorteos realizados aún</p>
            <p className="text-sm text-gray-400 mt-2">Los sorteos aparecen aquí cuando se completan desde la rifa</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {draws.map(draw => (
            <Card key={draw.id}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-green-100 flex items-center justify-center">
                      <Trophy className="h-8 w-8 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{draw.raffle.name}</h3>
                      <p className="text-gray-600">{draw.raffle.prize} • {formatCurrency(draw.raffle.ticket_price_cents)} c/u</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Sorteado: {formatDate(draw.drawn_at)} • {draw.participants_json.length} participantes
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {draw.winner_ticket_id && (
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Ganador</p>
                        <p className="text-2xl font-bold text-green-600">
                          #{draw.participants_json.find(p => p.ticketNumber === draw.winner_ticket_id)?.ticketNumber}
                        </p>
                        <p className="text-sm text-gray-500">
                          {draw.participants_json.find(p => p.ticketNumber === draw.winner_ticket_id)?.buyerName}
                        </p>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Link href={`/admin/rifas/${draw.raffle.id}`}>
                        <button className="px-4 py-2 text-sm text-orange-600 hover:text-orange-700 font-medium">
                          Ver rifa
                        </button>
                      </Link>
                      <button className="px-4 py-2 text-sm text-gray-600 hover:text-gray-700 font-medium border border-gray-300 rounded-lg">
                        <Download className="h-4 w-4 inline mr-1" />
                        Acta PDF
                      </button>
                    </div>
                  </div>
                </div>

                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
                    Ver seed de verificación y participantes
                  </summary>
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm">
                    <p className="font-mono text-xs break-all mb-2">
                      Seed: <code>{draw.seed}</code>
                    </p>
                    <div className="max-h-40 overflow-y-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-left text-gray-500">
                            <th className="p-2">Ticket</th>
                            <th className="p-2">Comprador</th>
                            <th className="p-2">WhatsApp</th>
                          </tr>
                        </thead>
                        <tbody>
                          {draw.participants_json.map(p => (
                            <tr key={p.ticketNumber} className={p.ticketNumber === draw.winner_ticket_id ? 'bg-green-100' : ''}>
                              <td className="p-2 font-mono">#{p.ticketNumber}</td>
                              <td className="p-2">{p.buyerName}</td>
                              <td className="p-2 text-gray-600">{p.buyerPhone}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </details>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}