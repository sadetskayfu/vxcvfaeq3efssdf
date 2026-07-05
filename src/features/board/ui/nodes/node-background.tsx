import { useAtomValue } from 'jotai';
import { templateStore } from '@/features/templates';
import { NODE_BACKGROUND_ID } from '../../model/node-customization';
import { nodeManagerStore } from '../../model/node-manager';

export function NodeBackground({ nodeId }: { nodeId: string }) {
	const node = useAtomValue(nodeManagerStore.nodeById(nodeId));
	const backgroundColor = useAtomValue(
		templateStore.colorHexByColorValue(node ? node.customization.background.color : null)
	);

	if (!node) {
		return null;
	}

	return (
		<div
			data-id={NODE_BACKGROUND_ID}
			className="w-full h-full"
			style={{
				backgroundColor,
				opacity: node.customization.background.opacity + '%',
				borderRadius: 'inherit',
			}}
		/>
	);
}
