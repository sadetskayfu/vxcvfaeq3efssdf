type Rect = {
	x1: number;
	x2: number;
	y1: number;
	y2: number;
};

export function rectsIntersect(a: Rect, b: Rect) {
	return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}
