import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Sembrando base de datos...');

  // 1. Limpiar productos e historial viejos para comenzar con datos limpios
  await prisma.priceHistory.deleteMany({});
  await prisma.product.deleteMany({});
  console.log('Base de datos limpiada de productos antiguos.');

  // 2. Crear Tiendas
  const compraGamer = await prisma.store.upsert({
    where: { id: 'compragamer-uuid-placeholder' },
    update: {},
    create: {
      id: 'compragamer-uuid-placeholder',
      name: 'Compra Gamer',
      baseUrl: 'https://compragamer.com',
    },
  });

  const fullH4rd = await prisma.store.upsert({
    where: { id: 'fullh4rd-uuid-placeholder' },
    update: {},
    create: {
      id: 'fullh4rd-uuid-placeholder',
      name: 'FullH4rd',
      baseUrl: 'https://fullh4rd.com.ar',
    },
  });

  console.log('Tiendas creadas/actualizadas:', { compraGamer, fullH4rd });
  console.log('Sembrado finalizado exitosamente.');
}

main()
  .catch((e) => {
    console.error('Error al sembrar la base de datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
