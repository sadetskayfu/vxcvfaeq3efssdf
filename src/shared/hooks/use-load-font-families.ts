import * as React from 'react';

const loadedFamilies = new Map<string, Promise<void>>();

// '"Roboto", Arial, sans-serif' => Roboto
function normalizeFamily(fontFamily: string) {
    return fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
}

function quoteFamily(fontFamily: string) {
    return `"${fontFamily.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function loadFontFamily(fontFamily: string): Promise<void> {
    const family = normalizeFamily(fontFamily);

    if (!family || typeof document === 'undefined' || !document.fonts) {
        return Promise.resolve();
    }

    const cached = loadedFamilies.get(family);

    if (cached) {
        return cached;
    }

    const quotedFamily = quoteFamily(family);

    const descriptors = [
        `16px ${quotedFamily}`,
        `bold 16px ${quotedFamily}`,
        `italic 16px ${quotedFamily}`,
        `italic bold 16px ${quotedFamily}`,
    ];

    const request = Promise.all(
        descriptors.map(descriptor =>
            document.fonts.load(descriptor).catch(() => [])
        )
    ).then(() => undefined);

    loadedFamilies.set(family, request);

    return request;
}

export function useLoadFontFamilies(fontFamilies: string[]): boolean {
    const [isLoaded, setIsLoaded] = React.useState(false);

    const familiesKey = JSON.stringify(fontFamilies);

    React.useEffect(() => {
        let isActive = true;

        setIsLoaded(false);

        Promise.all(fontFamilies.map(loadFontFamily)).then(() => {
            if (isActive) {
                setIsLoaded(true);
            }
        });

        return () => {
            isActive = false;
        };
    }, [familiesKey]);

    return isLoaded;
}