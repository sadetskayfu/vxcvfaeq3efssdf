import { useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider, StrokeStyleRadioGroup } from '@/features/board/ui/forms';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeCustomizationStore } from '../../model';
import { LineStrokePopoverTrigger } from './line-stroke-popover-trigger';

export function LineStrokePopover({ anchor }: { anchor?: React.RefObject<HTMLElement | null> }) {
	const stroke = useAtomValue(nodeCustomizationStore.getLineStroke);
	const setStroke = useSetAtom(nodeCustomizationStore.setLineStroke);
	const strokeRgba = useAtomValue(
		nodeCustomizationStore.getColor({ value: stroke.color, opacity: stroke.opacity })
	);

	return (
		<Popover.Root>
			<LineStrokePopoverTrigger color={strokeRgba} />
			<Popover.Popup className="p-3" side="bottom" align='start' anchor={anchor}>
				<StrokeStyleRadioGroup
					value={stroke.style}
					onValueChange={value => setStroke({ strokeStyle: value })}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<div className="flex flex-col gap-y-2">
					<Slider
						label="Opacity"
						value={stroke.opacity}
						onValueChange={value => setStroke({ strokeOpacity: value })}
						min={0.1}
						max={1}
						step={0.1}
						getValue={value => `${value * 100}%`}
					/>
					<Slider
						label="Thickness"
						value={stroke.width}
						onValueChange={value => setStroke({ strokeWidth: value })}
						min={1}
						max={10}
						step={1}
					/>
				</div>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					enabledNull={false}
					color={stroke.color}
					onColorChange={value => setStroke({ strokeColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
