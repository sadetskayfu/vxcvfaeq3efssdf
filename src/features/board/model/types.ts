import z from 'zod';

export type ShapeMode = 'rectangle' | 'ellipse';
export type LineMode = 'line' | 'arrow';
export type DrawingMode = 'pen' | 'eraser' | 'precision-eraser';
export type PopoverType = 'shapes' | 'lines' | 'drawing';
export type ContextMenuType = 'board' | 'nodes';

export type Mode = 'idle' | 'selection' | 'text' | ShapeMode | LineMode | DrawingMode;

export const BoardSettingsSchema = z.object({
	snapToGrid: z.boolean(),
	snapToObject: z.boolean(),
	showGrid: z.boolean(),
	showGuidelines: z.boolean(),
});

export type BoardSettings = z.infer<typeof BoardSettingsSchema>;

export const DEFAULT_BOARD_SETTINGS: BoardSettings = {
	snapToGrid: true,
	snapToObject: true,
	showGrid: true,
	showGuidelines: true,
};
