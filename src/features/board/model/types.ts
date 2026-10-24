import z from 'zod';
import type { FigureType, FrameRatio } from '../modules/nodes';

export type PopoverType = 'figures' | 'drawing' | 'frames';
export type ContextMenuType = 'board' | 'nodes';

export type Mode =
	| 'idle'
	| 'selection'
	| 'figure-creation'
	| 'line-creation'
	| 'text-creation'
	| 'frame-creation'
	| 'drawing';

export type DrawingSubMode = 'pen' | 'eraser' | 'precision-eraser';
export type FigureCreationSubMode = FigureType;
export type FrameCreationSubMode = FrameRatio;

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
