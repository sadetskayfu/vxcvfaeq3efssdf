export type { Point } from './core/types';
export { getPointerPressure } from './core/pressure';
export {
	STROKE_SIZES,
	closeFreehandStroke,
	getFreehandCenterline,
	getFreehandOutline,
	getMaxStrokeRadius,
	getStrokeRadius,
	getStrokeSize,
	type FreehandStroke,
	type StrokePressure,
	type StrokeSize,
} from './core/stroke';
export { flattenOutline } from './core/flatten';
export { getOutlineSvgPath, traceOutline } from './core/outline';
export {
	distancePointToSegment,
	distanceSegmentToSegment,
	getRotatedRectCorners,
	isPointInPolygon,
	isSegmentNearPolyline,
	segmentsIntersect,
} from './core/hit';
