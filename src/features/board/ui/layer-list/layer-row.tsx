import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { isMultiSelectionModifer } from '@/features/board/board-shortcuts';
import { layersStore } from '@/features/board/store/layers';
import { nodesStore } from '@/features/board/store/nodes';
import { useTranslation } from '@/shared/lib/translation';
import { Border } from '@/shared/ui/border';
import { Icon } from '@/shared/ui/icons';
import { selectionStore } from '../../store/selection';
import { useFigureSvgDataUrls } from '../../hooks/use-figure-svg-data-urls';
import { useTheme } from '@/shared/lib/theme';
import { NodeIcon } from '../node-icon';
import { validateNodeName } from '../../utils/nodes/validate-node-name';
import { BaseButton } from '@/shared/ui/base-button';
import { TOKENS } from '@/shared/tokens';

export function LayerRow({
	id,
	depth,
	collapsed,
	setRef,
	onPointerDown,
}: layersStore.LayerRow & {
	setRef: (id: string, element: HTMLDivElement | null) => void;
	onPointerDown: (event: React.PointerEvent, id: string) => void;
}) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isSelected = useAtomValue(nodesStore.isNodeSelected(id));
	const isSelectedByParent = useAtomValue(nodesStore.isSelectedByParent(id));
	const isEffectiveLocked = useAtomValue(nodesStore.isNodeLocked(id));
	const isEffectiveHidden = useAtomValue(nodesStore.isNodeHidden(id));
	const isDragging = useAtomValue(layersStore.isLayerRowDragging(id));
	const isContainsKids = useAtomValue(nodesStore.isContainsKids(id));

	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const finishRenamingNode = useSetAtom(nodesStore.finishRenamingNode);
	const toggleLayerRowCollapsed = useSetAtom(layersStore.toggleLayerRowCollapsed);
	const setCandidateNodeIds = useSetAtom(selectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(selectionStore.clearCandidateNodes);
	const setNodesLocked = useSetAtom(nodesStore.setNodesLocked);
	const setNodesHidden = useSetAtom(nodesStore.setNodesHidden);

	const [isEditing, setIsEditing] = React.useState<boolean>(false);
	const [draftName, setDraftName] = React.useState<string>('');

	const { t } = useTranslation();
	const { theme } = useTheme();
	const figureSvgDataUrls = useFigureSvgDataUrls({
		width: TOKENS.FontSize.Base,
		height: TOKENS.FontSize.Base,
		fill: theme === 'dark' ? TOKENS.Colors.Neutral_100 : TOKENS.Colors.Neutral_800,
	});

	if (!node) {
		return null;
	}

	const startEditing = (event: React.MouseEvent) => {
		if (!isMultiSelectionModifer(event)) {
			setDraftName(node.name);
			setIsEditing(true);
		}
	};

	const finishEditing = (shouldSave: boolean) => {
		setIsEditing(false);

		if (shouldSave) {
			const validatedName = validateNodeName(draftName, true);

			if (typeof validatedName === 'string' && validatedName !== node.name) {
				finishRenamingNode({ nodeId: id, name: validatedName });
			}
		}
	};

	return (
		<div
			ref={ref => setRef(id, ref)}
			role="presentation"
			className={cn('flex py-1', isDragging && 'opacity-30')}
		>
			<div
				role="treeitem"
				aria-selected={isSelected}
				aria-expanded={isContainsKids ? !collapsed : undefined}
				tabIndex={0}
				className={cn(
					'group relative flex h-10 w-full items-center transition-colors outline-none active:bg-neutral-400/20',
					isSelected && 'text-accent-700 dark:text-accent-500',
					(isSelected || isSelectedByParent) &&
						'bg-accent-700/10 active:bg-accent-700/20 dark:bg-accent-500/10 dark:active:bg-accent-500/20'
				)}
				style={{ paddingLeft: `${depth}rem` }}
				onClick={event => {
					selectNodes(new Set([id]), isMultiSelectionModifer(event) ? 'toggle' : 'replace');
				}}
				onDoubleClick={startEditing}
				onMouseEnter={() => setCandidateNodeIds(new Set([id]))}
				onMouseLeave={clearCandidateNodes}
				onPointerDown={event => {
					if (!isEditing) {
						onPointerDown(event, id);
					}
				}}
			>
				<Border alwaysVisible={isSelected} />
				{isContainsKids ? (
					<button
						aria-label={collapsed ? t('Expand') : t('Collapse')}
						className="flex h-10 w-8 shrink-0 items-center justify-center rounded-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
						onClick={event => {
							event.stopPropagation();
							toggleLayerRowCollapsed(id);
						}}
						onDoubleClick={event => event.stopPropagation()}
					>
						<Icon.ChevronDown className={cn('transition-transform', collapsed && '-rotate-90')} />
					</button>
				) : (
					<span className="h-10 w-8 shrink-0" />
				)}
				{node.type === 'figure' ? (
					<img src={figureSvgDataUrls[node.subType]} className="size-4" />
				) : (
					<NodeIcon nodeType={node.type} className="size-4!" />
				)}
				{isEditing ? (
					<input
						autoFocus
						value={draftName}
						placeholder={t('Node name')}
						aria-label={t('Node name')}
						className="w-full px-3 outline-none"
						onClick={event => event.stopPropagation()}
						onFocus={event => event.currentTarget.select()}
						onChange={event =>
							setDraftName(prev => {
								const value = event.target.value;

								return validateNodeName(value) ? value : prev;
							})
						}
						onKeyDown={event => {
							event.stopPropagation();

							if (event.key === 'Enter') {
								finishEditing(true);
							} else if (event.key === 'Escape') {
								finishEditing(false);
							}
						}}
						onBlur={() => finishEditing(true)}
					/>
				) : (
					<span className="w-full truncate px-3 select-none">{node.name}</span>
				)}
				<div
					className="flex"
					onDoubleClick={event => event.stopPropagation()}
					onPointerDown={event => event.stopPropagation()}
					onClick={event => event.stopPropagation()}
				>
					<BaseButton
						aria-label={node.locked ? t('Unlock') : t('Lock')}
						aria-pressed={node.locked}
						iconButton
						onClick={() => {
							setNodesLocked({ nodeIds: new Set([id]), locked: !node.locked });
						}}
					>
						<div
							className={cn('transition-opacity', {
								'opacity-40': (isEffectiveLocked && !node.locked) || !isEffectiveLocked,
							})}
						>
							{isEffectiveLocked ? <Icon.Lock /> : <Icon.Unlock />}
						</div>
					</BaseButton>
					<BaseButton
						aria-label={node.hidden ? t('Show') : t('Hide')}
						aria-pressed={node.hidden}
						iconButton
						onClick={() => {
							setNodesHidden({ nodeIds: new Set([id]), hidden: !node.hidden });
						}}
					>
						<div
							className={cn('transition-opacity', {
								'opacity-40': (isEffectiveHidden && !node.hidden) || !isEffectiveHidden,
							})}
						>
							{isEffectiveHidden ? <Icon.EyeOff /> : <Icon.Eye />}
						</div>
					</BaseButton>
				</div>
			</div>
		</div>
	);
}
