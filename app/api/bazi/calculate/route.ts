import { NextResponse } from 'next/server'
import { calculateBazi } from '@/lib/core/bazi'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, birthDate, birthTime, placeOfBirth, isDST } = body

    // Validate required fields
    if (!name || !birthDate || !birthTime || !placeOfBirth) {
      return NextResponse.json(
        { error: 'Missing required fields. Required: name, birthDate, birthTime, placeOfBirth' },
        { status: 400 }
      )
    }

    // Calculate BaZi chart (async function)
    const result = await calculateBazi(
      name,
      birthDate,
      birthTime,
      placeOfBirth,
      isDST ?? null
    )

    return NextResponse.json({ result })
  } catch (error) {
    console.error('Error calculating BaZi:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to calculate BaZi chart' },
      { status: 500 }
    )
  }
}
