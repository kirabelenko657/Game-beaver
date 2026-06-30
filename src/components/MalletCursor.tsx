import React, { useEffect, useState } from 'react';
import { motion, useMotionValue } from 'motion/react';

interface MalletCursorProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isSwinging: boolean;
  malletType: 'wood' | 'squeaky' | 'gold';
}

export const MalletCursor: React.FC<MalletCursorProps> = ({
  containerRef,
  isSwinging,
  malletType,
}) => {
  // Make visible by default when game starts
  const [isVisible, setIsVisible] = useState(true);

  // Motion values for instant, high-performance cursor tracking (no lag from springs)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Initialize to the center of the game board so it is visible immediately where the user is looking
    const rect = container.getBoundingClientRect();
    mouseX.set(rect.width / 2);
    mouseY.set(rect.height / 2);

    let hideTimeout: NodeJS.Timeout | null = null;

    const handlePointerMove = (e: PointerEvent) => {
      const containerRect = container.getBoundingClientRect();
      const x = e.clientX - containerRect.left;
      const y = e.clientY - containerRect.top;

      const isInside = (
        e.clientX >= containerRect.left &&
        e.clientX <= containerRect.right &&
        e.clientY >= containerRect.top &&
        e.clientY <= containerRect.bottom
      );

      if (isInside) {
        setIsVisible(true);
        mouseX.set(x);
        mouseY.set(y);

        if (e.pointerType === 'touch') {
          // For touch events, hide after a short delay so it doesn't linger forever
          if (hideTimeout) clearTimeout(hideTimeout);
          hideTimeout = setTimeout(() => {
            setIsVisible(false);
          }, 800);
        }
      } else if (e.pointerType === 'mouse') {
        setIsVisible(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const containerRect = container.getBoundingClientRect();
      const x = e.clientX - containerRect.left;
      const y = e.clientY - containerRect.top;
      
      setIsVisible(true);
      mouseX.set(x);
      mouseY.set(y);

      if (e.pointerType === 'touch') {
        if (hideTimeout) clearTimeout(hideTimeout);
        hideTimeout = setTimeout(() => {
          setIsVisible(false);
        }, 800);
      }
    };

    const handlePointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setIsVisible(false);
      }
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setIsVisible(true);
      }
    };

    // Listen to container directly for move and enter/leave
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerdown', handlePointerDown);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('pointerenter', handlePointerEnter);

    // Also listen to window pointermove to track pointer position continuously when moving fast
    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointerenter', handlePointerEnter);
      window.removeEventListener('pointermove', handlePointerMove);
      if (hideTimeout) clearTimeout(hideTimeout);
    };
  }, [containerRef, mouseX, mouseY]);

  if (!isVisible) return null;

  // Render mallet design depending on chosen type
  const renderMalletHead = () => {
    switch (malletType) {
      case 'squeaky':
        return (
          <g>
            {/* Bright Red/Yellow Plastic Hammer */}
            <rect x="-35" y="-15" width="70" height="30" rx="6" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
            <rect x="-42" y="-10" width="10" height="20" rx="3" fill="#FBBF24" />
            <rect x="32" y="-10" width="10" height="20" rx="3" fill="#FBBF24" />
            {/* Squeaker ridges */}
            <line x1="-15" y1="-10" x2="-15" y2="10" stroke="#B91C1C" strokeWidth="2" />
            <line x1="0" y1="-10" x2="0" y2="10" stroke="#B91C1C" strokeWidth="2" />
            <line x1="15" y1="-10" x2="15" y2="10" stroke="#B91C1C" strokeWidth="2" />
          </g>
        );
      case 'gold':
        return (
          <g>
            {/* Royal Golden Mallet */}
            <rect x="-38" y="-18" width="76" height="36" rx="4" fill="#F59E0B" stroke="#D97706" strokeWidth="3.5" />
            <rect x="-32" y="-12" width="64" height="24" fill="#FBBF24" opacity="0.8" />
            {/* Gem accents */}
            <polygon points="0,-8 6,0 0,8 -6,0" fill="#3B82F6" />
            {/* Metal bands */}
            <line x1="-25" y1="-18" x2="-25" y2="18" stroke="#D97706" strokeWidth="3" />
            <line x1="25" y1="-18" x2="25" y2="18" stroke="#D97706" strokeWidth="3" />
          </g>
        );
      case 'wood':
      default:
        return (
          <g>
            {/* Classic Wooden Mallet */}
            <rect x="-35" y="-16" width="70" height="32" rx="4" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
            <rect x="-30" y="-11" width="60" height="22" fill="#92400E" opacity="0.85" />
            {/* Wood grains */}
            <path d="M-20,-5 Q -10,-2 -2,-5" stroke="#451A03" strokeWidth="1.5" fill="none" opacity="0.6" />
            <path d="M5,5 Q 15,2 25,5" stroke="#451A03" strokeWidth="1.5" fill="none" opacity="0.6" />
            {/* Metal band in the center */}
            <rect x="-8" y="-16" width="16" height="32" fill="#94A3B8" opacity="0.3" />
          </g>
        );
    }
  };

  const renderHandle = () => {
    switch (malletType) {
      case 'squeaky':
        return (
          <rect x="-5" y="12" width="10" height="55" rx="3" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
        );
      case 'gold':
        return (
          <g>
            <rect x="-4" y="15" width="8" height="60" rx="2" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.5" />
            <rect x="-5" y="55" width="10" height="20" rx="2" fill="#EF4444" />
          </g>
        );
      case 'wood':
      default:
        return (
          <rect x="-4.5" y="14" width="9" height="55" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
        );
    }
  };

  return (
    <motion.div
      className="absolute pointer-events-none z-50 overflow-visible"
      style={{
        x: mouseX,
        y: mouseY,
      }}
    >
      <motion.svg
        width="100"
        height="100"
        viewBox="-50 -30 100 110"
        className="overflow-visible"
        animate={{
          // Swing pivots from the base of the handle (approx y = 60)
          rotate: isSwinging ? [-25, 35, -25] : -25,
          scale: isSwinging ? [1, 0.9, 1.1, 1] : 1,
        }}
        transition={{
          duration: 0.18,
          ease: "easeInOut",
        }}
        style={{
          transformOrigin: '0px 65px',
        }}
      >
        {/* Shadow */}
        <ellipse cx="0" cy="80" rx="15" ry="4" fill="rgba(0,0,0,0.15)" />

        {/* Handle */}
        {renderHandle()}

        {/* Mallet Head */}
        {renderMalletHead()}

        {/* Impact flash details (only during active swing) */}
        {isSwinging && (
          <g opacity="0.8">
            <line x1="-45" y1="0" x2="-65" y2="-10" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
            <line x1="-50" y1="15" x2="-70" y2="25" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
            <line x1="-52" y1="-15" x2="-72" y2="-20" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </motion.svg>
    </motion.div>
  );
};
