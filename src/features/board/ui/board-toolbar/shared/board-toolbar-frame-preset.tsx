import * as React from 'react';
import { FRAME_PRESETS_BY_KEYS } from '@/features/board/model/frame-presets';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import type { FramePresetKey } from '@/features/board/model/frame-presets';

export const BoardToolbarFramePreset = React.memo(function BoardToolbarFramePReset({
	presetKey,
	pressed,
	setCreationFramePresetKey,
}: {
	presetKey: FramePresetKey;
	pressed: boolean;
	setCreationFramePresetKey: (presetKey: FramePresetKey) => void;
}) {
	const framePreset = FRAME_PRESETS_BY_KEYS[presetKey];

	return (
		<Button
			className="gap-x-2"
			aria-pressed={pressed ? 'true' : 'false'}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
            size='3'
			borderProps={{ alwaysVisible: pressed }}
			onClick={() => setCreationFramePresetKey(presetKey)}
		>
			<Icon.Rectangle size={20} width={framePreset.width} height={framePreset.height} />
			{framePreset.label}
			<div className="ml-auto text-sm text-neutral-400">
				{framePreset.width}
				{'\u00D7'}
				{framePreset.height}&nbsp;{framePreset.unit}
			</div>
		</Button>
	);
});
