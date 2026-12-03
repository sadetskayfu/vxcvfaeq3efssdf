import { useAtom } from 'jotai';
import {
	FRAME_PRESET_CATEGORIES,
	FRAME_PRESETS_BY_CATEGORIES,
} from '@/features/board/model/frame-presets';
import { nodeCreationStore } from '@/features/board/store/node-creation';
import { Icon } from '@/shared/ui/icons';
import { BoardToolbarFramePreset } from './board-toolbar-frame-preset';
import type { FramePresetCategory } from '@/features/board/model/frame-presets';
import type { LucideProps } from 'lucide-react';

function FramePresetCategoryIcon({
	category,
	...otherProps
}: { category: FramePresetCategory } & LucideProps) {
	switch (category) {
		case 'Instagram':
			return <Icon.Instagram {...otherProps} />;
		case 'Facebook':
			return <Icon.Facebook {...otherProps} />;
		case 'LinkedIn':
			return <Icon.LinkedIn {...otherProps} />;
		case 'Twitter':
			return <Icon.Twitter {...otherProps} />;
		case 'Youtube':
			return <Icon.Youtube {...otherProps} />;
		case 'Print':
			return <Icon.FileText {...otherProps} />;
		case 'Video':
			return <Icon.Video {...otherProps} />;
		default:
			return <Icon.Instagram {...otherProps} />;
	}
}

export function BoardToolbarFramePresetList() {
	const [creationFramePresetKey, setCreationFramePresetKey] = useAtom(
		nodeCreationStore.creationFramePresetKeyAtom
	);

	return (
		<div className="flex flex-col gap-y-7">
			{Object.values(FRAME_PRESET_CATEGORIES).map(category => (
				<div key={category} className="flex flex-col gap-y-2">
					<div className="flex items-center gap-x-3 text-neutral-950 dark:text-white font-bold">
						<FramePresetCategoryIcon className='text-2xl' category={category} />
						{category}
                        <span className='w-full h-px bg-neutral-300 dark:bg-neutral-700 rounded-full' />
					</div>
					<div className="flex flex-col gap-y-2">
						{FRAME_PRESETS_BY_CATEGORIES[category].map(frame => (
							<BoardToolbarFramePreset
								key={frame.key}
								presetKey={frame.key}
								pressed={frame.key === creationFramePresetKey}
								setCreationFramePresetKey={setCreationFramePresetKey}
							/>
						))}
					</div>
				</div>
			))}
		</div>
	);
}
