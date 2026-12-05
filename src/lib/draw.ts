import { createHash } from 'crypto'

export interface DrawParticipant {
  ticketNumber: number
  buyerPhone: string
  buyerName: string
}

export interface DrawResult {
  winner: DrawParticipant
  seed: string
}

export function generateSeed(): string {
  return createHash('sha256')
    .update(`${Date.now()}-${Math.random()}-${Math.random()}`)
    .digest('hex')
    .slice(0, 16)
}

export function drawWinner(
  participants: DrawParticipant[],
  seed: string
): DrawResult {
  const ticketNumbers = participants
    .map(p => p.ticketNumber)
    .sort((a, b) => a - b)

  const data = seed + '|' + ticketNumbers.join(',')
  const hash = createHash('sha256').update(data).digest('hex')
  const randomHex = hash.slice(0, 8)
  const randomInt = parseInt(randomHex, 16)
  const winnerIndex = randomInt % ticketNumbers.length
  const winningTicketNumber = ticketNumbers[winnerIndex]

  const winner = participants.find(p => p.ticketNumber === winningTicketNumber)!

  return { winner, seed }
}

export function verifyDraw(
  participants: DrawParticipant[],
  seed: string,
  winnerTicketNumber: number
): boolean {
  const result = drawWinner(participants, seed)
  return result.winner.ticketNumber === winnerTicketNumber
}