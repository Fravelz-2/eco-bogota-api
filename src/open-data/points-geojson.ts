export type PointGeoJsonSource = {
  id: string;
  name: string;
  slug: string;
  address: string;
  latitude: number;
  longitude: number;
  hours: string;
  materials: string[];
  category: string;
};

export type PointsGeoJson = {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    geometry: {
      type: 'Point';
      coordinates: [number, number];
    };
    properties: {
      id: string;
      name: string;
      slug: string;
      address: string;
      hours: string;
      materials: string[];
      category: string;
    };
  }>;
};

/** Build RFC 7946 FeatureCollection for ally GIS tools (QGIS, uMap, etc.). */
export function pointsToGeoJson(points: PointGeoJsonSource[]): PointsGeoJson {
  return {
    type: 'FeatureCollection',
    features: points.map((p) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [p.longitude, p.latitude],
      },
      properties: {
        id: p.id,
        name: p.name,
        slug: p.slug,
        address: p.address,
        hours: p.hours,
        materials: p.materials,
        category: p.category,
      },
    })),
  };
}
