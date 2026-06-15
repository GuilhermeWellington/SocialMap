import prisma from '../config/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'bar' },
      update: {},
      create: { name: 'Bar', slug: 'bar', icon: '🍺', order: 1 },
    }),
    prisma.category.upsert({
      where: { slug: 'restaurante' },
      update: {},
      create: { name: 'Restaurante', slug: 'restaurante', icon: '🍽️', order: 2 },
    }),
    prisma.category.upsert({
      where: { slug: 'cafeteria' },
      update: {},
      create: { name: 'Cafeteria', slug: 'cafeteria', icon: '☕', order: 3 },
    }),
    prisma.category.upsert({
      where: { slug: 'balada' },
      update: {},
      create: { name: 'Balada', slug: 'balada', icon: '🎵', order: 4 },
    }),
    prisma.category.upsert({
      where: { slug: 'evento' },
      update: {},
      create: { name: 'Evento', slug: 'evento', icon: '🎪', order: 5 },
    }),
    prisma.category.upsert({
      where: { slug: 'pet-friendly' },
      update: {},
      create: { name: 'Pet-friendly', slug: 'pet-friendly', icon: '🐾', order: 6 },
    }),
  ]);

  const adminPassword = await bcrypt.hash('admin123', 12);
  const userPassword = await bcrypt.hash('user123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@bgt.com' },
    update: { password: adminPassword },
    create: {
      name: 'Admin BGT',
      email: 'admin@bgt.com',
      password: adminPassword,
      role: 'ADMIN',
      onboardingSeen: true,
      settings: { create: {} },
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@bgt.com' },
    update: { password: userPassword },
    create: {
      name: 'Usuário Teste',
      email: 'user@bgt.com',
      password: userPassword,
      role: 'USER',
      onboardingSeen: true,
      settings: { create: {} },
    },
  });

  const pizzaCat = await prisma.category.upsert({
    where: { slug: 'pizza' },
    update: {},
    create: { name: 'Pizza', slug: 'pizza', icon: '🍕', order: 7 },
  });
  const sushiCat = await prisma.category.upsert({
    where: { slug: 'sushi' },
    update: {},
    create: { name: 'Sushi', slug: 'sushi', icon: '🍣', order: 8 },
  });
  const sorveteCat = await prisma.category.upsert({
    where: { slug: 'sorvete' },
    update: {},
    create: { name: 'Sorvete & Açaí', slug: 'sorvete', icon: '🍦', order: 9 },
  });
  const parqueCat = await prisma.category.upsert({
    where: { slug: 'parque' },
    update: {},
    create: { name: 'Parque', slug: 'parque', icon: '🌳', order: 10 },
  });
  const shoppingCat = await prisma.category.upsert({
    where: { slug: 'shopping' },
    update: {},
    create: { name: 'Shopping', slug: 'shopping', icon: '🛍️', order: 11 },
  });

  await Promise.all([
    prisma.plan.upsert({
      where: { slug: 'free' },
      update: {},
      create: {
        name: 'Gratuito', slug: 'free',
        description: 'Perfil básico com funcionalidades limitadas',
        price: 0, order: 1,
        features: { photos: 5, events: 2, analytics: false, promotions: false, featured: false },
      },
    }),
    prisma.plan.upsert({
      where: { slug: 'basico' },
      update: {},
      create: {
        name: 'Básico', slug: 'basico',
        description: 'Mais alcance e analytics básico',
        price: 49.90, order: 2,
        features: { photos: 15, events: 10, analytics: 'basic', promotions: false, featured: false },
      },
    }),
    prisma.plan.upsert({
      where: { slug: 'pro' },
      update: {},
      create: {
        name: 'Pro', slug: 'pro',
        description: 'Analytics avançado e destaque na plataforma',
        price: 99.90, order: 3, highlighted: true,
        features: { photos: -1, events: -1, analytics: 'advanced', promotions: true, featured: true },
      },
    }),
    prisma.plan.upsert({
      where: { slug: 'premium' },
      update: {},
      create: {
        name: 'Premium', slug: 'premium',
        description: 'Máximo alcance e recursos exclusivos',
        price: 199.90, order: 4,
        features: { photos: -1, events: -1, analytics: 'premium', promotions: true, featured: true, campaigns: true, exclusive: true },
      },
    }),
  ]);

  const [barCat] = await prisma.category.findMany({ where: { slug: 'bar' }, take: 1 });
  const [restCat] = await prisma.category.findMany({ where: { slug: 'restaurante' }, take: 1 });
  const [cafeCat] = await prisma.category.findMany({ where: { slug: 'cafeteria' }, take: 1 });

  await prisma.establishment.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Bar do Zé',
      description: 'O melhor bar da cidade com petiscos incríveis e música ao vivo',
      latitude: -23.5505, longitude: -46.6333,
      address: 'Rua Augusta, 1500', phone: '(11) 99999-0001',
      categoryId: barCat.id, status: 'APPROVED', rating: 4.5, reviewCount: 128,
      openTime: '17:00', closeTime: '02:00',
      photos: { create: [{ url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b', order: 0 }] },
    },
  });

  await prisma.establishment.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'Restaurante Sabor',
      description: 'Gastronomia contemporânea com ingredientes frescos',
      latitude: -23.5610, longitude: -46.6560,
      address: 'Av. Paulista, 1000', phone: '(11) 99999-0002',
      categoryId: restCat.id, status: 'APPROVED', rating: 4.8, reviewCount: 256,
      openTime: '12:00', closeTime: '23:00',
      photos: { create: [{ url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4', order: 0 }] },
    },
  });

  await prisma.establishment.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      name: 'Café Cosmos',
      description: 'Café especial e ambiente aconchegante para trabalhar',
      latitude: -23.5455, longitude: -46.6400,
      address: 'Rua Oscar Freire, 500', phone: '(11) 99999-0003',
      categoryId: cafeCat.id, status: 'APPROVED', rating: 4.3, reviewCount: 89,
      openTime: '08:00', closeTime: '22:00',
      photos: { create: [{ url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24', order: 0 }] },
    },
  });

  const [baladaCat] = await prisma.category.findMany({ where: { slug: 'balada' }, take: 1 });

  const recifeEsts = [
    { id: '00000000-0000-0000-0000-000000000004', name: 'Pizzaria do Chef', description: 'Pizza napolitana autêntica forno a lenha', latitude: -8.0476, longitude: -34.8770, address: 'Rua da Aurora, 500', phone: '(81) 99999-0004', cat: pizzaCat, rating: 4.7, reviewCount: 312, openTime: '18:00', closeTime: '23:59', photo: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38' },
    { id: '00000000-0000-0000-0000-000000000005', name: 'Sushi do Porto', description: 'Culinária japonesa com ingredientes frescos do dia', latitude: -8.0550, longitude: -34.8700, address: 'Rua do Bom Jesus, 200', phone: '(81) 99999-0005', cat: sushiCat, rating: 4.9, reviewCount: 198, openTime: '11:30', closeTime: '22:30', photo: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c' },
    { id: '00000000-0000-0000-0000-000000000006', name: 'Açaí da Praia', description: 'Açaí cremoso com as melhores combinações', latitude: -8.0600, longitude: -34.8850, address: 'Av. Boa Viagem, 1000', phone: '(81) 99999-0006', cat: sorveteCat, rating: 4.5, reviewCount: 567, openTime: '08:00', closeTime: '22:00', photo: 'https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5' },
    { id: '00000000-0000-0000-0000-000000000007', name: 'Bar do Marco Zero', description: 'Petiscos e drinks com vista para o Marco Zero', latitude: -8.0632, longitude: -34.8712, address: 'Praça Rio Branco, s/n', phone: '(81) 99999-0007', cat: barCat, rating: 4.6, reviewCount: 445, openTime: '16:00', closeTime: '02:00', photo: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b' },
    { id: '00000000-0000-0000-0000-000000000008', name: 'Café Recife Antigo', description: 'Café especial em casarão histórico', latitude: -8.0610, longitude: -34.8730, address: 'Rua do Observatório, 150', phone: '(81) 99999-0008', cat: cafeCat, rating: 4.4, reviewCount: 234, openTime: '07:00', closeTime: '21:00', photo: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb' },
    { id: '00000000-0000-0000-0000-000000000009', name: 'Parque da Jaqueira', description: 'Area verde com lagos, pistas de caminhada e quiosques', latitude: -8.0360, longitude: -34.8890, address: 'Rua do Futuro, s/n', phone: null, cat: parqueCat, rating: 4.3, reviewCount: 890, openTime: '05:00', closeTime: '22:00', photo: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f' },
    { id: '00000000-0000-0000-0000-000000000010', name: 'Shopping RioMar', description: 'Maior shopping de Recife com mais de 400 lojas', latitude: -8.0880, longitude: -34.8960, address: 'Av. República do Líbano, 251', phone: '(81) 99999-0010', cat: shoppingCat, rating: 4.2, reviewCount: 1200, openTime: '09:00', closeTime: '22:00', photo: 'https://images.unsplash.com/photo-1519567770579-c2b5cb2a1720' },
    { id: '00000000-0000-0000-0000-000000000011', name: 'Restaurante Mangue', description: 'Culinária regional nordestina com vista para o mangue', latitude: -8.0700, longitude: -34.8800, address: 'Av. Herculano Bandeira, 700', phone: '(81) 99999-0011', cat: restCat, rating: 4.8, reviewCount: 678, openTime: '11:00', closeTime: '23:00', photo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4' },
    { id: '00000000-0000-0000-0000-000000000012', name: 'Balada Pier', description: 'Balada com musica eletronica a beira-mar', latitude: -8.0650, longitude: -34.8900, address: 'Av. Boa Viagem, 2000', phone: '(81) 99999-0012', cat: baladaCat, rating: 4.1, reviewCount: 345, openTime: '22:00', closeTime: '05:00', photo: 'https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0' },
    { id: '00000000-0000-0000-0000-000000000013', name: 'Dogão do Bairro', description: 'Hot dogs artesanais com ingredientes premium', latitude: -8.0400, longitude: -34.8650, address: 'Rua da Harmonia, 320', phone: '(81) 99999-0013', cat: restCat, rating: 4.6, reviewCount: 234, openTime: '18:00', closeTime: '23:59', photo: 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a' },
    { id: '00000000-0000-0000-0000-000000000030', name: 'Mercado da Boa Vista', description: 'Mercado público centenário com artesanato e comidas típicas', latitude: -8.0540, longitude: -34.8800, address: 'Rua da Imperatriz, s/n', phone: '(81) 99999-0030', cat: restCat, rating: 4.3, reviewCount: 567, openTime: '07:00', closeTime: '18:00', photo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5' },
    { id: '00000000-0000-0000-0000-000000000031', name: 'Cervejaria Degustação', description: 'Cervejas artesanais premiadas e petiscos de boteco', latitude: -8.0500, longitude: -34.8770, address: 'Rua da Moeda, 80', phone: '(81) 99999-0031', cat: barCat, rating: 4.7, reviewCount: 412, openTime: '17:00', closeTime: '01:00', photo: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62' },
    { id: '00000000-0000-0000-0000-000000000032', name: 'Casa dos Frios', description: 'Tábua de frios e vinhos selecionados no Recife Antigo', latitude: -8.0620, longitude: -34.8700, address: 'Rua do Bom Jesus, 120', phone: '(81) 99999-0032', cat: restCat, rating: 4.5, reviewCount: 189, openTime: '12:00', closeTime: '23:00', photo: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0' },
    { id: '00000000-0000-0000-0000-000000000033', name: 'Bolo de Rolo da Sônia', description: 'O autêntico bolo de rolo pernambucano artesanal', latitude: -8.0680, longitude: -34.8840, address: 'Av. Conde da Boa Vista, 500', phone: '(81) 99999-0033', cat: cafeCat, rating: 4.8, reviewCount: 890, openTime: '06:00', closeTime: '19:00', photo: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc' },
  ];

  const olindaEsts = [
    { id: '00000000-0000-0000-0000-000000000020', name: 'Alto da Sé', description: 'Ponto turístico com vista panorâmica de Olinda e feira de artesanato', latitude: -8.0097, longitude: -34.8553, address: 'Alto da Sé, s/n', phone: '(81) 99999-0020', cat: parqueCat, rating: 4.7, reviewCount: 1200, openTime: '08:00', closeTime: '22:00', photo: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914' },
    { id: '00000000-0000-0000-0000-000000000021', name: 'Mosteiro de São Bento', description: 'Mosteiro histórico com arquitetura barroca e famoso olaria', latitude: -8.0110, longitude: -34.8540, address: 'Rua de São Bento, s/n', phone: '(81) 99999-0021', cat: cafeCat, rating: 4.6, reviewCount: 456, openTime: '06:00', closeTime: '18:00', photo: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791' },
    { id: '00000000-0000-0000-0000-000000000022', name: 'Casa de Alceu Valença', description: 'Museu e centro cultural do artista pernambucano', latitude: -8.0105, longitude: -34.8560, address: 'Rua de São Francisco, 100', phone: '(81) 99999-0022', cat: cafeCat, rating: 4.4, reviewCount: 345, openTime: '09:00', closeTime: '17:00', photo: 'https://images.unsplash.com/photo-1564507592233-3c5d74e7531d' },
    { id: '00000000-0000-0000-0000-000000000023', name: 'Museu de Arte Contemporânea', description: 'MAC Olinda com exposições de arte moderna', latitude: -8.0120, longitude: -34.8530, address: 'Rua Treze de Maio, s/n', phone: '(81) 99999-0023', cat: cafeCat, rating: 4.3, reviewCount: 234, openTime: '10:00', closeTime: '18:00', photo: 'https://images.unsplash.com/photo-1569591159212-b02ea8aa2889' },
    { id: '00000000-0000-0000-0000-000000000024', name: 'Bar do Arroz', description: 'Tradicional bar de Olinda com musica ao vivo e petiscos regionais', latitude: -8.0090, longitude: -34.8555, address: 'Rua do Amparo, 150', phone: '(81) 99999-0024', cat: barCat, rating: 4.5, reviewCount: 678, openTime: '17:00', closeTime: '02:00', photo: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b' },
    { id: '00000000-0000-0000-0000-000000000025', name: 'Nômade Cozinha', description: 'Restaurante contemporâneo com ingredientes locais no Sítio Histórico', latitude: -8.0108, longitude: -34.8548, address: 'Rua do Amparo, 250', phone: '(81) 99999-0025', cat: restCat, rating: 4.9, reviewCount: 345, openTime: '12:00', closeTime: '23:00', photo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4' },
    { id: '00000000-0000-0000-0000-000000000026', name: 'Empório da Calçada', description: 'Loja de produtos artesanais e comida regional', latitude: -8.0115, longitude: -34.8550, address: 'Rua da Bertioga, 100', phone: '(81) 99999-0026', cat: restCat, rating: 4.2, reviewCount: 189, openTime: '09:00', closeTime: '20:00', photo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5' },
    { id: '00000000-0000-0000-0000-000000000027', name: 'Sorveteria de Olinda', description: 'Sorvetes artesanais com sabores regionais como caju e graviola', latitude: -8.0085, longitude: -34.8560, address: 'Praça do Carmo, s/n', phone: '(81) 99999-0027', cat: sorveteCat, rating: 4.6, reviewCount: 567, openTime: '10:00', closeTime: '21:00', photo: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a' },
    { id: '00000000-0000-0000-0000-000000000028', name: 'La Pecora Pizza', description: 'Pizza italiana autêntica com forno a lenha no Sítio Histórico', latitude: -8.0100, longitude: -34.8565, address: 'Rua de São Francisco, 300', phone: '(81) 99999-0028', cat: pizzaCat, rating: 4.8, reviewCount: 432, openTime: '18:00', closeTime: '23:59', photo: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38' },
    { id: '00000000-0000-0000-0000-000000000029', name: 'Sushi no Sítio', description: 'Temaki e niguiri com vista para o mar de Olinda', latitude: -8.0093, longitude: -34.8545, address: 'Ladeira da Misericórdia, 50', phone: '(81) 99999-0029', cat: sushiCat, rating: 4.7, reviewCount: 276, openTime: '11:30', closeTime: '22:30', photo: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c' },
  ];

  for (const est of [...recifeEsts, ...olindaEsts]) {
    const cat = est.cat;
    await prisma.establishment.upsert({
      where: { id: est.id },
      update: {},
      create: {
        id: est.id,
        name: est.name,
        description: est.description,
        latitude: est.latitude,
        longitude: est.longitude,
        address: est.address,
        phone: est.phone || null,
        categoryId: cat.id,
        status: 'APPROVED',
        rating: est.rating,
        reviewCount: est.reviewCount,
        openTime: est.openTime,
        closeTime: est.closeTime,
        photos: { create: [{ url: est.photo, order: 0 }] },
      },
    });
  }

  const [admin, testUser] = await Promise.all([
    prisma.user.findUnique({ where: { email: 'admin@bgt.com' } }),
    prisma.user.findUnique({ where: { email: 'user@bgt.com' } }),
  ]);

  const plans = await prisma.plan.findMany();
  const freePlan = plans.find((p) => p.slug === 'free');
  const basicoPlan = plans.find((p) => p.slug === 'basico');
  const proPlan = plans.find((p) => p.slug === 'pro');

  if (admin && testUser && basicoPlan && proPlan && freePlan) {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 15);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, 10);

    await prisma.subscription.upsert({
      where: { userId: admin.id },
      update: {},
      create: {
        userId: admin.id,
        planId: proPlan.id,
        status: 'ACTIVE',
        startDate: threeMonthsAgo,
        autoRenew: true,
        paymentMethod: 'credit_card',
      },
    });

    await prisma.subscription.upsert({
      where: { userId: testUser.id },
      update: {},
      create: {
        userId: testUser.id,
        planId: basicoPlan.id,
        status: 'ACTIVE',
        startDate: twoMonthsAgo,
        autoRenew: true,
        paymentMethod: 'pix',
      },
    });

    const extraUsers = [
      { name: 'João Silva', email: 'joao@teste.com', plan: basicoPlan, startDate: threeMonthsAgo, method: 'credit_card' },
      { name: 'Maria Santos', email: 'maria@teste.com', plan: proPlan, startDate: twoMonthsAgo, method: 'pix' },
      { name: 'Pedro Oliveira', email: 'pedro@teste.com', plan: basicoPlan, startDate: oneMonthAgo, method: 'boleto' },
      { name: 'Ana Costa', email: 'ana@teste.com', plan: proPlan, startDate: oneMonthAgo, method: 'credit_card' },
      { name: 'Carlos Souza', email: 'carlos@teste.com', plan: freePlan, startDate: threeMonthsAgo, method: null },
      { name: 'Juliana Lima', email: 'juliana@teste.com', plan: basicoPlan, startDate: twoMonthsAgo, method: 'pix' },
    ];

    for (const u of extraUsers) {
      const user = await prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          name: u.name, email: u.email,
          password: await bcrypt.hash('123456', 12),
          role: 'ESTABLISHMENT_OWNER', onboardingSeen: true,
          settings: { create: {} },
        },
      });

      await prisma.subscription.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          planId: u.plan.id,
          status: 'ACTIVE',
          startDate: u.startDate,
          autoRenew: true,
          paymentMethod: u.method,
        },
      });
    }
  }

  console.log('✅ Seed executado com sucesso!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
