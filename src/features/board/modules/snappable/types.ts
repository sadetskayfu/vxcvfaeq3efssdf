export type GroupSnapPointPosition =
	| 'top-left'
	| 'top-center'
	| 'top-right'
	| 'bottom-left'
	| 'bottom-center'
	| 'bottom-right'
	| 'middle-left'
	| 'middle-right';

export type GroupSnapPoint = {
	pos: GroupSnapPointPosition;
	x: number;
	y: number;
};

export type SnapPoints = {
	horizontal: number[];
	vertical: number[];
};
