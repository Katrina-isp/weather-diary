import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

async function getSessionUser() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('session')?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function GET() {
  const cities = await prisma.featuredCity.findMany({ orderBy: { id: 'asc' } });
  const usersCount = await prisma.user.count();
  const entriesCount = await prisma.entry.count();
  const allEntries = await prisma.entry.findMany({
    include: { location: true, user: { select: { login: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ cities, usersCount, entriesCount, allEntries });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const { name } = await request.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: 'Введите название города' }, { status: 400 });
  }

  try {
    const city = await prisma.featuredCity.create({ data: { name: name.trim() } });
    return NextResponse.json(city, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Такой город уже есть в списке' }, { status: 409 });
  }
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  await prisma.featuredCity.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
