
import { useState } from 'react'
import './App.css'

function getWeather(code) {
  if (code === 0) return 'Clear Sky'
  if ([1, 2].includes(code)) return 'Partly Cloudy'
  if (code === 3) return 'Overcast'
  if ([45, 48].includes(code)) return 'Foggy'
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Rainy'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snowy'
  if ([95, 96, 99].includes(code)) return 'Thunderstorm'
  return 'Cloudy'
}

function getIcon(code) {
  if (code === 0) return '☀️'
  if ([1, 2].includes(code)) return '🌤️'
  if (code === 3) return '☁️'
  if ([45, 48].includes(code)) return '🌫️'
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧️'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️'
  if ([95, 96, 99].includes(code)) return '⛈️'
  return '🌥️'
}

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function searchWeather(searchCity = city) {
    if (!searchCity.trim()) {
      setError('Please enter a city name.')
      return
    }

    setLoading(true)
    setError('')
    setWeather(null)

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchCity)}&count=1&language=en&format=json`
      )

      if (!geoResponse.ok) throw new Error('Unable to find location.')

      const geoData = await geoResponse.json()

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found. Please try another city.')
      }

      const place = geoData.results[0]

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
      )

      if (!weatherResponse.ok) throw new Error('Unable to fetch weather.')

      const data = await weatherResponse.json()

      setWeather({
        name: place.name,
        country: place.country,
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
        rain: data.current.precipitation,
        code: data.current.weather_code,
      })

      setForecast(data.daily.time.map((date, index) => ({
        date,
        code: data.daily.weather_code[index],
        max: Math.round(data.daily.temperature_2m_max[index]),
        min: Math.round(data.daily.temperature_2m_min[index]),
      })))
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">☀ Weatherly</div>
        <span className="live-label">● LIVE WEATHER</span>
      </header>

      <section className="hero">
        <p className="eyebrow">WEATHER AT A GLANCE</p>
        <h1>Explore the weather<br />around you.</h1>
        <p className="subtitle">Find current conditions and forecasts for any city.</p>

        <form className="search-box" onSubmit={(e) => {
          e.preventDefault()
          searchWeather()
        }}>
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search a city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search →'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      {loading && <p className="loading">Getting the latest weather...</p>}

      {weather && !loading && (
        <section className="weather-content">
          <div className="current-card">
            <div className="current-info">
              <p className="eyebrow">CURRENT WEATHER</p>
              <h2>{weather.name}, {weather.country}</h2>
              <p className="condition">{getWeather(weather.code)}</p>
              <div className="temperature">
                {weather.temperature}°
                <span>C</span>
              </div>
              <p className="feels">Feels like {weather.feelsLike}°C</p>
            </div>
            <div className="weather-icon">{getIcon(weather.code)}</div>
          </div>

          <h3 className="section-title">Today's Highlights</h3>

          <div className="highlights">
            <div className="highlight-card">
              <span>💧</span>
              <p>Humidity</p>
              <strong>{weather.humidity}%</strong>
            </div>
            <div className="highlight-card">
              <span>💨</span>
              <p>Wind speed</p>
              <strong>{weather.wind} km/h</strong>
            </div>
            <div className="highlight-card">
              <span>🌡️</span>
              <p>Feels like</p>
              <strong>{weather.feelsLike}°C</strong>
            </div>
            <div className="highlight-card">
              <span>🌧️</span>
              <p>Precipitation</p>
              <strong>{weather.rain} mm</strong>
            </div>
          </div>

          <h3 className="section-title">5-Day Forecast</h3>

          <div className="forecast">
            {forecast.map((day) => (
              <div className="forecast-card" key={day.date}>
                <p>{new Date(day.date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' })}</p>
                <span>{getIcon(day.code)}</span>
                <strong>{day.max}°</strong>
                <small>{day.min}°</small>
                <small>{getWeather(day.code)}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      {!weather && !loading && !error && (
        <div className="empty-state">
          <span>🌍</span>
          <h3>Your city's weather, all in one place.</h3>
          <p>Search for a city to discover its current weather.</p>
        </div>
      )}

      <footer>Weatherly · Weather data powered by Open-Meteo</footer>
    </main>
  )
}

export default App
