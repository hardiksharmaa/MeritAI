import { auth } from '@/auth';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const getRole = (input?: string) => {
  if (input === 'admin' || input === 'tech') {
    return input;
  }
  return 'recruiter';
};

export async function POST() {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  const apiUrl = process.env.INTERNAL_API_URL ?? 'http://localhost:4000';
  const internalApiKey = process.env.INTERNAL_API_KEY;

  if (!internalApiKey) {
    return NextResponse.json({ message: 'Missing INTERNAL_API_KEY' }, { status: 500 });
  }

  const response = await fetch(`${apiUrl}/api/v1/auth/token`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-internal-api-key': internalApiKey,
    },
    body: JSON.stringify({
      userId: session.user.email,
      email: session.user.email,
      name: session.user.name,
      role: getRole(session.user.role),
    }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    return NextResponse.json(
      { message: 'Token exchange failed', details: body },
      { status: response.status },
    );
  }

  const body = (await response.json()) as { token: string };

  const cookieStore = await cookies();
  cookieStore.set('meritai_token', body.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete('meritai_token');
  return NextResponse.json({ ok: true });
}
