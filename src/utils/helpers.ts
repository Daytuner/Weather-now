/**
 * Utility functions for the Weather Now app
 */

/**
 * Format temperature with unit
 * @param temp - Temperature value
 * @param unit - Temperature unit (C or F)
 * @returns Formatted temperature string
 */
export const formatTemperature = (temp: number, unit: 'C' | 'F' = 'C'): string => {
  if (unit === 'F') {
    temp = (temp * 9/5) + 32;
  }
  return `${Math.round(temp)}°${unit}`;
};

/**
 * Format wind speed with unit
 * @param speed - Wind speed in km/h
 * @param unit - Speed unit (kmh or mph)
 * @returns Formatted wind speed string
 */
export const formatWindSpeed = (speed: number, unit: 'kmh' | 'mph' = 'kmh'): string => {
  if (unit === 'mph') {
    speed = speed * 0.621371;
  }
  return `${Math.round(speed)} ${unit === 'kmh' ? 'km/h' : 'mph'}`;
};

/**
 * Get wind direction as text
 * @param degrees - Wind direction in degrees
 * @returns Wind direction as text (e.g., "N", "NE", "E", etc.)
 */
export const getWindDirection = (degrees: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
};

/**
 * Format date and time
 * @param dateString - ISO date string
 * @param format - Format type (time, date, or full)
 * @returns Formatted date/time string
 */
export const formatDateTime = (dateString: string, format: 'time' | 'date' | 'full' = 'full'): string => {
  const date = new Date(dateString);
  
  const options: Intl.DateTimeFormatOptions = format === 'time' 
    ? { hour: '2-digit', minute: '2-digit' }
    : format === 'date'
    ? { weekday: 'short', month: 'short', day: 'numeric' }
    : { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  
  return date.toLocaleString('en-US', options);
};

/**
 * Get background gradient based on weather code
 * @param weatherCode - Weather condition code
 * @returns Tailwind CSS gradient classes
 */
export const getWeatherGradient = (weatherCode: number): string => {
  if (weatherCode === 0 || weatherCode === 1) {
    // Clear/Sunny
    return 'from-yellow-400 via-orange-400 to-orange-500';
  } else if (weatherCode === 2 || weatherCode === 3) {
    // Partly cloudy/Overcast
    return 'from-gray-400 via-blue-400 to-blue-500';
  } else if ([45, 48].includes(weatherCode)) {
    // Foggy
    return 'from-gray-300 via-gray-400 to-gray-500';
  } else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) {
    // Rainy
    return 'from-gray-500 via-blue-500 to-blue-600';
  } else if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
    // Snowy
    return 'from-blue-200 via-gray-200 to-white';
  } else if ([95, 96, 99].includes(weatherCode)) {
    // Thunderstorm
    return 'from-gray-700 via-purple-600 to-purple-700';
  }
  // Default gradient
  return 'from-blue-400 via-blue-500 to-blue-600';
};

/**
 * Debounce function for search input
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Calculate feels like temperature
 * @param temp - Actual temperature in Celsius
 * @param humidity - Relative humidity percentage
 * @param windSpeed - Wind speed in km/h
 * @returns Feels like temperature
 */
export const calculateFeelsLike = (temp: number, humidity: number, windSpeed: number): number => {
  // Simple wind chill calculation for cold temperatures
  if (temp < 10) {
    const windChill = 13.12 + 0.6215 * temp - 11.37 * Math.pow(windSpeed, 0.16) + 
                      0.3965 * temp * Math.pow(windSpeed, 0.16);
    return Math.round(windChill);
  }
  
  // Heat index for warm temperatures
  if (temp >= 27) {
    const heatIndex = -8.78469475556 + 1.61139411 * temp + 2.33854883889 * humidity +
                      -0.14611605 * temp * humidity + -0.012308094 * Math.pow(temp, 2) +
                      -0.0164248277778 * Math.pow(humidity, 2) + 0.002211732 * Math.pow(temp, 2) * humidity +
                      0.00072546 * temp * Math.pow(humidity, 2) + -0.000003582 * Math.pow(temp, 2) * Math.pow(humidity, 2);
    return Math.round(heatIndex);
  }
  
  return Math.round(temp);
};

/**
 * Get UV index description
 * @param uvIndex - UV index value
 * @returns Description and safety advice
 */
export const getUVIndexInfo = (uvIndex: number): { level: string; advice: string } => {
  if (uvIndex <= 2) {
    return { level: 'Low', advice: 'No protection required' };
  } else if (uvIndex <= 5) {
    return { level: 'Moderate', advice: 'Protection required' };
  } else if (uvIndex <= 7) {
    return { level: 'High', advice: 'Protection essential' };
  } else if (uvIndex <= 10) {
    return { level: 'Very High', advice: 'Extra protection needed' };
  } else {
    return { level: 'Extreme', advice: 'Stay indoors' };
  }
};
