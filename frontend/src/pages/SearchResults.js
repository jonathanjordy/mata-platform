import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import TypewriterSearch from '../components/TypewriterSearch';
import DefinitionCell from '../components/DefinitionCell';
import { searchData } from '../data/mockData';
import { Database, FileText } from 'lucide-react';

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';

  useEffect(() => {
    if (query) {
      const filtered = searchData.filter(item => {
        const searchLower = query.toLowerCase();
        return (
          item.name.toLowerCase().includes(searchLower) ||
          item.definition.toLowerCase().includes(searchLower) ||
          item.dataOwner.toLowerCase().includes(searchLower)
        );
      });
      setResults(filtered);
    } else {
      setResults([]);
    }
  }, [query]);

  const handleSearch = (newQuery) => {
    setSearchParams({ q: newQuery });
  };

  const getTypeBadgeClass = (type) => {
    return type === 'Dataset' ? 'badge-dataset' : 'badge-data-element';
  };

  const getIcon = (type) => {
    return type === 'Dataset' ? 
      <Database className="w-4 h-4" /> : 
      <FileText className="w-4 h-4" />;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="search-results-page">
        {/* Search Header */}
        <div className="bg-white border-b border-gray-100 sticky top-16 z-40">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <TypewriterSearch onSearch={handleSearch} size="medium" />
          </div>
        </div>

        {/* Results */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          {query && (
            <div className="mb-6">
              <p className="text-sm text-gray-600" data-testid="results-count">
                {results.length} results for <span className="font-semibold text-[#1A1A1A]">"{query}"</span>
              </p>
            </div>
          )}

          {results.length > 0 ? (
            <div className="space-y-6" data-testid="results-list">
              {results.map((item) => (
                <div
                  key={item.id}
                  data-testid={`result-card-${item.id}`}
                  onClick={() => {
                    if (item.itemType === 'Dataset') {
                      navigate(`/repository/dataset/${item.id}`);
                    } else {
                      navigate(`/repository/element/${item.id}`);
                    }
                  }}
                  className="bg-white border border-gray-100 rounded-lg p-6 hover:border-[#A7D129] transition-all hover-lift cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-gray-50 rounded-lg">
                      {getIcon(item.itemType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-[#1A1A1A] hover:underline hover:decoration-[#A7D129] hover:decoration-2 hover:underline-offset-4 transition-colors">
                          {item.name}
                        </h3>
                        <span className={`badge ${getTypeBadgeClass(item.itemType)}`}>
                          {item.itemType}
                        </span>
                      </div>
                      <div className="mb-3">
                        <DefinitionCell definition={item.definition} maxLength={120} />
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{item.dataOwner}</span>
                        <span>•</span>
                        <span className={`badge badge-c${item.confidentialityLevel.slice(-1)}`}>
                          {item.confidentialityLevel}
                        </span>
                        <span>•</span>
                        <span>Updated {item.lastUpdated}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : query ? (
            <div className="text-center py-12" data-testid="no-results">
              <p className="text-gray-600">No results found for "{query}"</p>
              <p className="text-sm text-gray-500 mt-2">Try different keywords or check spelling</p>
            </div>
          ) : (
            <div className="text-center py-12" data-testid="empty-search">
              <p className="text-gray-600">Enter a search query to find datasets and data elements</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SearchResults;