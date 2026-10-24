import { useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider, StrokeStyleRadioGroup } from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import {
	MAX_OPACITY,
	MAX_STROKE_WIDTH,
	MIN_OPACITY,
	MIN_STROKE_WIDTH,
	nodeCustomizationStore,
	OPACITY_STEP,
	STROKE_WIDTH_STEP,
} from '../../model';
import { LineStrokePopoverTrigger } from './line-stroke-popover-trigger';

export function LineStrokePopover() {
	const stroke = useAtomValue(nodeCustomizationStore.getLineStroke);
	const setLineStyles = useSetAtom(nodeCustomizationStore.setLineStyles);
	const setDrawnLineStyles = useSetAtom(nodeCustomizationStore.setDrawnLineStyles);
	const strokeRgba = useAtomValue(
		nodeCustomizationStore.getColor({ value: stroke.color, opacity: stroke.opacity })
	);

	const { t } = useTranslation();

	return (
		<Popover.Root>
			<LineStrokePopoverTrigger color={strokeRgba} />
			<Popover.Popup
				aria-label={t('Line style, opacity, size and color')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<StrokeStyleRadioGroup
					value={stroke.style}
					onValueChange={strokeStyle => {
						setLineStyles({ strokeStyle });
						setDrawnLineStyles({ strokeStyle });
					}}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<div className="flex flex-col gap-y-2">
					<Slider
						label="Opacity"
						value={stroke.opacity}
						onValueChange={strokeOpacity => {
							setLineStyles({ strokeOpacity });
							setDrawnLineStyles({ strokeOpacity });
						}}
						min={MIN_OPACITY}
						max={MAX_OPACITY}
						step={OPACITY_STEP}
						getValue={value => `${value * 100}%`}
					/>
					<Slider
						label="Thickness"
						value={stroke.width}
						onValueChange={strokeWidth => {
							setLineStyles({ strokeWidth });
							setDrawnLineStyles({ strokeWidth });
						}}
						min={MIN_STROKE_WIDTH}
						max={MAX_STROKE_WIDTH}
						step={STROKE_WIDTH_STEP}
					/>
				</div>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					enabledNull={false}
					color={stroke.color}
					onColorChange={strokeColor => {
						setLineStyles({ strokeColor });
						setDrawnLineStyles({ strokeColor });
					}}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
