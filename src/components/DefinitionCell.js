'use client';

import { useEffect, useRef, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/**
 * A definition in a table row, cut off with "…" only where its second line is full. One that doesn't fit opens in full
 * on click; one that fits is plain text, so clicking it opens the row.
 */
const DefinitionCell = ({ definition }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef(null);

  // Whether it fits depends on the column's width, so it is measured again whenever that changes
  useEffect(() => {
    const text = textRef.current;
    const observer = new ResizeObserver(() => setIsTruncated(text.scrollHeight > text.clientHeight));
    observer.observe(text);
    return () => observer.disconnect();
  }, [definition, isTruncated]);

  if (!isTruncated) {
    return (
      <div ref={textRef} className="text-sm text-gray-600 line-clamp-2">
        {definition}
      </div>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div
          ref={textRef}
          className="text-sm text-gray-600 line-clamp-2 cursor-pointer hover:text-[#1A1A1A] transition-colors"
          data-testid="definition-cell-trigger"
          onClick={(e) => {
            e.stopPropagation(); // Prevent row click
            setIsOpen(true);
          }}
        >
          {definition}
        </div>
      </PopoverTrigger>
      <PopoverContent 
        className="w-96 p-4 bg-white border border-gray-200 shadow-lg rounded-lg z-50"
        data-testid="definition-popover"
        onClick={(e) => e.stopPropagation()} // Prevent row click when interacting with popover
      >
        <div className="space-y-3">
          <div className="text-sm text-gray-700 leading-relaxed">
            {definition}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
            className="text-xs text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] font-medium transition-colors"
            data-testid="close-definition-button"
          >
            Close
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DefinitionCell;
