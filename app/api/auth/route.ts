import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('session')?.value;
  if (!raw) return NextResponse.json({ user: null });

  try {
    return NextResponse.json({ user: JSON.parse(raw) });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function POST(request: Request) {
  const { login, password } = await request.json();

  const user = await prisma.user.findUnique({ where: { login: login?.trim() } });

  if (user && user.password === password) {
    const cookieStore = await cookies();
    cookieStore.set('session', JSON.stringify({ id: user.id, login: user.login, role: user.role }), {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return NextResponse.json({ success: true, user: { login: user.login, role: user.role } });
  }

  return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
  return NextResponse.json({ success: true });
}
