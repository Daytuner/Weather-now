import React from 'react';
import { WeatherData } from '../types/weather';
import { weatherIcons, weatherDescriptions } from '../types/weather';
import { formatTemperature, formatDateTime } from '../utils/helpers';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface DailyForecastProps {
  weather: WeatherData;
  tempUnit: 'C' | 'F';
}

/**
 * DailyForecast component to display 7-day weather forecast
 */
const DailyForecast: React.FC<DailyForecastProps> = ({ weather, tempUnit }) => {
  const { daily } = weather;
  
  if (!daily) {
    return null;
  }

  // Get 7-day forecast
  const weekForecast = daily.time.slice(0, 7).map((time, index) => ({
    time,
    weathercode: daily.weathercode[index],
    tempMax: daily.temperature_2m_max[index],
    tempMin: daily.temperature_2m_min[index],
    precipitation: daily.precipitation_sum[index],
  }));

  return (
    <div className="weather-card">
      <h3 className="text-xl font-semibold text-white mb-4">7-Day Forecast</h3>
      <div className="space-y-3">
        {weekForecast.map((day, index) => (
          <div
            key={index}
            className="glass-effect rounded-lg p-4 flex items-center justify-between hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="text-3xl">
                {weatherIcons[day.weathercode] || '🌡️'}
              </div>
              <div>
                <div className="text-white font-medium">
                  {index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : formatDateTime(day.time, 'date')}
                </div>
                <div className="text-white text-opacity-70 text-sm">
                  {weatherDescriptions[day.weathercode] || 'Unknown'}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {day.precipitation > 0 && (
                <div className="text-blue-200 text-sm">
                  💧 {day.precipitation.toFixed(1)}mm
                </div>
              )}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-orange-300" />
                  <span className="text-white font-semibold">
                    {formatTemperature(day.tempMax, tempUnit)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingDown className="w-4 h-4 text-blue-300" />
                  <span className="text-white text-opacity-70">
                    {formatTemperature(day.tempMin, tempUnit)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DailyForecast;
