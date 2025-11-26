import { useState, useEffect, useRef, useCallback } from 'react';

interface Position {
  x: number;
  y: number;
}

interface UseDraggableOptions {
  defaultX?: number;
  defaultY?: number;
  storageKey?: string;
  enableOnMobile?: boolean;
}

export function useDraggable({
  defaultX = 0,
  defaultY = 0,
  storageKey = 'draggable-position',
  enableOnMobile = false,
}: UseDraggableOptions = {}) {
  const [position, setPosition] = useState<Position>({ x: defaultX, y: defaultY });
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState<Position>({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Check if mobile on mount and on resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Load position from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPosition(parsed);
      } catch {
        // Ignore parse errors
      }
    }
  }, [storageKey]);

  // Save position to localStorage when it changes
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(position));
  }, [position, storageKey]);

  const clampPosition = useCallback((x: number, y: number): Position => {
    if (!containerRef.current) return { x, y };

    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Get viewport dimensions
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Clamp x and y to keep widget on screen
    const clampedX = Math.max(0, Math.min(x, viewportWidth - width));
    const clampedY = Math.max(0, Math.min(y, viewportHeight - height));

    return { x: clampedX, y: clampedY };
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Don't drag if clicking on interactive elements
      const target = e.target as HTMLElement;
      if (
        target.closest('button') ||
        target.closest('input') ||
        target.closest('[role="button"]')
      ) {
        return;
      }

      // Disable dragging on mobile unless explicitly enabled
      if (isMobile && !enableOnMobile) return;

      setIsDragging(true);
      setOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    },
    [position, isMobile, enableOnMobile]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const newX = e.clientX - offset.x;
      const newY = e.clientY - offset.y;

      const clamped = clampPosition(newX, newY);
      setPosition(clamped);
    },
    [isDragging, offset, clampPosition]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse listeners when dragging
  useEffect(() => {
    if (!isDragging) return;

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return {
    position,
    isDragging,
    containerRef,
    handleMouseDown,
    isMobile,
  };
}
