import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

const TypewriterSearch = ({ onSearch, size = 'large' }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [placeholder, setPlaceholder] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);
  const navigate = useNavigate();

  const searchTerms = ['dashboard keuangan', 'data nasabah', 'laporan arus kas'];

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
      if (onSearch) {
        onSearch(searchQuery);
      } else {
        navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      }
    }
  };

  const sizeClasses = {
    large: 'h-14 text-lg',
    medium: 'h-12 text-base'
  };

  return (
    <form onSubmit={handleSubmit} className="w-full" data-testid="typewriter-search-form">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          data-testid="search-input"
          className={`w-full ${sizeClasses[size]} pl-12 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-all`}
        />
        <span className="absolute left-[calc(3rem+${placeholder.length}ch)] top-1/2 transform -translate-y-1/2 text-gray-400 typewriter-cursor">|</span>
      </div>
    </form>
  );
};

export default TypewriterSearch;