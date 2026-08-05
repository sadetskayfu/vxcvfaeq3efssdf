import * as React from 'react';
import { useSetAtom } from 'jotai';
import { HexColorInput, HexColorPicker } from 'react-colorful';
import { cn } from 'tailwind-variants';
import { toastManager } from '@/features/toasts';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { useTranslation } from '@/shared/lib/translation';
import { AnimatedBorder } from '@/shared/ui/animated-border';
import { Button, ButtonProvider } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Input } from '@/shared/ui/input';
import { Popover } from '@/shared/ui/popover';
import { Tooltip, TooltipGroup } from '@/shared/ui/tooltip';
import { isValidHexColor } from '../../helpers';
import { myBoardsStore } from '../../model';
import type { BoardColorValue } from '../../model';

export function ColorPicker({
	value,
	hex,
	size,
}: {
	value: BoardColorValue;
	hex: string;
	size: number;
}) {
	const [color, setColor] = React.useState<string>(hex);

	const setStorageColor = useSetAtom(myBoardsStore.setColor);

	const { t } = useTranslation();

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(color);

			toastManager.add({ type: 'success', timeout: 2000, title: t('Color is copied') });
		} catch (error) {
			toastManager.add({ type: 'error', timeout: 4000, title: t("Couldn't copy color") });
		}
	};

	const handlePaste = async () => {
		try {
			const text = await navigator.clipboard.readText();

			if (isValidHexColor(text)) {
				setColor(text);
				setStorageColor({ value, hex: text });
			} else {
				throw new Error('INVALID_HEX_FORMAT');
			}
		} catch (error) {
			if (error instanceof Error && error.message === 'INVALID_HEX_FORMAT') {
				toastManager.add({
					type: 'error',
					timeout: 4000,
					title: t('Incorrect color format'),
					description: t('HEX format is expected, for example') + ' "#FFFFFF"',
				});
			} else {
				toastManager.add({
					type: 'error',
					timeout: 4000,
					title: t('Insertion error'),
					description: t('Make sure you have granted permission to access the clipboard'),
				});
			}
		}
	};

	useIsoLayoutEffect(() => {
		setColor(hex);
	}, [hex]);

	return (
		<Popover.Root>
			<Popover.Trigger
				aria-label={t('Color') + ` ${value}`}
				className={cn(
					`shrink-0 border border-neutral-700 shadow-xl shadow-neutral-950 
					data-popup-open:outline-2 data-popup-open:outline-white`
				)}
				style={{ width: `${size}px`, height: `${size}px`, backgroundColor: color }}
				render={<AnimatedBorder disabledWhenPopupOpen />}
			/>
			<Popover.Popup className="p-4 w-70">
				<HexColorPicker
					color={color}
					onChange={setColor}
					onChangeEnd={hex => setStorageColor({ value, hex })}
				/>
				<div className="flex gap-x-4 mt-4">
					<div className="relative h-10 flex items-center">
						<span className="absolute h-full w-8 flex items-center justify-center text-neutral-500 pointer-events-none">
							#
						</span>
						<Input
							className="h-full w-full pl-8 uppercase"
							aria-label={t('Enter HEX format color')}
							render={
								<HexColorInput
									color={color}
									onChange={hex => {
										setColor(hex);
										setStorageColor({ value, hex });
									}}
								/>
							}
						/>
					</div>
					<div className="flex gap-x-1">
						<ButtonProvider size="3" variant="outlined" iconButton>
							<TooltipGroup>
								<Tooltip content={t('Copy color')} side="bottom">
									<Button aria-label={t('Copy color')} onClick={handleCopy}>
										<Icon.Copy />
									</Button>
								</Tooltip>
								<Tooltip content={t('Paste color')} side="bottom">
									<Button aria-label={t('Paste color')} onClick={handlePaste}>
										<Icon.ClipboardPaste />
									</Button>
								</Tooltip>
							</TooltipGroup>
						</ButtonProvider>
					</div>
				</div>
			</Popover.Popup>
		</Popover.Root>
	);
}
