import { PrismaClient } from '@prisma/client';

/**
 * Seed focused on Chapinero / Teusaquillo (corredor norte-centro).
 * Coords within Bogotá bbox; several rows aligned with UAESP ECA open data
 * (see docs/datos/puntos-uaesp-ecas.csv). Not a full city import.
 */
export async function seedDemoData(prisma: PrismaClient) {
  const points = [
    {
      name: 'Punto Verde Chapinero (Calle 63)',
      slug: 'punto-verde-chapinero',
      address: 'Calle 63 # 13-45, Chapinero, Bogotá',
      latitude: 4.6486,
      longitude: -74.0628,
      hours: 'Lun–Sáb 8:00–18:00',
      materials: ['Plástico', 'Papel', 'Vidrio', 'Metal'],
      category: 'general',
      source: 'seed-barrio-chapinero',
      verifiedAt: new Date('2026-07-15'),
    },
    {
      name: 'Acopio textil Teusaquillo',
      slug: 'punto-ropa-teusaquillo',
      address: 'Av. Caracas # 45-12, Teusaquillo, Bogotá',
      latitude: 4.6352,
      longitude: -74.0689,
      hours: 'Lun–Vie 10:00–16:00',
      materials: ['Ropa', 'Textiles', 'Calzado'],
      category: 'clothing',
      source: 'seed-barrio-chapinero',
      verifiedAt: new Date('2026-07-15'),
    },
    {
      name: 'Punto electrónica Quinta Camacho',
      slug: 'electronica-quinta-camacho',
      address: 'Calle 70 # 11-40, Chapinero, Bogotá',
      latitude: 4.6551,
      longitude: -74.0582,
      hours: 'Mar–Sáb 9:00–17:00',
      materials: ['Electrónicos', 'Pilas', 'Bombillos'],
      category: 'electronics',
      source: 'seed-barrio-chapinero',
      verifiedAt: new Date('2026-07-15'),
    },
    {
      name: 'ECA Mártires (UAESP)',
      slug: 'eca-martires-uaesp',
      address: 'Calle 8 # 26-80, Los Mártires, Bogotá',
      latitude: 4.606673,
      longitude: -74.093227,
      hours: 'Consultar horario con la estación',
      materials: ['Plástico', 'Papel', 'Cartón', 'Vidrio', 'Metal'],
      category: 'eca',
      source: 'UAESP datos abiertos ECAS',
      verifiedAt: new Date('2026-07-07'),
    },
    {
      name: 'ECA Puente Aranda 1 (UAESP)',
      slug: 'eca-puente-aranda-1-uaesp',
      address: 'Carrera 36 # 19-53, Puente Aranda, Bogotá',
      latitude: 4.623344,
      longitude: -74.092813,
      hours: 'Consultar horario con la estación',
      materials: ['Plástico', 'Papel', 'Cartón', 'Vidrio', 'Metal'],
      category: 'eca',
      source: 'UAESP datos abiertos ECAS',
      verifiedAt: new Date('2026-07-07'),
    },
    {
      name: 'ECA Engativá (UAESP)',
      slug: 'eca-engativa-uaesp',
      address: 'Calle 80c # 92-44, Engativá, Bogotá',
      latitude: 4.706658,
      longitude: -74.105517,
      hours: 'Consultar horario con la estación',
      materials: ['Plástico', 'Papel', 'Cartón', 'Vidrio', 'Metal'],
      category: 'eca',
      source: 'UAESP datos abiertos ECAS',
      verifiedAt: new Date('2026-07-07'),
    },
    {
      name: 'Centro de acopio Parque Nacional (borde Chapinero)',
      slug: 'acopio-parque-nacional',
      address: 'Calle 39 con Carrera 7, borde Chapinero / Santa Fe, Bogotá',
      latitude: 4.6258,
      longitude: -74.0655,
      hours: 'Lun–Vie 8:00–16:00',
      materials: ['Papel', 'Cartón', 'Plástico'],
      category: 'general',
      source: 'seed-barrio-chapinero',
      verifiedAt: new Date('2026-07-15'),
    },
    {
      name: 'Punto aceite usado Teusaquillo',
      slug: 'aceite-usado-teusaquillo',
      address: 'Calle 45 # 17-20, Teusaquillo, Bogotá',
      latitude: 4.6324,
      longitude: -74.0721,
      hours: 'Mié–Sáb 8:00–14:00',
      materials: ['Aceite de cocina usado'],
      category: 'oil',
      source: 'seed-barrio-chapinero',
      verifiedAt: new Date('2026-07-15'),
    },
  ];

  for (const point of points) {
    await prisma.recyclingPoint.upsert({
      where: { slug: point.slug },
      update: point,
      create: point,
    });
  }

  await prisma.article.upsert({
    where: { slug: 'separacion-correcta-bogota' },
    update: {},
    create: {
      title: 'Separación correcta en Bogotá',
      slug: 'separacion-correcta-bogota',
      excerpt:
        'Aprende qué residuos van en cada contenedor según la normativa de Bogotá.',
      content:
        'Contenido educativo sobre separación en la capital. Enfocado al piloto Chapinero/Teusaquillo — ampliar con artículo editorial real.',
      category: 'Separación correcta',
    },
  });
}
