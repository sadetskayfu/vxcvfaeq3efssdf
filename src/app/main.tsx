import { createRoot } from 'react-dom/client';
import { ToastProvider } from '@/features/toasts';
import { CursorPositionProvider } from '@/shared/lib/cursor-position';
import { ThemeProvider } from '@/shared/lib/theme';
import { TranslationProvider } from '@/shared/lib/translation';
import { WindowSizeProvider } from '@/shared/lib/window-size';
import { App } from './app';
import { ModiferKeysProvider } from '@/shared/lib/modifer-keys';

createRoot(document.getElementById('root')!).render(
	<TranslationProvider>
		<ThemeProvider>
			<WindowSizeProvider>
				<CursorPositionProvider>
					<ModiferKeysProvider>
						<ToastProvider>
							<App />
						</ToastProvider>
					</ModiferKeysProvider>
				</CursorPositionProvider>
			</WindowSizeProvider>
		</ThemeProvider>
	</TranslationProvider>
);
