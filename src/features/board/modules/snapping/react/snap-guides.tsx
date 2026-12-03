import * as React from 'react';
import { Group, Line, Rect, Text } from 'react-konva';
import { GUIDE_COLOR } from '../core/constants';
import { placeLabels } from '../core/labels';
import type { GuideStore } from './guide-store';

type Props = {
	store: GuideStore;
	/** Масштаб и позиция Stage. */
	scale: number;
	x: number;
	y: number;
	color?: string;
};

const FONT_SIZE = 10;
const PAD_X = 4;
const PAD_Y = 2;
const FONT_FAMILY = 'Inter, sans-serif';

let context: CanvasRenderingContext2D | null = null;
function textWidth(text: string) {
	context ??= document.createElement('canvas').getContext('2d');
	if (!context) return text.length * 6;
	context.font = `600 ${FONT_SIZE}px ${FONT_FAMILY}`;
	return context.measureText(text).width;
}

/** Размещать в Layer, который трансформируется вместе со Stage, поверх узлов. */
export const SnapGuides = React.memo(function SnapGuides({ store, scale, x, y, color = GUIDE_COLOR }: Props) {
	const guides = React.useSyncExternalStore(store.subscribe, store.get, store.get);
	const px = 1 / scale; // один экранный пиксель в координатах страницы
	const toScreen = (gx: number, gy: number) => ({ x: gx * scale + x, y: gy * scale + y });

	const labelled = guides.filter(g => g.label !== undefined);
	const boxes = placeLabels(
		labelled.map(g => ({
			a: toScreen(g.x0, g.y0),
			b: toScreen(g.x1, g.y1),
			width: textWidth(g.label!) + PAD_X * 2,
			height: FONT_SIZE + PAD_Y * 2,
		}))
	);

	return (
		<Group listening={false}>
			{guides.map((g, i) =>
				g.x0 === g.x1 && g.y0 === g.y1 ? (
					// крестик на точке, на которую «села» вершина
					<Group key={i} x={g.x0} y={g.y0}>
						<Line points={[-4 * px, -4 * px, 4 * px, 4 * px]} stroke={color} strokeWidth={1.5 * px} />
						<Line points={[-4 * px, 4 * px, 4 * px, -4 * px]} stroke={color} strokeWidth={1.5 * px} />
					</Group>
				) : (
					<Line
						key={i}
						points={[g.x0, g.y0, g.x1, g.y1]}
						stroke={color}
						strokeWidth={px}
						dash={g.dashed ? [3 * px, 2 * px] : undefined}
					/>
				)
			)}
			{boxes.map((box, i) => (
				<Group key={`label-${i}`} x={(box.x0 - x) / scale} y={(box.y0 - y) / scale} scaleX={px} scaleY={px}>
					<Rect width={box.x1 - box.x0} height={box.y1 - box.y0} fill={color} cornerRadius={3} />
					<Text
						x={PAD_X}
						y={PAD_Y}
						text={labelled[i].label}
						fontSize={FONT_SIZE}
						fontStyle="600"
						fontFamily={FONT_FAMILY}
						fill="white"
					/>
				</Group>
			))}
		</Group>
	);
});
