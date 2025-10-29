import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import WeatherDisplay from './components/WeatherDisplay';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import { WeatherData, SearchResult } from './types/weather';
import weatherService from './services/weatherService';
import { getWeatherGradient } from './utils/helpers';
import { RefreshCw, Thermometer, Info, AlertCircle } from 'lucide-react';

/**
 * Main App component for Weather Now application
 */
function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<{ name: string; country?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Load weather for a selected location
  const loadWeather = async (lat: number, lon: number, locationName: string, country?: string) => {
    setLoading(true);
    setError(null);

    try {
      const weatherData = await weatherService.getWeatherData(lat, lon);
      setWeather(weatherData);
      setLocation({ name: locationName, country });
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load weather data');
    } finally {
      setLoading(false);
    }
  };

  // Handle location selection from search
  const handleLocationSelect = (selectedLocation: SearchResult) => {
    loadWeather(
      selectedLocation.latitude,
      selectedLocation.longitude,
      selectedLocation.name,
      selectedLocation.country
    );
  };

  // Handle current location
  const handleCurrentLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      const { weather: weatherData, location: locationData } = 
        await weatherService.getCurrentLocationWeather();
      setWeather(weatherData);
      setLocation(locationData);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get current location');
    } finally {
      setLoading(false);
    }
  };

  // Refresh current weather
  const refreshWeather = () => {
    if (weather && location) {
      loadWeather(weather.latitude, weather.longitude, location.name, location.country);
    }
  };

  // Toggle temperature unit
  const toggleTempUnit = () => {
    setTempUnit(prev => prev === 'C' ? 'F' : 'C');
  };

  // Load weather for Bangalore on initial load (user's location)
  useEffect(() => {
    // Default to Bangalore as per user location
    loadWeather(12.9716, 77.5946, 'Bengaluru', 'India');
  }, []);

  // Determine background gradient based on weather
  const bgGradient = weather 
    ? getWeatherGradient(weather.current_weather.weathercode)
    : 'from-blue-400 via-blue-500 to-blue-600';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} transition-all duration-1000 p-4`}>
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <header className="text-center mb-8 pt-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Thermometer className="w-10 h-10" />
            Weather Now
          </h1>
          <p className="text-white text-opacity-90">
            Quick weather check for outdoor enthusiasts
          </p>
        </header>

        {/* Search Bar */}
        <div className="mb-8">
          <SearchBar 
            onLocationSelect={handleLocationSelect}
            onCurrentLocation={handleCurrentLocation}
          />
        </div>

        {/* Controls */}
        {weather && (
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={toggleTempUnit}
              className="glass-effect px-4 py-2 rounded-lg text-white hover:bg-white hover:bg-opacity-20 transition-colors"
            >
              °{tempUnit === 'C' ? 'F' : 'C'}
            </button>
            <button
              onClick={refreshWeather}
              className="glass-effect px-4 py-2 rounded-lg text-white hover:bg-white hover:bg-opacity-20 transition-colors flex items-center gap-2"
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {lastUpdate && (
              <div className="glass-effect px-4 py-2 rounded-lg text-white text-sm flex items-center gap-2">
                <Info className="w-4 h-4" />
                Updated: {lastUpdate.toLocaleTimeString()}
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="spinner mb-4"></div>
            <p className="text-white text-lg">Loading weather data...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="weather-card bg-red-500 bg-opacity-20 border-red-300 max-w-md mx-auto">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-white" />
              <div>
                <h3 className="text-white font-semibold">Error</h3>
                <p className="text-white text-opacity-90">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Weather Content */}
        {weather && location && !loading && (
          <div className="space-y-6 animate-fade-in">
            {/* Current Weather */}
            <WeatherDisplay 
              weather={weather}
              location={location}
              tempUnit={tempUnit}
            />

            {/* Hourly Forecast */}
            <HourlyForecast 
              weather={weather}
              tempUnit={tempUnit}
            />

            {/* Daily Forecast */}
            <DailyForecast 
              weather={weather}
              tempUnit={tempUnit}
            />
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-12 pb-8">
          <p className="text-white text-opacity-70 text-sm">
            Built with React & Open-Meteo API | Perfect for Outdoor Enthusiasts 🏔️
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
