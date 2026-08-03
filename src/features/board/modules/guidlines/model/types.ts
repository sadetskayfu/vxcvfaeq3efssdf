export type Orientation = 'vertical' | 'horizontal';

export type VerticalLineDirection = 'up' | 'down'
export type HorizontalLineDirection = 'left' | 'right'

export type SnapPointPosition =
	| 'top-left'
	| 'top-center'
	| 'top-right'
	| 'middle-left'
	| 'middle-right'
	| 'bottom-left'
	| 'bottom-center'
	| 'bottom-right';
    
export type SnapPoint = {
	pos: SnapPointPosition | null;
	x: number;
	y: number;
};

export type DistanceLine = {
	points: number[];
	distance: number;
	orientation: Orientation;
};

export type Guideline = {
	points: number[]
}

