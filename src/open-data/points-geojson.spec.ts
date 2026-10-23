import { pointsToGeoJson } from './points-geojson';

describe('pointsToGeoJson', () => {
  it('emits FeatureCollection with lon,lat order', () => {
    const geo = pointsToGeoJson([
      {
        id: '1',
        name: 'ECA Demo',
        slug: 'eca-demo',
        address: 'Calle 1',
        latitude: 4.65,
        longitude: -74.06,
        hours: '8-17',
        materials: ['papel'],
        category: 'ECA',
      },
    ]);

    expect(geo.type).toBe('FeatureCollection');
    expect(geo.features).toHaveLength(1);
    expect(geo.features[0].geometry.coordinates).toEqual([-74.06, 4.65]);
    expect(geo.features[0].properties.name).toBe('ECA Demo');
  });
});
