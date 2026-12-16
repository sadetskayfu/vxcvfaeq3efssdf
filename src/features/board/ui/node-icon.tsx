import { Icon } from '@/shared/ui/icons';
import type { NodeType } from '../model/nodes';
import type { LucideProps } from 'lucide-react';

export function NodeIcon({ nodeType, ...otherProps }: { nodeType: NodeType } & LucideProps) {
	switch (nodeType) {
		case 'figure':
			return <Icon.Shapes {...otherProps} />;
		case 'frame':
			return <Icon.Frame {...otherProps} />;
		case 'line':
			return <Icon.MoveUpRight {...otherProps} />;
		case 'drawnLine':
			return <Icon.Pen {...otherProps} />;
		case 'text':
			return <Icon.Type {...otherProps} />;
		default:
			return null;
	}
}
