import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Shield, Users, Smartphone, ArrowRight, CheckCircle } from 'lucide-react'

const features = [
  {
    icon: Trophy,
    title: 'Crea tus rifas',
    description: 'Premio, fotos, cantidad de tickets, precio y fecha. Todo en minutos.',
  },
  {
    icon: Smartphone,
    title: 'Vende por WhatsApp',
    description: 'Tu página genera un enlace directo a WhatsApp con los tickets elegidos.',
  },
  {
    icon: Shield,
    title: 'Tú verificas los pagos',
    description: 'Recibes el comprobante en WhatsApp, ves el depósito en tu banco y apruebas.',
  },
  {
    icon: Users,
    title: 'Sorteo en vivo',
    description: 'Ruleta animada con todos los tickets pagados. Seed verificable para transparencia.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-white">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ed821e" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" />
              </span>
              100% Gratis • Sin comisiones • Subdominio incluido
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight mb-6">
              Tu plataforma de rifas
              <br />
              <span className="text-orange-600">completamente gratis</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Crea rifas, vende tickets por WhatsApp, verifica pagos manualmente y haz sorteos en vivo con ruleta verificable.
              Sin comisiones por ticket, sin planes pagos, tu subdominio <code className="bg-orange-100 px-1 rounded">tunegocio.misrifasrd.vercel.app</code> gratis.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/admin/login">
                <Button size="lg" className="w-full sm:w-auto gap-2" style={{ backgroundColor: '#ed821e', borderColor: '#ed821e' }}>
                  Empezar gratis
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/rifas" className="text-orange-600 hover:text-orange-700 font-medium">
                Ver rifas activas →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Todo lo que necesitas</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Desde crear la rifa hasta entregar el premio, en una sola plataforma.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <Card key={i} className="h-full hover:shadow-lg transition-shadow">
                <CardHeader className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 text-orange-600 mx-auto mb-4">
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-center">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Cómo funciona en 3 pasos</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Crea tu rifa',
                description: 'Entra al panel, define premio, tickets, precio y fecha. Se genera tu página con subdominio gratis.',
              },
              {
                step: '02',
                title: 'Comparte y vende',
                description: 'Compartes el link por WhatsApp. El comprador elige tickets y le sale el chat de WhatsApp pre-llenado con tus datos de banco.',
              },
              {
                step: '03',
                title: 'Verificas y sorteas',
                description: 'Ves el comprobante en WhatsApp, confirmas en tu banco, apruebas en el panel. Haces el sorteo en vivo con ruleta verificable.',
              },
            ].map((step, i) => (
              <div key={i} className="relative">
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-2xl font-bold">
                  {step.step}
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full pl-4 pt-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">¿Listo para tu primera rifa?</h2>
          <p className="text-lg text-gray-600 mb-8">Crea tu cuenta gratis en 1 minuto. Sin tarjeta de crédito, sin compromisos.</p>
          <Link href="/admin/login">
            <Button size="lg" className="w-full sm:w-auto gap-2" style={{ backgroundColor: '#ed821e', borderColor: '#ed821e' }}>
              Crear mi cuenta gratis
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto text-center text-gray-500 text-sm">
          <p>misrifasrd - Hecho en República Dominicana para organizadores de toda Latinoamérica</p>
          <p className="mt-2">Tu WhatsApp: <a href="https://wa.me/18293837441" className="text-orange-600 hover:underline">+1 829 383 7441</a> | Banco: BHD cuenta 8373847747</p>
        </div>
      </footer>
    </div>
  )
}