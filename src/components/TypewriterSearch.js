'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

/** Example searches, in the words people in the organization use. */
export const searchTerms = ['dashboard keuangan', 'data pelanggan', 'laporan arus kas'];

/** The search bar. `initialQuery` fills it, as on the results page; the placeholder types example searches while it is empty. */
const TypewriterSearch = ({ size = 'large', initialQuery = '' }) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [placeholder, setPlaceholder] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const handleType = () => {
      const i = loopNum % searchTerms.length;
      const fullText = searchTerms[i];

      setPlaceholder(
        isDeleting
          ? fullText.substring(0, placeholder.length - 1)
          : fullText.substring(0, placeholder.length + 1)
      );

      setTypingSpeed(isDeleting ? 50 : 150);

      if (!isDeleting && placeholder === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && placeholder === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [placeholder, isDeleting, loopNum, typingSpeed]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const clear = () => {
    setSearchQuery('');
    inputRef.current?.focus();
  };

  const sizeClasses = {
    large: 'h-14 text-lg',
    medium: 'h-12 text-base'
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full" data-testid="typewriter-search-form">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5 pointer-events-none" />
        <input
          ref={inputRef}
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search datasets and data elements"
          data-testid="search-input"
          className={`w-full ${sizeClasses[size]} pl-12 ${searchQuery ? 'pr-14' : 'pr-4'} border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors [&::-webkit-search-cancel-button]:hidden`}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear search"
            data-testid="search-clear-button"
            className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </form>
  );
};

export default TypewriterSearch;
