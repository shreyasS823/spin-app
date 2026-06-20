import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const phone = body?.user?.phone
    const otp = body?.sms?.otp

    if (!phone || !otp) {
      return NextResponse.json(
        { error: { http_code: 400, message: 'Missing phone or otp' } },
        { status: 400 }
      )
    }

    const apiKey = process.env.TWOFACTOR_API_KEY
    const url = `https://2factor.in/API/V1/${apiKey}/SMS/${phone}/${otp}/OTP1`

    const response = await fetch(url)
    const data = await response.json()

    if (data.Status !== 'Success') {
      return NextResponse.json(
        { error: { http_code: 500, message: 'Failed to send SMS via 2Factor' } },
        { status: 500 }
      )
    }

    return NextResponse.json({})
  } catch (err) {
    return NextResponse.json(
      { error: { http_code: 500, message: 'Internal error sending SMS' } },
      { status: 500 }
    )
  }
}