import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider, StrokeStyleRadioGroup } from '@/features/board/ui';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeCustomizationStore } from '../../node-customization';
import { drawingStore } from '../model';

export const DrawingPresetPopover = React.memo(function DrawingPresetPopover({
	index,
	anchorRef,
}: {
	index: number;
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const preset = useAtomValue(drawingStore.getDrawingPresetByIndex(index));
	const isActive = useAtomValue(drawingStore.isActiveDrawingPreset(index));
	const [rgba] = useAtom(
		nodeCustomizationStore.getColor({ value: preset.strokeColor, opacity: preset.strokeOpacity })
	);
	const selectPreset = useSetAtom(drawingStore.activeDrawingPresetIndexAtom);
	const setPreset = useSetAtom(drawingStore.setDrawingPreset);

	const [open, setOpen] = React.useState<boolean>(false);

	const { t } = useTranslation();

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Popover.Trigger
				className="size-11"
				render={<Button variant="outlined" color={isActive ? 'accent' : 'secondary'} iconButton />}
				aria-label={`${t(`Drawing preset`)} ${index + 1}`}
				onClick={event => {
					event.preventBaseUIHandler();

					if (isActive) {
						setOpen(prev => !prev);
					} else {
						selectPreset(index);
					}
				}}
			>
				<span
					className="border border-neutral-700"
					style={{
						width: preset.strokeWidth * 4,
						height: preset.strokeWidth * 4,
						backgroundColor: rgba,
					}}
				/>
			</Popover.Trigger>
			<Popover.Popup className="p-3" anchor={anchorRef} side="right" align="start">
				<StrokeStyleRadioGroup
					value={preset.strokeStyle}
					onValueChange={value => setPreset(index, { strokeStyle: value })}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<div className="flex flex-col gap-y-2">
					<Slider
						label="Opacity"
						value={preset.strokeOpacity}
						onValueChange={value => setPreset(index, { strokeOpacity: value })}
						min={0.1}
						max={1}
						step={0.1}
						getValue={value => `${value * 100}%`}
					/>
					<Slider
						label="Thickness"
						value={preset.strokeWidth}
						onValueChange={value => setPreset(index, { strokeWidth: value })}
						min={1}
						max={10}
						step={1}
					/>
				</div>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					enabledNull={false}
					color={preset.strokeColor}
					onColorChange={value => setPreset(index, { strokeColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
});
