import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
	ColorsRadioGroup,
	CornerRadiusSlider,
	Slider,
	StrokeStyleRadioGroup,
} from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeSelectionStore } from '../../../node-selection';
import {
	MAX_OPACITY,
	MAX_STROKE_WIDTH,
	MIN_OPACITY,
	MIN_STROKE_WIDTH,
	nodeCustomizationStore,
	OPACITY_STEP,
	STROKE_WIDTH_STEP,
} from '../../model';
import { FigureStrokePopoverTrigger } from './figure-stroke-popover-trigger';

export function FigureStrokePopover() {
	const stroke = useAtomValue(nodeCustomizationStore.getFigureStroke);
	const cornerRadius = useAtomValue(nodeCustomizationStore.getFigureCornerRadius);
	const hasFigureSupportsRounding = useAtomValue(nodeSelectionStore.hasFigureSupportsRounding);

	const [rgbaColor] = useAtom(
		nodeCustomizationStore.getColor({ value: stroke.color, opacity: stroke.opacity })
	);

	const setFigureStyles = useSetAtom(nodeCustomizationStore.setFigureStyles);

	const { t } = useTranslation();

	return (
		<Popover.Root>
			<FigureStrokePopoverTrigger strokeColor={rgbaColor} strokeStyle={stroke.style} />
			<Popover.Popup
				aria-label={t('Border style, opacity, corners and color')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<StrokeStyleRadioGroup
					value={stroke.style}
					onValueChange={value => setFigureStyles({ strokeStyle: value })}
					disabled={stroke.color === null}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<div className="flex flex-col gap-y-2">
					<Slider
						label="Opacity"
						value={stroke.opacity}
						min={MIN_OPACITY}
						max={MAX_OPACITY}
						step={OPACITY_STEP}
						getValue={value => `${value * 100}%`}
						onValueChange={value => setFigureStyles({ strokeOpacity: value })}
						disabled={stroke.color === null}
					/>
					<Slider
						label="Thickness"
						value={stroke.width}
						min={MIN_STROKE_WIDTH}
						max={MAX_STROKE_WIDTH}
						step={STROKE_WIDTH_STEP}
						onValueChange={value => setFigureStyles({ strokeWidth: value })}
						disabled={stroke.color === null}
					/>
					{hasFigureSupportsRounding && (
						<CornerRadiusSlider
							cornerRadius={cornerRadius}
							onCornerRadiusChange={value => setFigureStyles({ cornerRadius: value })}
						/>
					)}
				</div>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					color={stroke.color}
					onColorChange={value => setFigureStyles({ strokeColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
