import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

async function getSessionUser() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('session')?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as { id: number; login: string; role: string };
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const entry = await prisma.entry.findUnique({
    where: { id: Number(id) },
    include: { location: true },
  });

  if (!entry) {
    return NextResponse.json({ error: 'Запись не найдена' }, { status: 404 });
  }

  return NextResponse.json(entry);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 });
    }

    const { id } = await params;
    const entry = await prisma.entry.findUnique({ where: { id: Number(id) } });
    if (!entry) {
      return NextResponse.json({ error: 'Запись не найдена' }, { status: 404 });
    }
    if (entry.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
    }

    const body = await request.json();
    const { temperature, description, note } = body;

    if (!note?.trim()) {
      return NextResponse.json({ error: 'Текст заметки не может быть пустым' }, { status: 400 });
    }

    const updated = await prisma.entry.update({
      where: { id: Number(id) },
      data: {
        temperature: Number(temperature),
        description: description.trim(),
        note: note.trim(),
      },
      include: { location: true },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Ошибка при обновлении записи' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 });
    }

    const { id } = await params;
    const entry = await prisma.entry.findUnique({ where: { id: Number(id) } });
    if (!entry) {
      return NextResponse.json({ error: 'Запись не найдена' }, { status: 404 });
    }
    if (entry.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
    }

    await prisma.entry.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Ошибка при удалении записи' }, { status: 500 });
  }
}
