import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Virtuoso } from 'react-virtuoso';
import { layersStore } from '@/features/board/store/layers';
import { useTranslation } from '@/shared/lib/translation';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { LayerRow } from './layer-row';
import { useElementRefs } from '@/shared/hooks/use-element-refs';
import { useLayersDrag } from '../../hooks/use-layers-drag';
import { cn } from 'tailwind-variants';
import { DropIndicator } from './drop-indicator';
import { LayerDragBadge } from './layer-drag-badge';

export function LayerList() {
	const rows = useAtomValue(layersStore.layerRowsAtom);
	const isLayersDragging = useAtomValue(layersStore.isLayerRowsDraggingAtom);
	const [viewportEl, setViewportEl] = React.useState<HTMLDivElement | null>(null);

	const { t } = useTranslation();
	const { elementRefs, setElementRef } = useElementRefs<HTMLDivElement>();
	const { handlePointerDown } = useLayersDrag({
		layerRowRefs: elementRefs,
		scrollContainer: viewportEl,
	});

	return (
		<ScrollArea.Root
			className={cn('min-h-0 flex-1', isLayersDragging && 'pointer-events-none')}
		>
			<ScrollArea.Viewport overflowShadow ref={el => setViewportEl(el)}>
				<ScrollArea.Content className="pr-4 pl-4 data-has-overflow-y:pr-8">
					{rows.length === 0 && <span>{t('No layers yet')}</span>}
					{rows.length > 0 && viewportEl && (
						<Virtuoso
							customScrollParent={viewportEl}
							role="tree"
							data={rows}
							computeItemKey={(_, row) => row.id}
							itemContent={(_, row) => (
								<LayerRow
									id={row.id}
									depth={row.depth}
									collapsed={row.collapsed}
									setRef={setElementRef}
									onPointerDown={handlePointerDown}
								/>
							)}
						/>
					)}
				</ScrollArea.Content>
			</ScrollArea.Viewport>
			<ScrollArea.Scrollbar />
			<DropIndicator rowRefs={elementRefs} />
			<LayerDragBadge />
		</ScrollArea.Root>
	);
}
