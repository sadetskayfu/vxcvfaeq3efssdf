import { useAtomValue } from 'jotai';
import { nodeManagerStore } from '../../model/node-manager';
import { templateStore } from '@/features/templates';
import { NODE_BORDER_ID } from '../../model/node-customization';

export function NodeBorder({nodeId}: {nodeId: string}) {
	const node = useAtomValue(nodeManagerStore.nodeById(nodeId));
	const borderColor = useAtomValue(
		templateStore.colorHexByColorValue(node ? node.customization.border.color : null)
	);

	if (!node) {
		return null
	}

	const border = node.customization.border


	return (
		<div
			data-id={NODE_BORDER_ID}
			className="w-full h-full top-0 left-0 absolute"
			style={{
				borderColor: borderColor ?? 'transparent',
				borderStyle: border.style,
				borderWidth: border.thickness,
				borderRadius: 'inherit',
				opacity: border.opacity + '%',
			}}
		/>
	);
}
