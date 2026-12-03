import z from 'zod';

export const BoardGridVariants = ['hidden', 'lines', 'dots'] as const;

export const BoardSettingsSchema = z.object({
	gridVariant: z.literal(BoardGridVariants),
	snapToGrid: z.boolean(),
	snapToObject: z.boolean(),
	showGuidelines: z.boolean(),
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

export type BoardToolbarPopoverType = 'figures' | 'frames'