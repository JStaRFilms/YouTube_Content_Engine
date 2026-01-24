import { NextResponse } from 'next/server'

export function errorResponse(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function unauthorizedResponse() {
  return errorResponse('Unauthorized', 401)
}

export function notFoundResponse(resource: string) {
  return errorResponse(`${resource} not found`, 404)
}