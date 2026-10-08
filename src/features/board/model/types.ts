import z from 'zod';
import type { FrameRatio } from '../modules/nodes';

export type ShapeMode = 'rectangle' | 'ellipse';
export type LineMode = 'line' | 'arrow';
export type DrawingMode = 'pen' | 'eraser' | 'precision-eraser';
export type FrameCreationMode = FrameRatio
export type PopoverType = 'shapes' | 'lines' | 'drawing' | 'frames';
export type ContextMenuType = 'board' | 'nodes';

export type Mode = 'idle' | 'selection' | 'text' | ShapeMode | LineMode | DrawingMode | FrameCreationMode;

export const BoardSettingsSchema = z.object({
	snapToGrid: z.boolean(),
	snapToObject: z.boolean(),
	showGrid: z.boolean(),
	showGuidelines: z.boolean(),
	showMap: z.boolean(),
});

export type BoardSettings = z.infer<typeof BoardSettingsSchema>;

export const DEFAULT_BOARD_SETTINGS: BoardSettings = {
	snapToGrid: true,
	snapToObject: true,
	showGrid: true,
	showGuidelines: true,
	showMap: true,
};
