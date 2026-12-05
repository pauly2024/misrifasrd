'use client'

import { useState } from 'react'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Check, X, Clock, User } from 'lucide-react'

interface Ticket {
  number: number
  status: 'available' | 'reserved' | 'paid' | 'cancelled'
  reserved_until?: string
  buyer_id?: string
}

interface TicketGridProps {
  tickets: Ticket[]
  totalTickets: number
  ticketPrice: number
  onSelect: (numbers: number[]) => void
  maxSelect?: number
}

export function TicketGrid({ tickets, totalTickets, ticketPrice, onSelect, maxSelect = 10 }: TicketGridProps) {
  const [selected, setSelected] = useState<number[]>([])
  const [hovered, setHovered] = useState<number | null>(null)

  const ticketStatus = (number: number) => {
    const ticket = tickets.find(t => t.number === number)
    return ticket?.status || 'available'
  }

  const isSelected = (number: number) => selected.includes(number)
  const isAvailable = (number: number) => ticketStatus(number) === 'available'

  const handleClick = (number: number) => {
    if (!isAvailable(number)) return

    setSelected(prev => {
      if (prev.includes(number)) {
        return prev.filter(n => n !== number)
      }
      if (prev.length >= maxSelect) return prev
      return [...prev, number]
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent, number: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick(number)
    }
  }

  const cols = 10
  const rows = Math.ceil(totalTickets / cols)

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded border-2 border-green-500 bg-green-50" />
          Disponible
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded border-2 border-yellow-500 bg-yellow-50" />
          Reservado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded border-2 border-blue-500 bg-blue-50" />
          Seleccionado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded border-2 border-red-500 bg-red-50" />
          Vendido
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-10 gap-1.5 max-w-4xl" role="grid" aria-label="Tickets disponibles">
        {Array.from({ length: rows }, (_, row) => (
          <React.Fragment key={row}>
            {Array.from({ length: cols }, (_, col) => {
              const number = row * cols + col + 1
              if (number > totalTickets) return null

              const status = ticketStatus(number)
              const selected_ = isSelected(number)
              const available = isAvailable(number)

              let baseClass = 'relative aspect-square rounded border-2 transition-all duration-150 flex items-center justify-center text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
              let bgClass = ''
              let borderClass = ''
              let textClass = ''

              if (selected_) {
                bgClass = 'bg-blue-50'
                borderClass = 'border-blue-500'
                textClass = 'text-blue-700'
              } else if (status === 'paid') {
                bgClass = 'bg-red-50'
                borderClass = 'border-red-500'
                textClass = 'text-red-700 line-through'
              } else if (status === 'reserved') {
                bgClass = 'bg-yellow-50'
                borderClass = 'border-yellow-500'
                textClass = 'text-yellow-700'
              } else {
                bgClass = 'bg-green-50 hover:bg-green-100'
                borderClass = 'border-green-500'
                textClass = 'text-green-700 cursor-pointer'
              }

              return (
                <button
                  key={number}
                  type="button"
                  onClick={() => handleClick(number)}
                  onKeyDown={e => handleKeyDown(e, number)}
                  onMouseEnter={() => setHovered(number)}
                  onMouseLeave={() => setHovered(null)}
                  disabled={!available && !selected_}
                  className={cn(baseClass, bgClass, borderClass, textClass, !available && !selected_ && 'opacity-60 cursor-not-allowed')}
                  tabIndex={available || selected_ ? 0 : -1}
                  aria-label={`Ticket ${number}, ${status}`}
                  aria-pressed={selected_}
                >
                  {selected_ ? (
                    <Check className="w-4 h-4 text-blue-500" />
                  ) : status === 'paid' ? (
                    <X className="w-4 h-4 text-red-500" />
                  ) : status === 'reserved' ? (
                    <Clock className="w-4 h-4 text-yellow-500" />
                  ) : (
                    <span className="font-medium">{number}</span>
                  )}
                </button>
              )
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Summary */}
      {selected.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-primary-900">Resumen de selección</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
              Limpiar
            </Button>
          </div>
          <p className="text-sm text-primary-800 mb-2">
            {selected.length} ticket(s) seleccionados: <strong>{selected.join(', ')}</strong>
          </p>
          <p className="text-sm text-primary-800">
            Total: <strong>{formatCurrency(ticketPrice * selected.length)}</strong>
          </p>
          <Button className="w-full mt-3" onClick={() => onSelect(selected)}>
            Continuar a WhatsApp ({selected.length})
          </Button>
        </div>
      )}
    </div>
  )
}