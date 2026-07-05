import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { DEFAULT_BORDER, nodeCustomizationStore } from '@/features/board/model/node-customization';
import { templateStore } from '@/features/templates';
import { useDebouncedCallback } from '@/shared/hooks/use-debounced-callback';
import { Popover } from '@/shared/ui/popover';
import { CustomizationToolbarColorsRadioGroup } from '../customization-toolbar-colors-radio-group';
import { CustomizationToolbarSlider } from '../customization-toolbar-slider';
import { BorderPopoverTrigger } from './border-popover-trigger';
import { BorderStyleRadioGroup } from './border-style-radio-group';

export function BorderPopover() {
	const [initialBorder] = useAtom(nodeCustomizationStore.activeBorder);
	const activeColorHex = useAtomValue(templateStore.colorHexByColorValue(initialBorder?.color ?? null))
	
	const setBorder = useSetAtom(nodeCustomizationStore.setBorder);
	const debouncedSetOpacity = useDebouncedCallback(setBorder);
	const debouncedSetRounded = useDebouncedCallback(setBorder);
	const debouncedSetThickness = useDebouncedCallback(setBorder);
	const debouncedSetStyle = useDebouncedCallback(setBorder);
	const debouncedSetColor = useDebouncedCallback(setBorder);

	return (
		<Popover.Root>
			<BorderPopoverTrigger color={activeColorHex} />
			<Popover.Popup sideOffset={15} className="p-4 flex flex-col gap-y-6">
				<BorderStyleRadioGroup
					initialValue={initialBorder?.style ?? DEFAULT_BORDER.style}
					onValueChange={style => setBorder({ style })}
					onValueCommited={style => debouncedSetStyle({ style }, true)}
				/>
				<CustomizationToolbarSlider
					label="Opacity"
					initialValue={initialBorder?.opacity ?? DEFAULT_BORDER.opacity}
					onValueChange={opacity => setBorder({ opacity })}
					onValueCommited={opacity => debouncedSetOpacity({ opacity }, true)}
					getValue={value => `${value}%`}
					min={10}
					max={100}
					step={10}
				/>
				<CustomizationToolbarSlider
					label="Thickness"
					initialValue={initialBorder?.thickness ?? DEFAULT_BORDER.thickness}
					onValueChange={thickness => setBorder({ thickness })}
					onValueCommited={thickness => debouncedSetThickness({ thickness }, true)}
					min={1}
					max={10}
					step={1}
				/>
				<CustomizationToolbarSlider
					label="Rounded corners"
					initialValue={initialBorder?.rounded ?? DEFAULT_BORDER.rounded}
					onValueChange={rounded => setBorder({ rounded })}
					onValueCommited={rounded => debouncedSetRounded({ rounded }, true)}
					min={0}
					max={100}
					step={2}
				/>
				<CustomizationToolbarColorsRadioGroup
					initialColor={initialBorder?.color ?? null}
					onColorChange={color => setBorder({ color })}
					onColorCommited={color => debouncedSetColor({ color }, true)}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
