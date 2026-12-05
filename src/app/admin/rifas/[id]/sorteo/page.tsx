'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { RotateCcw, Trophy, CheckCircle, AlertCircle, Loader2, Download } from 'lucide-react'
import { Roulette } from '@/components/raffle/Roulette'

interface Raffle {
  id: string
  name: string
  prize: string
  ticket_price_cents: number
  status: string
}

interface DrawResult {
  winner: {
    ticketNumber: number
    buyerPhone: string
    buyerName: string
  }
  seed: string
}

export default function SorteoPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [raffle, setRaffle] = useState<Raffle | null>(null)
  const [participants, setParticipants] = useState<Array<{ticketNumber: number, buyerPhone: string, buyerName: string}>>([])
  const [loading, setLoading] = useState(true)
  const [drawing, setDrawing] = useState(false)
  const [result, setResult] = useState<DrawResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fetch raffle info
    fetch(`/api/raffles/${id}`)
      .then(res => res.json())
      .then(data => {
        setRaffle(data)
      })
      .catch(() => router.push('/admin/rifas'))

    // Fetch participants (paid tickets)
    fetch(`/api/raffles/${id}/draw/participants`)
      .then(res => res.json())
      .then(data => {
        setParticipants(data.participants || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id, router])

  const handleDraw = async () => {
    if (participants.length === 0) {
      setError('No hay tickets pagados para sortear')
      return
    }

    setDrawing(true)
    setError(null)

    try {
      const res = await fetch('/api/draws/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raffle_id: id }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error en el sorteo')
      }

      const data = await res.json()
      setResult(data.draw)
      setRaffle(prev => prev ? { ...prev, status: 'drawn' } : null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al sortear')
    } finally {
      setDrawing(false)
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

  const canDraw = raffle.status === 'active' && participants.length > 0 && !result
  const alreadyDrawn = raffle.status === 'drawn' || raffle.status === 'completed'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href={`/admin/rifas/${id}`} className="text-orange-600 hover:underline text-sm mb-2 inline-block">
            ← Volver a la rifa
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Sorteo en vivo: {raffle.name}</h1>
          <p className="text-gray-600">Premio: {raffle.prize}</p>
        </div>
      </div>

      {/* Status */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          raffle.status === 'active' ? 'bg-green-100 text-green-700' :
          raffle.status === 'drawn' ? 'bg-blue-100 text-blue-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {raffle.status.toUpperCase()}
        </span>
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
          {participants.length} participante(s)
        </span>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}

      {/* Roulette */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Ruleta del sorteo</span>
            {result && (
              <span className="text-sm font-normal text-green-600 flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                SORTEO COMPLETADO
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Roulette
            participants={participants}
            onDraw={handleDraw}
            raffleName={raffle.name}
            ticketPrice={raffle.ticket_price_cents}
          />
        </CardContent>
      </Card>

      {/* Winner Info */}
      {result && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Trophy className="h-5 w-5" />
              ¡GANADOR CONFIRMADO!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-6 rounded-lg border border-green-200">
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-500">Ticket ganador</p>
                  <p className="text-4xl font-bold text-green-600">#{result.winner.ticketNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Comprador</p>
                  <p className="text-xl font-bold text-gray-900">{result.winner.buyerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">WhatsApp</p>
                  <p className="text-xl font-bold text-gray-900">{result.winner.buyerPhone}</p>
                </div>
              </div>
              <div className="text-center text-sm text-green-700">
                <p>Seed de verificación: <code className="font-mono bg-white px-2 py-1 rounded">{result.seed}</code></p>
                <p className="mt-1">Cualquiera puede verificar este resultado con el seed y la lista de participantes.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Exportar acta (PDF)
              </Button>
              <Link href={`/admin/rifas/${id}`}>
                <Button className="flex-1">
                  Volver a la rifa
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Participants List */}
      <Card>
        <CardHeader>
          <CardTitle>Participantes en el sorteo ({participants.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {participants.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No hay tickets pagados para participar en el sorteo.
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-200">
                    <th className="p-3 font-medium">Ticket</th>
                    <th className="p-3 font-medium">Comprador</th>
                    <th className="p-3 font-medium">WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {participants.map(p => (
                    <tr key={p.ticketNumber} className={result?.winner.ticketNumber === p.ticketNumber ? 'bg-green-50' : 'hover:bg-gray-50'}>
                      <td className="p-3 font-mono font-medium">{result?.winner.ticketNumber === p.ticketNumber ? '👑 ' : ''}#{p.ticketNumber}</td>
                      <td className="p-3">{p.buyerName}</td>
                      <td className="p-3 text-gray-600">{p.buyerPhone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {alreadyDrawn && (
        <div className="text-center text-gray-500">
          <p>Este sorteo ya se realizó. El ganador fue el ticket <strong>#{result?.winner.ticketNumber}</strong>.</p>
        </div>
      )}
    </div>
  )
}