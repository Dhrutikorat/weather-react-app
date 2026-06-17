import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const INIT = { city: "", lat: null, lon: null };

const App = () => {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(
    JSON.parse(localStorage.getItem("location")) || INIT
  );
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchWeatherByCity = async (city) => {
    if (!city.trim()) return setMessage("Please enter a city name.");
    setLoading(true);
    setWeather(null);
    setMessage("");

    try {
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
      );
      const geoData = await geoRes.json();

      if (!geoData.length) return setMessage("City not found.");

      const loc = {
        city: geoData[0].name,
        lat: geoData[0].lat,
        lon: geoData[0].lon,
      };
      localStorage.setItem("location", JSON.stringify(loc));
      setLocation(loc);

      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${loc.lat}&lon=${loc.lon}&appid=${API_KEY}&units=metric`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        temperature: weatherData.main.temp,
        humidity: weatherData.main.humidity,
        condition: weatherData.weather[0].main,
        icon: weatherData.weather[0].icon,
      });
    } catch (err) {
      console.error(err);
      setMessage("Error fetching weather data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.city) fetchWeatherByCity(location.city);
  }, []);

  return (
    <main className="container">
      <h2>Weather App</h2>
      <div className="flex">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter city..."
        />
        <button onClick={() => fetchWeatherByCity(query)} disabled={loading}>
          {loading ? "Loading..." : "Search"}
        </button>
      </div>

      {weather && (
        <section className="flex">
          <img
            src={`https://openweathermap.org/img/wn/${weather.icon}.png`}
            alt={weather.condition}
            width={80}
            height={80}
          />
          <div>
            <p><b>City:</b> {location.city}</p>
            <p><b>Temperature:</b> {weather.temperature}°C</p>
            <p><b>Humidity:</b> {weather.humidity}%</p>
            <p><b>Condition:</b> {weather.condition}</p>
          </div>
        </section>
      )}

      {message && <p>{message}</p>}
    </main>
  );
};

export default App;
