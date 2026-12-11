import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = ({ items }) => {
  const truncateText = (text, maxLength = 30) => {
    if (text.length <= maxLength) return text;
    return '...' + text.slice(-(maxLength - 3));
  };

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6" data-testid="breadcrumbs">
      <Link 
        to="/" 
        className="hover:underline hover:decoration-[#A7D129] hover:decoration-2 hover:underline-offset-4 transition-colors flex items-center"
        data-testid="breadcrumb-home"
      >
        <Home className="w-4 h-4" />
      </Link>
      
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="w-4 h-4 text-gray-500" />
          {item.href ? (
            <Link
              to={item.href}
              className="hover:underline hover:decoration-[#A7D129] hover:decoration-2 hover:underline-offset-4 transition-colors"
              data-testid={`breadcrumb-${index}`}
            >
              {truncateText(item.label)}
            </Link>
          ) : (
            <span 
              className="text-gray-900 font-medium"
              data-testid={`breadcrumb-${index}`}
            >
              {truncateText(item.label)}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
