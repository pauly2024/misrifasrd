export function generateWhatsAppLink(
  raffleName: string,
  ticketNumbers: number[],
  bankInfo: { bank: string; account: string } = {
    bank: process.env.BANK_NAME || 'BHD',
    account: process.env.BANK_ACCOUNT || '8373847747',
  }
): string {
  const phone = process.env.ADMIN_PHONE || '18293837441'
  const tickets = ticketNumbers.join(', #')
  const message = `Hola, quiero comprar ${ticketNumbers.length} ticket(s): #${tickets} de la rifa "${raffleName}". Depositaré a ${bankInfo.bank} cuenta ${bankInfo.account}. Adjunto comprobante.`

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function generateConfirmationWhatsAppLink(
  raffleName: string,
  ticketNumber: number,
  buyerName: string
): string {
  const phone = process.env.ADMIN_PHONE || '18293837441'
  const message = `✅ Pago confirmado para ${buyerName}. Tu ticket #${ticketNumber} de la rifa "${raffleName}" está aprobado. ¡Buena suerte!`

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function generateRejectionWhatsAppLink(
  raffleName: string,
  ticketNumber: number,
  buyerName: string,
  reason: string
): string {
  const phone = process.env.ADMIN_PHONE || '18293837441'
  const message = `❌ Pago rechazado para ${buyerName}. Ticket #${ticketNumber} de "${raffleName}". Motivo: ${reason}. El ticket queda disponible nuevamente.`

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}