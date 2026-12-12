/**
 * Tooltip Component (React)
 * Shows additional information on hover with delay support.
 * CSS for .tooltip-wrapper and .tooltip-bubble is defined in global.css.
 */
import { useState, useRef, useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface TooltipProps {
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  className?: string;
  children: ReactNode;
}

export function Tooltip({
  content,
  position = 'top',
  delay = 200,
  className,
  children,
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimers() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (touchRef.current) clearTimeout(touchRef.current);
    timeoutRef.current = null;
    touchRef.current = null;
  }

  function show() {
    // A tap already showed it; focus from that tap must not show it again later.
    if (touchRef.current) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setVisible(true);
    }, delay);
  }

  function hide() {
    clearTimers();
    setVisible(false);
  }

  // A touch screen has no hover: a tap shows the tip for a moment, then it goes.
  function showForTouch() {
    clearTimers();
    setVisible(true);
    touchRef.current = setTimeout(() => {
      touchRef.current = null;
      setVisible(false);
    }, 1800);
  }

  useEffect(() => {
    return clearTimers;
  }, []);

  return (
    <span
      className={cn('tooltip-wrapper', className)}
      data-tooltip-position={position}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') show();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') hide();
      }}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') showForTouch();
      }}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <span
        className={cn('tooltip-bubble', visible && 'visible')}
        role="tooltip"
      >
        {content}
      </span>
    </span>
  );
}

export default Tooltip;
