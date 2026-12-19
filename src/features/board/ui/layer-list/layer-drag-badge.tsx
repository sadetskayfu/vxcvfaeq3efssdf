import { useAtomValue } from 'jotai';
import { createPortal } from 'react-dom';
import { layersStore } from '../../store/layers';
import { nodesStore } from '../../store/nodes';
import { useTranslation } from '@/shared/lib/translation';

/** Смещение бейджа от курсора, px: справа-снизу, чтобы не закрывать линию вставки. */
const BADGE_OFFSET = { x: 14, y: 10 };

/** Бейдж у курсора во время перетаскивания слоёв: имя слоя или «Layers: N». */
export function LayerDragBadge() {
	const pointer = useAtomValue(layersStore.layerRowsDragPointerAtom);
	const isDragging = useAtomValue(layersStore.isLayerRowsDraggingAtom);
	const rootIds = useAtomValue(layersStore.draggedRootLayerIdsAtom);
	const singleNode = useAtomValue(nodesStore.getNodeById(rootIds.length === 1 ? rootIds[0] : null));

	const { t } = useTranslation();

	if (!isDragging || !pointer || rootIds.length === 0) {
		return null;
	}

	const label = singleNode ? singleNode.name : `${t('Layers')}: ${rootIds.length}`;

	return createPortal(
		<span
			aria-hidden="true"
			className="bg-accent-500 pointer-events-none fixed top-0 left-0 z-50 max-w-60 truncate rounded-sm px-2 py-1 text-base text-neutral-950 shadow-md select-none"
			style={{
				transform: `translate(${pointer.x + BADGE_OFFSET.x}px, ${pointer.y + BADGE_OFFSET.y}px)`,
			}}
		>
			{label}
		</span>,
		document.body
	);
}
