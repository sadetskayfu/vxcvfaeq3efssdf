import { Icon } from '@/shared/ui/icons';
import type { FrameCategory } from './types';
import type { LucideProps } from 'lucide-react';

export function FrameCategoryIcon({
	category,
	...otherProps
}: { category: FrameCategory } & LucideProps) {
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
			return <Icon.Instagram />;
	}
}
