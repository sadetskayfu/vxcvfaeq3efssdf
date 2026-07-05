import { useAtomValue } from 'jotai';
import { NODE_CONTENT_ID } from '../../model/node-customization';
import { nodeManagerStore } from '../../model/node-manager';

export function NodeContent({ nodeId, children }: { nodeId: string; children?: React.ReactNode }) {
	const node = useAtomValue(nodeManagerStore.nodeById(nodeId));

	if (!node) {
		return null;
	}

	return (
		<div
			data-id={NODE_CONTENT_ID}
			className="absolute w-full h-full top-0 left-0"
			style={{ padding: node.customization.border.thickness }}
		>
			{children}
		</div>
	);
}
