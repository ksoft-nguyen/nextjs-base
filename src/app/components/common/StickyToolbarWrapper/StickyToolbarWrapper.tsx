'use client';
import { useEffect, useRef, useState } from 'react';

interface StickyToolbarWrapperProps {
  children: React.ReactNode;
  stickyTop?: number;
}

const StickyToolbarWrapper = ({ children, stickyTop = 132 }: StickyToolbarWrapperProps) => {
  const [isSticky, setIsSticky] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const initialPositionRef = useRef<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (toolbarRef.current) {
        const offsetTop = toolbarRef.current.getBoundingClientRect().top;

        // Store the initial position on first render
        if (initialPositionRef.current === null) {
          initialPositionRef.current = offsetTop;
          return; // Don't set sticky on initial render
        }

        // Only become sticky if we've scrolled past the initial position
        const hasScrolledPastInitialPosition = window.scrollY > 0 && offsetTop <= stickyTop;
        setIsSticky(hasScrolledPastInitialPosition);
      }
    };

    handleScroll(); // Still call this to set up initial position
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, [stickyTop]);

  return (
    <div
      ref={toolbarRef}
      style={{ top: `${stickyTop}px` }}
      className={`sticky z-40 transition-all overflow-hidden duration-300 rounded-lg ${
        isSticky ? 'shadow rounded-none' : ''
      }`}
    >
      {children}
    </div>
  );
};

export default StickyToolbarWrapper;
