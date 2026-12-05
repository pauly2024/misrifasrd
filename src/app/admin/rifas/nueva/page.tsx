'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Loader2, TicketPlus, ArrowLeft, Image as ImageIcon, X } from 'lucide-react'

export default function NuevaRifaPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [images, setImages] = useState<string[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  const [formData, setFormData] = useState({
    name: '',
    prize: '',
    description: '',
    total_tickets: '1000',
    ticket_price_cents: '50000',
    draw_date: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > 5 * 1024 * 1024) {
        alert(`La imagen ${file.name} supera los 5MB`)
        continue
      }

      const preview = URL.createObjectURL(file)
      setImagePreviews(prev => [...prev, preview])

      // Convert to base64 for storage (in production, upload to Supabase Storage)
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.readAsDataURL(file)
      })
      setImages(prev => [...prev, base64])
    }
  }

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const payload = {
      name: formData.name,
      prize: formData.prize,
      description: formData.description,
      total_tickets: parseInt(formData.total_tickets),
      ticket_price_cents: parseInt(formData.ticket_price_cents),
      draw_date: formData.draw_date,
      prize_images: images,
    }

    try {
      const res = await fetch('/api/raffles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al crear rifa')
      }

      const raffle = await res.json()
      router.push(`/admin/rifas/${raffle.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear rifa')
    } finally {
      setLoading(false)
    }
  }

  // Set minimum date to tomorrow
  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 1)
  const minDateStr = minDate.toISOString().split('T')[0]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/rifas">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nueva Rifa</h1>
          <p className="text-gray-600">Configura los detalles de tu rifa</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TicketPlus className="h-5 w-5 text-orange-600" />
              Información básica
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la rifa *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Moto 0km, iPhone 15, Televisor 65\""
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prize">Premio *</Label>
              <Input
                id="prize"
                name="prize"
                value={formData.prize}
                onChange={handleChange}
                placeholder="Descripción del premio principal"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Detalles adicionales, condiciones, etc."
              />
            </div>
          </CardContent>
        </Card>

        {/* Tickets & Price */}
        <Card>
          <CardHeader>
            <CardTitle>Tickets y precio</CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total_tickets">Total de tickets *</Label>
              <Input
                id="total_tickets"
                name="total_tickets"
                type="number"
                value={formData.total_tickets}
                onChange={handleChange}
                min="1"
                max="100000"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ticket_price_cents">Precio por ticket (en centavos DOP) *</Label>
              <Input
                id="ticket_price_cents"
                name="ticket_price_cents"
                type="number"
                value={formData.ticket_price_cents}
                onChange={handleChange}
                min="1"
                required
              />
              <p className="text-sm text-gray-500">
                Ej: 50000 = RD$500 | 10000 = RD$100
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Draw Date */}
        <Card>
          <CardHeader>
            <CardTitle>Fecha del sorteo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="draw_date">Fecha y hora *</Label>
              <Input
                id="draw_date"
                name="draw_date"
                type="datetime-local"
                value={formData.draw_date}
                onChange={handleChange}
                min={minDateStr}
                required
              />
              <p className="text-sm text-gray-500">
                Debe ser al menos mañana. El sorteo se hace en vivo desde el panel.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Images */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-orange-600" />
              Imágenes del premio (opcional)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="images">Subir imágenes</Label>
              <Input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="w-full"
              />
              <p className="text-sm text-gray-500">
                Máximo 5MB por imagen. Se mostrarán en la página pública.
              </p>
            </div>

            {imagePreviews.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Premio ${index + 1}`}
                      className="w-24 h-24 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Link href="/admin/rifas">
            <Button type="button" variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Creando...
              </>
            ) : (
              <>
                <TicketPlus className="h-4 w-4 mr-2" />
                Crear rifa
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}