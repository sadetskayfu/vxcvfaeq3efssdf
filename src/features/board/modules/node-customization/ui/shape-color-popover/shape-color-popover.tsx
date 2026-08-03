import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider } from '@/features/board/ui/forms';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeCustomizationStore } from '../../model';
import { ShapeColorPopoverTrigger } from './shape-color-popover-trigger';

export function ShapeColorPopover({ anchor }: { anchor?: React.RefObject<HTMLElement | null> }) {
	const { color, opacity } = useAtomValue(nodeCustomizationStore.getShapeColor);
	const [rgbaColor] = useAtom(nodeCustomizationStore.getColor({ value: color, opacity: opacity }));

	const setColor = useSetAtom(nodeCustomizationStore.setShapeColor);

	return (
		<Popover.Root>
			<ShapeColorPopoverTrigger color={rgbaColor} />
			<Popover.Popup className="p-3" side="bottom" align="start" anchor={anchor}>
				<Slider
					label="Opacity"
					value={opacity}
					min={0.1}
					max={1}
					step={0.1}
					getValue={opacity => `${opacity * 100}%`}
					onValueChange={value => setColor({ opacity: value })}
					disabled={color === null}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup color={color} onColorChange={value => setColor({ color: value })} />
			</Popover.Popup>
		</Popover.Root>
	);
}
