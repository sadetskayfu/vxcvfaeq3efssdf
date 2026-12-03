import type { FontAsset } from './fonts';

import { FONT_ASSETS } from './fonts';

type LoadedFont = {
    face: FontFace;
    bytes: Uint8Array;
};

class FontManager {
    private loadedFonts = new Map<string, Promise<LoadedFont>>();
    private loadedFiles = new Map<string, Promise<Uint8Array>>();

    private getFontKey(font: FontAsset) {
        return `${font.family}:${font.weight}:${font.style}`;
    }

    private async fetchFont(url: string): Promise<Uint8Array> {
        const cached = this.loadedFiles.get(url);

        if (cached) {
            return cached;
        }

        const request = fetch(url)
            .then(async response => {
                if (!response.ok) {
                    throw new Error(`Failed to load font: ${url}`);
                }

                return new Uint8Array(await response.arrayBuffer());
            })
            .catch(error => {
                this.loadedFiles.delete(url);
                throw error;
            });

        this.loadedFiles.set(url, request);

        return request;
    }

    loadFont(asset: FontAsset): Promise<LoadedFont> {
        if (typeof document === 'undefined') {
            return Promise.reject(
                new Error('FontManager requires a browser environment')
            );
        }

        const key = this.getFontKey(asset);
        const cached = this.loadedFonts.get(key);

        if (cached) {
            return cached;
        }

        const request = (async (): Promise<LoadedFont> => {
            const bytes = await this.fetchFont(asset.url);

            const face = new FontFace(asset.family, bytes.slice().buffer, {
                weight: String(asset.weight),
                style: asset.style,
            });

            document.fonts.add(face);

            try {
                await face.load();

                return {
                    face,
                    bytes,
                };
            } catch (error) {
                document.fonts.delete(face);
                throw error;
            }
        })().catch(error => {
            this.loadedFonts.delete(key);
            throw error;
        });

        this.loadedFonts.set(key, request);

        return request;
    }

    async loadAll(): Promise<void> {
        await Promise.all(
            FONT_ASSETS.map(asset => this.loadFont(asset))
        );
    }

    async getFontBytes(
        family: string,
        weight = 400,
        style: FontAsset['style'] = 'normal'
    ): Promise<Uint8Array> {
        const asset = FONT_ASSETS.find(
            font =>
                font.family === family &&
                font.weight === weight &&
                font.style === style
        );

        if (!asset) {
            throw new Error(
                `Font not found: ${family} ${weight} ${style}`
            );
        }

        const loadedFont = await this.loadFont(asset);

        return loadedFont.bytes.slice();
    }

    getFonts(): readonly FontAsset[] {
        return FONT_ASSETS;
    }
}

export const fontManager = new FontManager();