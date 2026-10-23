import { parseBbox } from './bbox';

describe('parseBbox', () => {
  it('parses south,west,north,east', () => {
    expect(parseBbox('4.5,-74.2,4.7,-74.0')).toEqual({
      south: 4.5,
      west: -74.2,
      north: 4.7,
      east: -74.0,
    });
  });

  it('rejects inverted or incomplete bbox', () => {
    expect(parseBbox('4.7,-74.0,4.5,-74.2')).toBeNull();
    expect(parseBbox('1,2,3')).toBeNull();
    expect(parseBbox(undefined)).toBeNull();
  });
});
