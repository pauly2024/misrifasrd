'use client'

import { useState } from 'react'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Eye, CheckCircle, XCircle, Image as ImageIcon } from 'lucide-react'

interface Payment {
  id: string
  amount_cents: number
  status: 'pending' | 'approved' | 'rejected'
  buyer_phone: string
  buyer_name?: string
  proof_url?: string
  ticket_number: number
  raffle_name: string
  created_at: string
}

interface PaymentRowProps {
  payment: Payment
  onApprove: (id: string) => Promise<void>
  onReject: (id: string, reason: string) => Promise<void>
}

export function PaymentRow({ payment, onApprove, onReject }: PaymentRowProps) {
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)

  const handleApprove = async () => {
    setLoading('approve')
    try {
      await onApprove(payment.id)
    } finally {
      setLoading(null)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) return
    setLoading('reject')
    try {
      await onReject(payment.id, rejectReason)
      setShowRejectModal(false)
      setRejectReason('')
    } finally {
      setLoading(null)
    }
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  }

  const statusIcons = {
    pending: <span className="w-2 h-2 rounded-full bg-yellow-500" />,
    approved: <CheckCircle className="h-4 w-4 text-green-600" />,
    rejected: <XCircle className="h-4 w-4 text-red-600" />,
  }

  return (
    <>
      <tr className="border-b border-gray-100 hover:bg-gray-50">
        <td className="px-4 py-3">
          <span className="font-mono text-sm text-gray-600">#{payment.ticket_number}</span>
        </td>
        <td className="px-4 py-3">
          <div className="font-medium text-gray-900">{payment.raffle_name}</div>
        </td>
        <td className="px-4 py-3 text-gray-900">{formatCurrency(payment.amount_cents)}</td>
        <td className="px-4 py-3">
          <div className="font-medium text-gray-900">{payment.buyer_name || 'Sin nombre'}</div>
          <div className="text-sm text-gray-500">{payment.buyer_phone}</div>
        </td>
        <td className="px-4 py-3">
          <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', statusColors[payment.status])}>
            {statusIcons[payment.status]}
            <span className="ml-1 capitalize">{payment.status}</span>
          </span>
        </td>
        <td className="px-4 py-3 text-sm text-gray-500">{formatDate(payment.created_at)}</td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {payment.proof_url && (
              <a
                href={payment.proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Ver comprobante"
              >
                <ImageIcon className="h-4 w-4" />
              </a>
            )}
            {payment.status === 'pending' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleApprove}
                  disabled={loading === 'approve'}
                  className="text-green-600 border-green-600 hover:bg-green-50"
                >
                  {loading === 'approve' ? '✓' : 'Aprobar'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRejectModal(true)}
                  disabled={loading === 'reject'}
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  {loading === 'reject' ? '✗' : 'Rechazar'}
                </Button>
              </>
            )}
          </div>
        </td>
      </tr>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rechazar pago</h3>
            <p className="text-sm text-gray-600 mb-4">
              Ticket <strong>#{payment.ticket_number}</strong> de <strong>{payment.raffle_name}</strong>
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Motivo del rechazo</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Ej: Comprobante ilegible, monto incorrecto, depósito no encontrado..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowRejectModal(false)} disabled={loading === 'reject'}>
                Cancelar
              </Button>
              <Button variant="destructive" onClick={handleReject} disabled={loading === 'reject' || !rejectReason.trim()}>
                {loading === 'reject' ? 'Procesando...' : 'Confirmar rechazo'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}