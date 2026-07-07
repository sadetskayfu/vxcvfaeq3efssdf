import type Konva from 'konva';

export type SelectionRect = {
	x1: number;
	x2: number;
	y1: number;
	y2: number;
};

export type Position = {
	x: number;
	y: number;
};

export type Rect = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export type StageRefType = React.RefObject<Konva.Stage | null>;
