import { useEffect, useRef, useCallback } from 'react';

interface PreloadableItem {
  id: string;
  mediaUrl: string;
  mediaType: 'video' | 'photo';
  thumbnailUrl?: string | null;
}

interface UseVideoPreloaderOptions {
  items: PreloadableItem[];
  currentIndex: number;
  preloadCount?: number;
}

export function useVideoPreloader({
  items,
  currentIndex,
  preloadCount = 3
}: UseVideoPreloaderOptions) {
  const preloadedUrls = useRef<Set<string>>(new Set());
  const preloadElements = useRef<Map<string, HTMLVideoElement>>(new Map());

  const preloadVideo = useCallback((item: PreloadableItem) => {
    if (preloadedUrls.current.has(item.mediaUrl)) {
      return;
    }

    if (item.mediaType !== 'video') {
      if (item.thumbnailUrl) {
        const img = new Image();
        img.src = item.thumbnailUrl;
      }
      preloadedUrls.current.add(item.mediaUrl);
      return;
    }

    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    
    video.src = item.mediaUrl;
    
    video.load();

    preloadElements.current.set(item.id, video);
    preloadedUrls.current.add(item.mediaUrl);

    console.log('[Preloader] Preloading video:', item.id);
  }, []);

  const preloadThumbnail = useCallback((thumbnailUrl: string) => {
    if (preloadedUrls.current.has(thumbnailUrl)) {
      return;
    }
    
    const img = new Image();
    img.src = thumbnailUrl;
    preloadedUrls.current.add(thumbnailUrl);
  }, []);

  useEffect(() => {
    if (items.length === 0) return;

    // CRITICAL: Always preload current item immediately
    if (currentIndex < items.length) {
      const currentItem = items[currentIndex];
      if (currentItem.thumbnailUrl) {
        preloadThumbnail(currentItem.thumbnailUrl);
      }
      preloadVideo(currentItem);
    }

    // Preload items ahead (1 to preloadCount)
    for (let i = 1; i <= preloadCount; i++) {
      const nextIndex = currentIndex + i;
      if (nextIndex < items.length) {
        const item = items[nextIndex];
        
        if (item.thumbnailUrl) {
          preloadThumbnail(item.thumbnailUrl);
        }
        
        preloadVideo(item);
      }
    }

    // Preload previous item
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      const item = items[prevIndex];
      if (item.thumbnailUrl) {
        preloadThumbnail(item.thumbnailUrl);
      }
      preloadVideo(item);
    }
  }, [currentIndex, items, preloadCount, preloadVideo, preloadThumbnail]);

  useEffect(() => {
    return () => {
      preloadElements.current.forEach((video) => {
        video.src = '';
        video.load();
      });
      preloadElements.current.clear();
    };
  }, []);

  const getPreloadedVideo = useCallback((id: string): HTMLVideoElement | undefined => {
    return preloadElements.current.get(id);
  }, []);

  const isPreloaded = useCallback((mediaUrl: string): boolean => {
    return preloadedUrls.current.has(mediaUrl);
  }, []);

  return {
    getPreloadedVideo,
    isPreloaded,
    preloadedCount: preloadedUrls.current.size
  };
}
