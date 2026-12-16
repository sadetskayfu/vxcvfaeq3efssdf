export type Point = {
	x: number;
	y: number;
};

export type ExpandedPoint = Point & { vertex: boolean };

export type CubicSegment = {
	start: Point;
	firstControl: Point;
	secondControl: Point;
	end: Point;
};
