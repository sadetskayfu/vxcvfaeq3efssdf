import { Icon } from '@/shared/ui/icons';
import type { HorizontalTextAlignValue, VerticalTextAlignValue } from '../../model';

export function getTextAlignIcon(textAlign: HorizontalTextAlignValue | VerticalTextAlignValue) {
	switch (textAlign) {
		case 'left':
			return <Icon.TextAlignStart />;
		case 'center':
			return <Icon.TextAlignCenter />;
		case 'right':
			return <Icon.TextAlignEnd />;
		case 'justify':
			return <Icon.TextAlignJustify />;
		case 'top':
			return <Icon.ArrowUpToLine />
		case 'middle':
			return <Icon.FoldVertical />
		case 'bottom':
			return <Icon.ArrowDownToLine />
		default:
			return null;
	}
}
