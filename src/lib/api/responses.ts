// Helpers for our internal mock REST API (src/app/api/*). Adds a small artificial
// latency so the client's loading/skeleton states are exercised, mirroring a real
// network. Error envelope matches what the repository layer expects.

import { NextResponse } from "next/server";

export interface ApiError {
  error: true;
  code: string;
  message: string;
}

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}

export function fail(code: string, message: string, status = 400): NextResponse {
  return NextResponse.json({ error: true, code, message } satisfies ApiError, { status });
}
