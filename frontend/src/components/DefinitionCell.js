'use client';

import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const DefinitionCell = ({ definition, maxLength = 60 }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isTruncated = definition.length > maxLength;
  const displayText = isTruncated ? definition.substring(0, maxLength) + '...' : definition;

  if (!isTruncated) {
    return <div className="text-sm text-gray-600">{definition}</div>;
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div 
          className="text-sm text-gray-600 cursor-pointer hover:text-[#1A1A1A] transition-colors"
          data-testid="definition-cell-trigger"
          onClick={(e) => {
            e.stopPropagation(); // Prevent row click
            setIsOpen(true);
          }}
        >
          {displayText}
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
