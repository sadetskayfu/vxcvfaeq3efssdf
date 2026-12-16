import type Konva from 'konva';

export type NodeProps = {
	id: string;
	onPointerClick?: (event: Konva.KonvaPointerEvent) => void;
	onPointerDblClick?: (event: Konva.KonvaPointerEvent) => void;
	onDragStart?: (event: Konva.KonvaEventObject<DragEvent>) => void;
	onDragMove?: (event: Konva.KonvaEventObject<DragEvent>) => void;
	onDragEnd?: (event: Konva.KonvaEventObject<DragEvent>) => void;
	onPointerUp?: (event: Konva.KonvaEventObject<PointerEvent>) => void;
};
