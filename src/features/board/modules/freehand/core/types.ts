export type Point = { x: number; y: number };

/** Точка штриха с давлением 0..1 (0.5 — «обычное» давление, линия ровно заданной толщины). */
export type StrokePoint = Point & { pressure: number };
