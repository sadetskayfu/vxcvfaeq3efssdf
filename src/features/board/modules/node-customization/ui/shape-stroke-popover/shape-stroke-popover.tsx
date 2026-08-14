import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider, StrokeStyleRadioGroup } from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeSelectionStore } from '../../../node-selection';
import { nodeCustomizationStore } from '../../model';
import { CornerRadiusSlider } from './corner-radius-slider';
import { ShapeStrokePopoverTrigger } from './shape-stroke-popover-trigger';

export function ShapeStrokePopover() {
	const stroke = useAtomValue(nodeCustomizationStore.getShapeStroke);
	const isVisibleCornerRadiusSlider = useAtomValue(nodeSelectionStore.hasShapeSupportsRounding);

	const [rgbaColor] = useAtom(
		nodeCustomizationStore.getColor({ value: stroke.color, opacity: stroke.opacity })
	);

	const setShapeStyles = useSetAtom(nodeCustomizationStore.setShapeStyles);

	const { t } = useTranslation();

	return (
		<Popover.Root>
			<ShapeStrokePopoverTrigger strokeColor={rgbaColor} strokeStyle={stroke.style} />
			<Popover.Popup
				aria-label={t('Border style, opacity, corners and color')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<StrokeStyleRadioGroup
					value={stroke.style}
					onValueChange={value => setShapeStyles({ strokeStyle: value })}
					disabled={stroke.color === null}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<div className="flex flex-col gap-y-2">
					<Slider
						label="Opacity"
						value={stroke.opacity}
						min={0.1}
						max={1}
						step={0.1}
						getValue={value => `${value * 100}%`}
						onValueChange={value => setShapeStyles({ strokeOpacity: value })}
						disabled={stroke.color === null}
					/>
					<Slider
						label="Thickness"
						value={stroke.width}
						min={1}
						max={10}
						step={1}
						onValueChange={value => setShapeStyles({ strokeWidth: value })}
						disabled={stroke.color === null}
					/>
					{isVisibleCornerRadiusSlider && <CornerRadiusSlider />}
				</div>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					color={stroke.color}
					onColorChange={value => setShapeStyles({ strokeColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
