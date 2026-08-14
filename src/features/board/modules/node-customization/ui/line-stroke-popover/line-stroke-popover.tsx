import { useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider, StrokeStyleRadioGroup } from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeCustomizationStore } from '../../model';
import { LineStrokePopoverTrigger } from './line-stroke-popover-trigger';

export function LineStrokePopover() {
	const stroke = useAtomValue(nodeCustomizationStore.getLineStroke);
	const setLineStyles = useSetAtom(nodeCustomizationStore.setLineStyles);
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
					onValueChange={value => setLineStyles({ strokeStyle: value })}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<div className="flex flex-col gap-y-2">
					<Slider
						label="Opacity"
						value={stroke.opacity}
						onValueChange={value => setLineStyles({ strokeOpacity: value })}
						min={0.1}
						max={1}
						step={0.1}
						getValue={value => `${value * 100}%`}
					/>
					<Slider
						label="Thickness"
						value={stroke.width}
						onValueChange={value => setLineStyles({ strokeWidth: value })}
						min={1}
						max={10}
						step={1}
					/>
				</div>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					enabledNull={false}
					color={stroke.color}
					onColorChange={value => setLineStyles({ strokeColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
