import type Konva from 'konva';

export type NodeProps = {
	id: string;
	onClick: (event: Konva.KonvaPointerEvent) => void
	onPointerDown?: (event: Konva.KonvaPointerEvent) => void;
	onPointerUp?: (event: Konva.KonvaPointerEvent) => void;
	onPointerDblClick?: (event: Konva.KonvaPointerEvent) => void;
};
