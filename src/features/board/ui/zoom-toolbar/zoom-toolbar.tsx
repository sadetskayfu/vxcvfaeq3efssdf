import * as React from 'react';
import { useTranslation } from '@/shared/lib/translation';
import { FloatingPanel } from '../floating-panel';
import { CurrentZoomLabel } from './current-zoom-label';
import { ZoomInButton } from './zoom-in-button';
import { ZoomOutButton } from './zoom-out-buttot';

export const ZoomToolbar = React.memo(function ZoomToolbar() {
	const { t } = useTranslation();

	return (
		<FloatingPanel aria-label={t('Zoom toolbar')} className="flex items-center gap-x-3">
			<ZoomOutButton />
			<CurrentZoomLabel />
			<ZoomInButton />
		</FloatingPanel>
	);
});
