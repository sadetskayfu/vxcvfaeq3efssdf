import { useAtomValue } from 'jotai';
import { Shape } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { stageStore } from '../../store/stage';
import { ERASER_TRAIL_DECAY_MS } from './use-eraser';
import type { EraserTrailController } from './use-eraser';

/** Толщина следа у курсора, пикселей экрана (excalidraw: size 5). */
const TRAIL_WIDTH_PX = 5;

/** Затухающий след ластика: хвост тоньше и прозрачнее головы. */
export function EraserTrail({ trail }: { trail: EraserTrailController }) {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const { theme } = useTheme();

	const color = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';

	return (
		<Shape
			ref={trail.shapeRef}
			listening={false}
			sceneFunc={context => {
				const points = trail.getTrail();
				const now = performance.now();

				context.setAttr('strokeStyle', color);
				context.setAttr('lineCap', 'round');

				for (let index = 1; index < points.length; index++) {
					const life = 1 - (now - points[index].time) / ERASER_TRAIL_DECAY_MS;

					if (life <= 0) {
						continue;
					}

					context.beginPath();
					context.moveTo(points[index - 1].x, points[index - 1].y);
					context.lineTo(points[index].x, points[index].y);
					context.setAttr('lineWidth', (TRAIL_WIDTH_PX * life) / zoom);
					context.stroke();
				}
			}}
		/>
	);
}
