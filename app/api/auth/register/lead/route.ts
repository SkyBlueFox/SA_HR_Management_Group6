import { NextResponse } from 'next/server';
import { registerLeadController } from '../../../../controllers/user.controller';

export async function POST(req: Request) {
  return registerLeadController(req);
}

