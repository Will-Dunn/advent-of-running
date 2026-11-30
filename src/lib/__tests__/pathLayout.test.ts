import {
  baublePoints,
  dotsAlong,
  PATH_HEIGHT,
  scrollTarget,
  segmentsOf,
  stonePoint,
  trailPoints,
} from '../pathLayout';

describe('stonePoint', () => {
  it('starts day 1 bottom-left and climbs to day 24 at the top', () => {
    const d1 = stonePoint(1, 390);
    const d24 = stonePoint(24, 390);
    expect(d1.x).toBe(62);
    expect(d1.y).toBeGreaterThan(d24.y);
    expect(d24.y).toBeLessThan(120);
    expect(d1.y).toBeLessThan(PATH_HEIGHT);
  });

  it('snakes: row 2 runs right to left', () => {
    expect(stonePoint(4, 390).x).toBe(317);
    expect(stonePoint(5, 390).x).toBe(317);
    expect(stonePoint(8, 390).x).toBe(62);
  });

  it('scales across to the screen width', () => {
    expect(stonePoint(4, 780).x).toBe(634);
  });
});

describe('trail', () => {
  it('runs through every stone and ends at the tree', () => {
    const pts = trailPoints(390);
    expect(pts).toHaveLength(25);
    expect(pts[24]).toEqual({ x: 195, y: 0 });
  });

  it('builds a segment between each pair of points', () => {
    const [seg] = segmentsOf([{ x: 0, y: 0 }, { x: 100, y: 0 }], 40);
    expect(seg).toEqual({ left: 0, top: -20, length: 100, angle: 0 });
  });

  it('spaces footprints evenly, including round corners', () => {
    const dots = dotsAlong([{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 20 }], 10);
    expect(dots).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 20, y: 0 },
      { x: 20, y: 10 },
      { x: 20, y: 20 },
    ]);
  });
});

describe('baubles', () => {
  it('has one bauble per day, centred on the tree', () => {
    const pts = baublePoints(195);
    expect(pts).toHaveLength(24);
    expect(pts[0].x).toBe(195);
  });
});

describe('scrollTarget', () => {
  it('shows the start before December', () => {
    expect(scrollTarget(0, 390, 500, 800)).toBe('end');
  });

  it('shows the tree after Dec 24', () => {
    expect(scrollTarget(25, 390, 500, 800)).toBe(0);
  });

  it('puts today a little above the middle of the screen', () => {
    const y = 500 + stonePoint(9, 390).y - 360;
    expect(scrollTarget(9, 390, 500, 800)).toBe(Math.round(y));
  });

  it('never scrolls above the top', () => {
    expect(scrollTarget(24, 390, 0, 2000)).toBe(0);
  });
});
