import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { TOKENS } from '@/shared/tokens';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';
import { validateNodeName } from '../utils/nodes/validate-node-name';

export function ContainerNameEditor() {
	const nodeIdWhileRenaming = useAtomValue(nodesStore.nodeIdWhileRenamingAtom);

	if (!nodeIdWhileRenaming) {
		return null;
	}

	return <ContainerNameEditorInput key={nodeIdWhileRenaming} nodeId={nodeIdWhileRenaming} />;
}

function ContainerNameEditorInput({ nodeId }: { nodeId: string }) {
	const node = useAtomValue(nodesStore.getNodeById(nodeId));
	const zoom = useAtomValue(stageStore.zoomAtom);
	const stagePosition = useAtomValue(stageStore.stagePositionAtom);
	const originOf = useAtomValue(nodesStore.nodeTreeAtom).originOf(nodeId);
	const finishRenamingNode = useSetAtom(nodesStore.finishRenamingNode);
	const cancelRenamingNode = useSetAtom(nodesStore.cancelRenamingNode);

	const [name, setName] = React.useState(node?.name ?? '');

	const isFinishedRef = React.useRef<boolean>(false);

	const { t } = useTranslation();

	if (!node || (node.type !== 'frame' && node.type !== 'section')) {
		return null;
	}

	const x = (node.x + originOf.x) * zoom + stagePosition.x;
	const y = (node.y + originOf.y) * zoom + stagePosition.y;

	const finish = () => {
		if (isFinishedRef.current) {
			return;
		}

		isFinishedRef.current = true;

		const validatedName = validateNodeName(name, true);

		if (typeof validatedName === 'string' && validatedName !== node.name) {
			finishRenamingNode({ nodeId, name: validatedName });
		} else {
			cancelRenamingNode();
		}
	};

	return (
		<input
			autoFocus
			aria-label={t('Container name')}
			placeholder={t('Container name')}
			value={name}
			onChange={event =>
				setName(prev => {
					const value = event.target.value;

					return validateNodeName(value) ? value : prev;
				})
			}
			onKeyDown={event => {
				event.stopPropagation();

				if (event.key === 'Enter') {
					finish();
				} else if (event.key === 'Escape') {
					cancelRenamingNode();
				}
			}}
			onFocus={event => event.currentTarget.select()}
			onBlur={() => finish()}
			className="absolute left-0 top-0 rounded-lg px-3 bg-white dark:bg-neutral-800 outline-accent-700 outline-2 dark:outline-accent-500"
			style={{
				transform: `translateX(${x}px) translateY(${y - 45}px)`,
				width: 200,
				height: 30,
				fontSize: TOKENS.FontSize.Base,
			}}
		/>
	);
}
