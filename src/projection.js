// The board is drawn as a flat picture of a tilted scene. A point is
// [x, y, z]: x runs right from the middle of the board, y runs back from its
// front edge, z is the height, and one unit is one square. The board turns under
// a viewer who stays put, so points are turned before they are projected.
const TILT = (46 * Math.PI) / 180;
export const DISTANCE = 11; // smaller makes the far rows shrink more
const ZOOM = 832;
const CENTER_X = 250;
const CENTER_Y = 292;
export const SIN = Math.sin(TILT);
export const COS = Math.cos(TILT);

export const scaleAt = (y, z) => ZOOM / (DISTANCE + (y - 2.5) * COS - z * SIN);

export function project([x, y, z]) {
  const scale = scaleAt(y, z);
  return [CENTER_X + x * scale, CENTER_Y - ((y - 2.5) * SIN + z * COS) * scale];
}
