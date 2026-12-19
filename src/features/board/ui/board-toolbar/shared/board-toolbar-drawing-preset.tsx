import * as React from 'react';
import { useAtomValue } from 'jotai';
import {
	getFreehandCenterline,
	getFreehandOutline,
	getOutlineSvgPath,
	type FreehandStroke,
	type Point,
	type StrokeSize,
} from '@/features/board/modules/freehand';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import type { DrawingPreset } from '@/features/board/model/drawing-presets';

/** Образец рисуется в настоящих единицах штриха, поэтому размеры пресетов видны как есть. */
const PREVIEW_WIDTH = 150;
const PREVIEW_HEIGHT = 100;
const PREVIEW_SAMPLES = 40;

/** Открытый образец: волна, нажим сильнее в середине (как у живого штриха). */
const OPEN_SAMPLE = Array.from({ length: PREVIEW_SAMPLES }, (_, index) => {
	const t = index / (PREVIEW_SAMPLES - 1);

	return {
		x: 25 + t * 100,
		y: 50 - 22 * Math.sin(t * Math.PI * 2),
		pressure: 0.15 + 0.85 * Math.sin(t * Math.PI),
	};
});

/** Замкнутый образец: неровный овал, в конце — копия первой точки (как у узла). */
const CLOSED_SAMPLE = (() => {
	const points = Array.from({ length: PREVIEW_SAMPLES }, (_, index) => {
		const angle = (index / PREVIEW_SAMPLES) * Math.PI * 2;
		const wobble = 1 + 0.08 * Math.sin(angle * 3);

		return {
			x: 75 + 48 * wobble * Math.cos(angle),
			y: 50 + 30 * wobble * Math.sin(angle),
			pressure: 0.35 + 0.65 * Math.abs(Math.sin(angle)),
		};
	});

	return [...points, points[0]];
})();

const toSvgPolygon = (points: readonly Point[]) =>
	`${points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join('')}Z`;

/** Превью рисуется тем же perfect-freehand, что и настоящий штрих (нажим — как у пера). */
function getPreviewPaths(closed: boolean, size: StrokeSize, pressure: boolean) {
	const sample = closed ? CLOSED_SAMPLE : OPEN_SAMPLE;
	const stroke: FreehandStroke = {
		points: sample,
		pressures: sample.map(point => point.pressure),
		size,
		pressure: pressure ? 'pen' : 'constant',
	};

	return {
		stroke: getOutlineSvgPath(getFreehandOutline(stroke)),
		fill: closed ? toSvgPolygon(getFreehandCenterline(stroke)) : null,
	};
}

export const BoardToolbarDrawingPreset = React.memo(function BoardToolbarDrawingPreset({
	index,
	preset,
	pressed,
	onSelect,
}: {
	index: number;
	preset: DrawingPreset;
	pressed: boolean;
	onSelect: (index: number) => void;
}) {
	const strokeColor = useAtomValue(colorPresetsStore.getColorCssStringByIndex(preset.strokeColor));
	const fillColor = useAtomValue(colorPresetsStore.getColorCssStringByIndex(preset.fillColor));

	const { t } = useTranslation();

	const closed = preset.closed;
	const paths = React.useMemo(
		() => getPreviewPaths(closed, preset.strokeSize, preset.pressure),
		[closed, preset.strokeSize, preset.pressure]
	);

	const label = [
		t(closed ? 'Closed line' : 'Open line'),
		t(preset.pressure ? 'With pressure' : 'Constant width'),
		`${t('Size')} ${preset.strokeSize}`,
		...(!closed && preset.strokeWidth > 0 ? [`${t('Outline')} ${preset.strokeWidth} px`] : []),
	].join(', ');

	return (
		<Button
			className="h-15 w-full p-2"
			aria-label={label}
			title={label}
			aria-pressed={pressed ? 'true' : 'false'}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
			borderProps={{ alwaysVisible: pressed }}
			onClick={() => onSelect(index)}
		>
			<svg viewBox={`0 0 ${PREVIEW_WIDTH} ${PREVIEW_HEIGHT}`} className="h-full w-full" aria-hidden="true">
				<g opacity={preset.opacity}>
					{closed ? (
						<>
							{/* замкнутая: внутренность fillColor, тело strokeColor без обводки */}
							{paths.fill !== null && preset.fillColor !== null && (
								<path d={paths.fill} fill={fillColor} />
							)}
							<path d={paths.stroke} fill={strokeColor} />
						</>
					) : (
						// открытая: тело fillColor, вокруг обводка strokeColor
						<path
							d={paths.stroke}
							fill={preset.fillColor !== null ? fillColor : 'none'}
							stroke={preset.strokeWidth > 0 ? strokeColor : 'none'}
							strokeWidth={preset.strokeWidth}
							strokeLinejoin="round"
						/>
					)}
				</g>
			</svg>
		</Button>
	);
});
