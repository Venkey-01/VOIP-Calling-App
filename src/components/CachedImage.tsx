/**
 * CachedImage
 * -----------
 * A drop-in replacement for React Native's <Image> backed by expo-image,
 * which provides:
 *  - Automatic disk + memory caching (no re-downloads after first load)
 *  - Lazy loading (uses a placeholder while fetching)
 *  - Smooth fade-in transition
 *  - Priority loading hints for above-the-fold images
 *
 * Usage:
 *   <CachedImage uri="https://..." style={styles.avatar} />
 */
import React from 'react';
import { Image } from 'expo-image';
import { StyleProp, ImageStyle } from 'react-native';

interface CachedImageProps {
    uri: string | undefined | null;
    style?: StyleProp<ImageStyle>;
    /** Optional blur radius (mimics React Native Image blurRadius) */
    blurRadius?: number;
    /** Loading priority. Set 'high' for hero/screen images, 'low' for list items. */
    priority?: 'low' | 'normal' | 'high';
}

/**
 * Blurhash placeholder – a neutral dark blue that matches the app background,
 * shown while images are loading.
 */
const PLACEHOLDER_BLURHASH = 'LAAyx}of00WB~qWBM{Rj0gof00WB';

export default function CachedImage({
    uri,
    style,
    blurRadius,
    priority = 'normal',
}: CachedImageProps) {
    return (
        <Image
            source={uri ? { uri } : undefined}
            style={style}
            placeholder={{ blurhash: PLACEHOLDER_BLURHASH }}
            contentFit="cover"
            transition={200}
            cachePolicy="disk"
            priority={priority}
            blurRadius={blurRadius}
        />
    );
}
