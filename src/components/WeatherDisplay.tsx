import React from 'react';
import { Wind, Droplets, Eye, Gauge, Thermometer, Navigation, MapPin } from 'lucide-react';
import { WeatherData } from '../types/weather';
import { weatherDescriptions, weatherIcons } from '../types/weather';
import { 
  formatTemperature, 
  formatWindSpeed, 
  getWindDirection,
  formatDateTime,
  calculateFeelsLike 
} from '../utils/helpers';

interface WeatherDisplayProps {
  weather: WeatherData;
  location: {
    name: string;
    country?: string;
  };
  tempUnit: 'C' | 'F';
}

/**
 * WeatherDisplay component to show current weather conditions
 */
const WeatherDisplay: React.FC<WeatherDisplayProps> = ({ weather, location, tempUnit }) => {
  const { current_weather, hourly } = weather;
  
  // Get current hour index for additional data
  const currentHour = new Date().getHours();
  const humidity = hourly?.relativehumidity_2m?.[currentHour] || 0;
  const precipitation = hourly?.precipitation?.[currentHour] || 0;
  
  // Calculate feels like temperature
  const feelsLike = calculateFeelsLike(
    current_weather.temperature,
    humidity,
    current_weather.windspeed
  );

  return (
    <div className="weather-card animate-fade-in">
      {/* Location Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-1">
          {location.name}
        </h2>
        {location.country && (
          <p className="text-white text-opacity-80">
            {location.country}
          </p>
        )}
        <p className="text-sm text-white text-opacity-70 mt-2">
          {formatDateTime(current_weather.time)}
        </p>
      </div>

      {/* Main Weather Display */}
      <div className="flex flex-col items-center mb-8">
        <div className="text-8xl mb-4 float-animation">
          {weatherIcons[current_weather.weathercode] || '🌡️'}
        </div>
        <div className="text-5xl font-bold text-white mb-2">
          {formatTemperature(current_weather.temperature, tempUnit)}
        </div>
        <div className="text-xl text-white text-opacity-90 mb-1">
          {weatherDescriptions[current_weather.weathercode] || 'Unknown'}
        </div>
        <div className="text-white text-opacity-80 flex items-center gap-2">
          <Thermometer className="w-4 h-4" />
          Feels like {formatTemperature(feelsLike, tempUnit)}
        </div>
      </div>

      {/* Weather Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {/* Wind */}
        <div className="glass-effect rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wind className="w-5 h-5 text-white text-opacity-80" />
            <span className="text-white text-opacity-80 text-sm">Wind</span>
          </div>
          <div className="text-white font-semibold">
            {formatWindSpeed(current_weather.windspeed, tempUnit === 'F' ? 'mph' : 'kmh')}
          </div>
          <div className="flex items-center gap-1 text-white text-opacity-70 text-sm mt-1">
            <Navigation 
              className="w-3 h-3" 
              style={{ transform: `rotate(${current_weather.winddirection}deg)` }}
            />
            {getWindDirection(current_weather.winddirection)}
          </div>
        </div>

        {/* Humidity */}
        <div className="glass-effect rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-5 h-5 text-white text-opacity-80" />
            <span className="text-white text-opacity-80 text-sm">Humidity</span>
          </div>
          <div className="text-white font-semibold">
            {humidity}%
          </div>
          <div className="text-white text-opacity-70 text-sm mt-1">
            {humidity > 70 ? 'High' : humidity > 40 ? 'Moderate' : 'Low'}
          </div>
        </div>

        {/* Precipitation */}
        <div className="glass-effect rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-5 h-5 text-white text-opacity-80" />
            <span className="text-white text-opacity-80 text-sm">Precipitation</span>
          </div>
          <div className="text-white font-semibold">
            {precipitation.toFixed(1)} mm
          </div>
          <div className="text-white text-opacity-70 text-sm mt-1">
            {precipitation > 0 ? 'Active' : 'None'}
          </div>
        </div>

        {/* Pressure (mock data as API doesn't provide it) */}
        <div className="glass-effect rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Gauge className="w-5 h-5 text-white text-opacity-80" />
            <span className="text-white text-opacity-80 text-sm">Pressure</span>
          </div>
          <div className="text-white font-semibold">
            1013 hPa
          </div>
          <div className="text-white text-opacity-70 text-sm mt-1">
            Normal
          </div>
        </div>

        {/* Visibility (mock data) */}
        <div className="glass-effect rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-5 h-5 text-white text-opacity-80" />
            <span className="text-white text-opacity-80 text-sm">Visibility</span>
          </div>
          <div className="text-white font-semibold">
            10 km
          </div>
          <div className="text-white text-opacity-70 text-sm mt-1">
            Clear
          </div>
        </div>

        {/* Coordinates */}
        <div className="glass-effect rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-white text-opacity-80" />
            <span className="text-white text-opacity-80 text-sm">Location</span>
          </div>
          <div className="text-white font-semibold text-sm">
            {weather.latitude.toFixed(2)}°, {weather.longitude.toFixed(2)}°
          </div>
          <div className="text-white text-opacity-70 text-xs mt-1">
            Lat, Lon
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherDisplay;
