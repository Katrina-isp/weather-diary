import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.entry.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();
  await prisma.featuredCity.deleteMany();

  const admin = await prisma.user.create({
    data: { login: 'admin', password: '123', role: 'admin' },
  });

  const user = await prisma.user.create({
    data: { login: 'Katrina', password: '123', role: 'user' },
  });

  const cities = [
    'Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург',
    'Казань', 'Нижний Новгород', 'Красноярск', 'Сочи',
  ];
  for (const name of cities) {
    await prisma.featuredCity.create({ data: { name } });
  }

  const nsk = await prisma.location.create({ data: { city: 'Новосибирск', country: 'RU' } });
  const msk = await prisma.location.create({ data: { city: 'Москва', country: 'RU' } });
  const sochi = await prisma.location.create({ data: { city: 'Сочи', country: 'RU' } });

  await prisma.entry.createMany({
    data: [
      { locationId: nsk.id, userId: user.id, temperature: -12, description: 'Снег', note: 'Свежий снег утром' },
      { locationId: nsk.id, userId: user.id, temperature: -18, description: 'Ясно', note: 'Морозный солнечный день' },
      { locationId: nsk.id, userId: admin.id, temperature: -8, description: 'Облачно', note: 'Комфортная погода' },
      { locationId: nsk.id, userId: admin.id, temperature: -15, description: 'Снегопад', note: 'Вечерний ветер' },
      { locationId: msk.id, userId: user.id, temperature: -2, description: 'Пасмурно', note: 'Около нуля' },
      { locationId: msk.id, userId: user.id, temperature: -5, description: 'Снег', note: 'Тихий снегопад' },
      { locationId: msk.id, userId: admin.id, temperature: 1, description: 'Морось', note: 'Высокая влажность' },
      { locationId: sochi.id, userId: user.id, temperature: 14, description: 'Ясно', note: 'Солнечно у моря' },
      { locationId: sochi.id, userId: admin.id, temperature: 11, description: 'Дождь', note: 'Кратковременный дождь' },
      { locationId: sochi.id, userId: user.id, temperature: 16, description: 'Малооблачно', note: 'Тепло и тихо' },
    ],
  });

  console.log('База заполнена: админ (admin/123), пользователь (Katrina/123), города и 10 записей!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
