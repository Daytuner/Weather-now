import React from 'react';
import { WeatherData } from '../types/weather';
import { weatherIcons } from '../types/weather';
import { formatTemperature, formatDateTime } from '../utils/helpers';

interface HourlyForecastProps {
  weather: WeatherData;
  tempUnit: 'C' | 'F';
}

/**
 * HourlyForecast component to display hourly weather forecast
 */
const HourlyForecast: React.FC<HourlyForecastProps> = ({ weather, tempUnit }) => {
  const { hourly } = weather;
  
  if (!hourly) {
    return null;
  }

  // Get next 24 hours
  const next24Hours = hourly.time.slice(0, 24).map((time, index) => ({
    time,
    temperature: hourly.temperature_2m[index],
    weathercode: hourly.weathercode[index],
    precipitation: hourly.precipitation[index],
  }));

  return (
    <div className="weather-card">
      <h3 className="text-xl font-semibold text-white mb-4">24-Hour Forecast</h3>
      <div className="overflow-x-auto">
        <div className="flex gap-3 pb-2">
          {next24Hours.map((hour, index) => (
            <div
              key={index}
              className="flex flex-col items-center min-w-[80px] glass-effect rounded-lg p-3"
            >
              <div className="text-xs text-white text-opacity-70 mb-1">
                {index === 0 ? 'Now' : formatDateTime(hour.time, 'time')}
              </div>
              <div className="text-2xl mb-1">
                {weatherIcons[hour.weathercode] || '🌡️'}
              </div>
              <div className="text-white font-semibold">
                {formatTemperature(hour.temperature, tempUnit)}
              </div>
              {hour.precipitation > 0 && (
                <div className="text-xs text-blue-200 mt-1">
                  {hour.precipitation.toFixed(1)}mm
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HourlyForecast;
