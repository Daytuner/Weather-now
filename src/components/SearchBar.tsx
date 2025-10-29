import React, { useState, useCallback, useEffect } from 'react';
import { Search, MapPin, X } from 'lucide-react';
import { SearchResult } from '../types/weather';
import weatherService from '../services/weatherService';
import { debounce } from '../utils/helpers';

interface SearchBarProps {
  onLocationSelect: (location: SearchResult) => void;
  onCurrentLocation: () => void;
}

/**
 * SearchBar component for searching cities and selecting current location
 */
const SearchBar: React.FC<SearchBarProps> = ({ onLocationSelect, onCurrentLocation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string) => {
      if (query.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      setError(null);

      try {
        const results = await weatherService.searchCities(query);
        setSearchResults(results);
        setShowResults(true);
      } catch (err) {
        setError('Failed to search cities');
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300),
    []
  );

  // Handle search input change
  useEffect(() => {
    if (searchQuery) {
      debouncedSearch(searchQuery);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [searchQuery, debouncedSearch]);

  // Handle location selection
  const handleLocationSelect = (location: SearchResult) => {
    onLocationSelect(location);
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
    setError(null);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for any city..."
            className="input-field pr-10"
            aria-label="Search for a city"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {isSearching && (
              <div className="spinner w-5 h-5 border-2"></div>
            )}
            {searchQuery && !isSearching && (
              <button
                onClick={handleClearSearch}
                className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                aria-label="Clear search"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            )}
            {!searchQuery && !isSearching && (
              <Search className="w-5 h-5 text-gray-500" />
            )}
          </div>
        </div>
        
        <button
          onClick={onCurrentLocation}
          className="btn-primary flex items-center gap-2"
          title="Use current location"
        >
          <MapPin className="w-5 h-5" />
          <span className="hidden sm:inline">Current Location</span>
        </button>
      </div>

      {/* Search Results Dropdown */}
      {showResults && searchResults.length > 0 && (
        <div className="absolute w-full mt-2 bg-white rounded-lg shadow-lg overflow-hidden z-50 animate-slide-up">
          <ul className="max-h-64 overflow-y-auto">
            {searchResults.map((result) => (
              <li key={result.id}>
                <button
                  onClick={() => handleLocationSelect(result)}
                  className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="font-medium text-gray-800">
                      {result.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {result.admin1 && `${result.admin1}, `}{result.country}
                    </div>
                  </div>
                  <MapPin className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute w-full mt-2 p-3 bg-red-100 text-red-700 rounded-lg animate-slide-up">
          {error}
        </div>
      )}

      {/* No Results Message */}
      {showResults && searchResults.length === 0 && searchQuery.length >= 2 && !isSearching && (
        <div className="absolute w-full mt-2 p-3 bg-gray-100 text-gray-700 rounded-lg animate-slide-up">
          No cities found for "{searchQuery}"
        </div>
      )}
    </div>
  );
};

export default SearchBar;
