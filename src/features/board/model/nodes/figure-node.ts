import z from 'zod';
import { RichTextValueSchema } from '@/shared/ui/editable';
import { BaseNodeSchema } from './base-node';
import { NodeOptionalColorSchema } from './node-color';
import { NodeCornerRadiusSchema } from './node-corner-radius';
import { NodeDimensionsSchema } from './node-dimensions';
import { NodeFontSchema } from './node-font';
import { NodeOpacitySchema } from './node-opacity';
import { NodePaddingSchema } from './node-padding';
import { NodePositionSchema } from './node-position';
import { NodeRotationSchema } from './node-rotation';
import { NodeStrokeSchema } from './node-stroke';
import { NODE_TYPE } from './node-type';

export const FIGURE_TYPE_VALUES = [
	'rect',
	'ellipse',
	'star',
	'triangle',
	'rightTriangle',
	'diamond1',
	'pentagon',
	'hexagon',
	'speechBubble',
	'cross',
	'cloud',
	'heart',
	'arch',
	'rightArrow',
	'leftArrow',
	'downArrow',
	'upArrow',
	'asterisk1',
	'asterisk2',
	'bookmark',
	'butterfly',
	'cylindre',
	'diamond2',
	'door',
	'drop1',
	'drop2',
	'explosion',
	'flag',
	'flower',
	'frame',
	'home1',
	'home2',
	'hourglass',
	'keyhole',
	'kiss',
	'leaf',
	'lightning1',
	'lightning2',
	'magnet',
	'mithosis',
	'orangeRicky',
	'party',
	'pillow',
	'rainbow',
	'rhodeIsland',
	'shell',
	'shield1',
	'shield2',
	'skewedRectangle',
	'softFlower',
	'softStar',
	'stairs1',
	'stairs2',
	'teewee',
	'blob1',
	'blob2',
	'blob3',
	'blob4',
	'blob5',
	'blob6',
	'blob7',
	'blob8',
	'blob9',
	'blob10',
	'blob11',
	'blob12',
	'blob13',
	'blob14',
	'blob15',
	'blob16',
	'blob17',
	'blob18',
	'blob19',
	'blob20',
	'blob21',
	'blob22',
	'blob23',
	'blob24',
	'blob25',
	'blob26',
	'blob27',
	'blob28',
	'blob29',
	'blob30',
	'blob31',
	'blob32',
] as const;

export const FigureNodeStylesSchema = z.object({
	...NodeStrokeSchema.shape,
	...NodeFontSchema.shape,
	...NodePaddingSchema.shape,
	fillColor: NodeOptionalColorSchema,
	opacity: NodeOpacitySchema,
	cornerRadius: NodeCornerRadiusSchema,
});

export const FigureNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Figure),
	subType: z.union(FIGURE_TYPE_VALUES.map(value => z.literal(value))),
	rotation: NodeRotationSchema,
	text: RichTextValueSchema,
	styles: FigureNodeStylesSchema,
});

export type FigureType = (typeof FIGURE_TYPE_VALUES)[number];
export type FigureNodeStyles = z.infer<typeof FigureNodeStylesSchema>;
export type FigureNode = z.infer<typeof FigureNodeSchema>;
