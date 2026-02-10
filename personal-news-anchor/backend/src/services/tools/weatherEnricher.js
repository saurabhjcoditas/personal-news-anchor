/**
 * Weather Enricher Tool — Mock weather data for broadcasts
 * Phase 3 Day 5: Tools & Fact Checking
 */

// Mock weather data for various cities
const MOCK_WEATHER = {
  'new york': { temp: 45, condition: 'Partly Cloudy', humidity: 55, wind: '12 mph NW' },
  'los angeles': { temp: 72, condition: 'Sunny', humidity: 30, wind: '5 mph W' },
  'chicago': { temp: 38, condition: 'Overcast', humidity: 65, wind: '18 mph NE' },
  'london': { temp: 50, condition: 'Light Rain', humidity: 80, wind: '10 mph SW' },
  'tokyo': { temp: 55, condition: 'Clear', humidity: 45, wind: '8 mph E' },
  'mumbai': { temp: 85, condition: 'Humid', humidity: 75, wind: '6 mph S' },
  'sydney': { temp: 78, condition: 'Sunny', humidity: 40, wind: '14 mph SE' },
  'default': { temp: 65, condition: 'Fair', humidity: 50, wind: '7 mph' },
};

/**
 * Get mock weather data for a city
 * In production, this would call a real weather API
 */
async function getWeather(city) {
  await new Promise(resolve => setTimeout(resolve, 50));

  const cityKey = city.toLowerCase();
  const weather = MOCK_WEATHER[cityKey] || MOCK_WEATHER['default'];

  return {
    city,
    ...weather,
    forecast: `Currently ${weather.condition} at ${weather.temp}°F with ${weather.humidity}% humidity.`,
    broadcast_snippet: `And a quick look at the weather — it's ${weather.condition.toLowerCase()} in ${city} today, with temperatures around ${weather.temp} degrees Fahrenheit.`,
  };
}

/**
 * Generate weather segment for broadcast
 */
async function generateWeatherSegment(cities) {
  const weatherData = await Promise.all(cities.map(getWeather));

  const segment = weatherData.map(w => w.broadcast_snippet).join(' ');

  return {
    cities: weatherData,
    broadcast_segment: segment,
  };
}

module.exports = { getWeather, generateWeatherSegment };





