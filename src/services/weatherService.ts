import axios from 'axios';
import { WeatherData, SearchResult } from '../types/weather';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Service class to handle all weather-related API calls
 */
class WeatherService {
  /**
   * Search for cities by name using the Open-Meteo Geocoding API
   * @param query - The city name to search for
   * @returns Array of search results
   */
  async searchCities(query: string): Promise<SearchResult[]> {
    try {
      const response = await axios.get(GEOCODING_API_URL, {
        params: {
          name: query,
          count: 10,
          language: 'en',
          format: 'json'
        }
      });

      return response.data.results || [];
    } catch (error) {
      console.error('Error searching cities:', error);
      throw new Error('Failed to search cities. Please try again.');
    }
  }

  /**
   * Get current weather data for a specific location
   * @param latitude - Latitude of the location
   * @param longitude - Longitude of the location
   * @returns Weather data including current conditions and forecast
   */
  async getWeatherData(latitude: number, longitude: number): Promise<WeatherData> {
    try {
      const response = await axios.get(WEATHER_API_URL, {
        params: {
          latitude,
          longitude,
          current_weather: true,
          hourly: 'temperature_2m,relativehumidity_2m,precipitation,weathercode,windspeed_10m,winddirection_10m',
          daily: 'weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum',
          timezone: 'auto',
          forecast_days: 7
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      throw new Error('Failed to fetch weather data. Please try again.');
    }
  }

  /**
   * Get weather data for current location using browser's geolocation
   * @returns Weather data for user's current location
   */
  async getCurrentLocationWeather(): Promise<{
    weather: WeatherData;
    location: { name: string; country?: string };
  }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            
            // Get weather data
            const weather = await this.getWeatherData(latitude, longitude);
            
            // Try to reverse geocode to get location name
            const locationResponse = await axios.get(
              `https://nominatim.openstreetmap.org/reverse`,
              {
                params: {
                  lat: latitude,
                  lon: longitude,
                  format: 'json'
                },
                headers: {
                  'User-Agent': 'WeatherNow/1.0'
                }
              }
            );

            const locationData = locationResponse.data;
            const location = {
              name: locationData.address?.city || 
                    locationData.address?.town || 
                    locationData.address?.village ||
                    'Current Location',
              country: locationData.address?.country
            };

            resolve({ weather, location });
          } catch (error) {
            reject(new Error('Failed to get weather for current location'));
          }
        },
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(new Error('Location permission denied'));
              break;
            case error.POSITION_UNAVAILABLE:
              reject(new Error('Location information unavailable'));
              break;
            case error.TIMEOUT:
              reject(new Error('Location request timed out'));
              break;
            default:
              reject(new Error('An unknown error occurred'));
              break;
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  }
}

export default new WeatherService();
