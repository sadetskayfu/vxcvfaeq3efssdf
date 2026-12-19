import z from 'zod';

export const BoardGridVariants = ['hidden', 'lines', 'dots'] as const;

export const BoardSettingsSchema = z.object({
	gridVariant: z.literal(BoardGridVariants),
	snapToPixel: z.boolean(),
	snapToGrid: z.boolean(),
	snapToObject: z.boolean(),
	showMap: z.boolean(),
});

export type BoardSettings = z.infer<typeof BoardSettingsSchema>;

export type BoardMode =
	| 'idle'
	| 'selection'
	| 'figure-creation'
	| 'line-creation'
	| 'text-creation'
	| 'frame-creation'
	| 'drawing';

export type BoardToolbarPopoverType = 'figures' | 'frames' | 'drawing';
export type BoardContextMenuContentType = 'board' | 'nodes';
