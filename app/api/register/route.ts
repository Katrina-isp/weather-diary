import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { login, password } = await request.json();

    if (!login || login.trim().length < 3 || !password || password.length < 3) {
      return NextResponse.json(
        { error: 'Логин и пароль должны быть не короче 3 символов' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { login: login.trim() } });
    if (existing) {
      return NextResponse.json({ error: 'Такой логин уже занят' }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        login: login.trim(),
        password,
        role: 'user',
      },
    });

    const cookieStore = await cookies();
    cookieStore.set('session', JSON.stringify({ id: user.id, login: user.login, role: user.role }), {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return NextResponse.json({ success: true, user: { login: user.login, role: user.role } });
  } catch {
    return NextResponse.json({ error: 'Ошибка регистрации' }, { status: 500 });
  }
}
