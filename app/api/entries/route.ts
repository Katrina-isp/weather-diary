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
  const user = await getSessionUser();
  if (!user) return NextResponse.json([]);

  const entries = await prisma.entry.findMany({
    where: { userId: user.id },
    include: { location: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(entries);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Войдите в аккаунт, чтобы сохранять даты' }, { status: 401 });
  }

  try {
    const { city, country, temperature, description, note } = await request.json();

    const location = await prisma.location.upsert({
      where: { city: city.trim() },
      update: {},
      create: { city: city.trim(), country: country || 'RU' },
    });

    const newEntry = await prisma.entry.create({
      data: {
        locationId: location.id,
        userId: user.id,
        temperature: Number(temperature),
        description: description.trim(),
        note: note.trim(),
      },
      include: { location: true },
    });

    return NextResponse.json(newEntry, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Ошибка при сохранении' }, { status: 500 });
  }
}
