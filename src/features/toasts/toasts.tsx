import * as React from 'react';
import { ToastViewport } from '@/shared/ui/toast';
import { ToastList } from './toast-list';

export const Toasts = React.memo(function Toasts() {
	return (
		<ToastViewport>
			<ToastList />
		</ToastViewport>
	);
});
