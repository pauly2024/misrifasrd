'use client'

import { useEffect, useRef, useState } from 'react'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Trophy, RotateCcw, CheckCircle } from 'lucide-react'

interface Participant {
  ticketNumber: number
  buyerPhone: string
  buyerName: string
}

interface RouletteProps {
  participants: Participant[]
  onDraw: (seed: string) => Promise<{ winner: Participant; seed: string }>
  raffleName: string
  ticketPrice: number
}

export function Roulette({ participants, onDraw, raffleName, ticketPrice }: RouletteProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSpinning, setIsSpinning] = useState(false)
  const [winner, setWinner] = useState<Participant | null>(null)
  const [seed, setSeed] = useState<string>('')
  const [rotation, setRotation] = useState(0)
  const [animationFrame, setAnimationFrame] = useState<number>()

  const totalParticipants = participants.length
  const segmentAngle = (2 * Math.PI) / totalParticipants

  useEffect(() => {
    drawWheel()
  }, [participants, rotation, winner])

  const drawWheel = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(centerX, centerY) - 10

    ctx.clearRect(0, 0, width, height)

    // Draw segments
    participants.forEach((p, i) => {
      const startAngle = rotation + i * segmentAngle - Math.PI / 2
      const endAngle = startAngle + segmentAngle

      // Alternate colors
      const hue = (i * 360) / totalParticipants
      ctx.fillStyle = `hsl(${hue}, 70%, 50%)`

      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, radius, startAngle, endAngle)
      ctx.closePath()
      ctx.fill()

      // Draw text (ticket number)
      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.rotate(startAngle + segmentAngle / 2)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 14px Arial'
      ctx.fillText(`#${p.ticketNumber}`, radius - 20, 5)
      ctx.restore()

      // Draw separator lines
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(
        centerX + radius * Math.cos(startAngle),
        centerY + radius * Math.sin(startAngle)
      )
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'
      ctx.lineWidth = 1
      ctx.stroke()
    })

    // Draw center circle
    ctx.beginPath()
    ctx.arc(centerX, centerY, 40, 0, 2 * Math.PI)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 2
    ctx.stroke()

    // Center text
    ctx.fillStyle = '#374151'
    ctx.font = 'bold 16px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(winner ? 'GANADOR' : 'RULETA', centerX, centerY - 8)
    if (winner) {
      ctx.font = 'bold 24px Arial'
      ctx.fillStyle = '#ed821e'
      ctx.fillText(`#${winner.ticketNumber}`, centerX, centerY + 20)
    }
  }

  const startSpin = async () => {
    if (isSpinning || totalParticipants === 0) return

    setIsSpinning(true)
    setWinner(null)

    // Generate random seed
    const newSeed = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 16)
    setSeed(newSeed)

    // Call API to get winner
    try {
      const result = await onDraw(newSeed)
      const winnerTicket = result.winner
      const winnerIndex = participants.findIndex(p => p.ticketNumber === winnerTicket.ticketNumber)

      // Calculate target rotation
      const targetSegmentCenter = winnerIndex * segmentAngle + segmentAngle / 2
      const extraRotations = 5 * 2 * Math.PI // 5 full rotations
      const targetRotation = extraRotations + (2 * Math.PI - targetSegmentCenter) + Math.PI / 2

      // Animate
      const duration = 4000 // 4 seconds
      const startTime = performance.now()
      const startRotation = rotation

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)

        // Easing: easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3)
        const currentRotation = startRotation + (targetRotation - startRotation) * eased

        setRotation(currentRotation)

        if (progress < 1) {
          const frame = requestAnimationFrame(animate)
          setAnimationFrame(frame)
        } else {
          setWinner(winnerTicket)
          setIsSpinning(false)
        }
      }

      const frame = requestAnimationFrame(animate)
      setAnimationFrame(frame)
    } catch (error) {
      console.error('Draw error:', error)
      setIsSpinning(false)
    }
  }

  useEffect(() => {
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame)
    }
  }, [animationFrame])

  return (
    <div className="space-y-6">
      {/* Canvas */}
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="rounded-xl shadow-lg border border-gray-200 max-w-full h-auto"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4">
        {!winner ? (
          <Button
            size="lg"
            onClick={startSpin}
            disabled={isSpinning || totalParticipants === 0}
            className="w-64"
          >
            {isSpinning ? (
              <>
                <RotateCcw className="mr-2 h-5 w-5 animate-spin" />
                Girando...
              </>
            ) : (
              <>
                <RotateCcw className="mr-2 h-5 w-5" />
                ¡SORTEAR!
              </>
            )}
          </Button>
        ) : (
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle className="h-6 w-6" />
              <span className="text-xl font-bold">¡GANADOR!</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 w-80">
              <p className="text-green-900 font-medium">Ticket: <strong>#{winner.ticketNumber}</strong></p>
              <p className="text-green-900 font-medium">Comprador: <strong>{winner.buyerName}</strong></p>
              <p className="text-green-900 font-medium">WhatsApp: <strong>{winner.buyerPhone}</strong></p>
              <p className="text-green-900 font-medium mt-2">Rifa: <strong>{raffleName}</strong></p>
              <p className="text-green-900 font-medium">Premio: <strong>{formatCurrency(ticketPrice * totalParticipants)}</strong></p>
            </div>
            <p className="text-sm text-gray-500">
              Seed de verificación: <code className="font-mono">{seed}</code>
            </p>
            <p className="text-xs text-gray-400">
              Cualquiera puede verificar este sorteo con el seed y la lista de participantes.
            </p>
          </div>
        )}

        {/* Participants list */}
        <details className="w-full max-w-md">
          <summary className="cursor-pointer font-medium text-gray-700 mb-2">
            Ver {totalParticipants} participante(s) en el sorteo
          </summary>
          <div className="max-h-60 overflow-y-auto space-y-1">
            {participants.map(p => (
              <div
                key={p.ticketNumber}
                className={cn(
                  'flex items-center justify-between px-3 py-2 rounded text-sm',
                  winner?.ticketNumber === p.ticketNumber
                    ? 'bg-green-50 text-green-900 font-bold'
                    : 'bg-gray-50 text-gray-700'
                )}
              >
                <span>#{p.ticketNumber}</span>
                <span>{p.buyerName} ({p.buyerPhone})</span>
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  )
}