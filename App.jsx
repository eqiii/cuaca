import { useState, useEffect } from "react";

// 🔹 Hook untuk fetch data
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    setLoading(true);
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal fetch");
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading, error };
}

// 🔹 Hook untuk localStorage
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// 🔹 Hook toggle (misal °C ↔ °F)
function useToggle(initial = true) {
  const [state, setState] = useState(initial);
  const toggle = () => setState((s) => !s);
  return [state, toggle];
}

// 🔹 Hook window size
function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
}

// 🔹 App Utama
export default function App() {
  const [city, setCity] = useLocalStorage("city", "Jakarta");
  const [query, setQuery] = useState(city);
  const [isCelsius, toggleUnit] = useToggle(true);
  const { width } = useWindowSize();

  // Step 1: Fetch koordinat dari geocoding API
  const { data: geoData } = useFetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
  );

  // Step 2: Ambil latitude & longitude
  const lat = geoData?.results?.[0]?.latitude;
  const lon = geoData?.results?.[0]?.longitude;

  // Step 3: Fetch cuaca pakai lat lon
  const { data: weatherData, loading, error } = useFetch(
    lat && lon
      ? `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=${isCelsius ? "celsius" : "fahrenheit"}&timezone=auto`
      : null
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setCity(query);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🌤️ Aplikasi Cuaca</h1>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kota..."
          style={styles.input}
        />
        <button type="submit" style={styles.button}>
          Cari
        </button>
      </form>

      <button onClick={toggleUnit} style={styles.toggle}>
        Ubah ke {isCelsius ? "°F" : "°C"}
      </button>

      {loading && <p>⏳ Memuat cuaca...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {weatherData?.current_weather && (
        <div style={styles.card}>
          <h2>{city}</h2>
          <p>
            Suhu: {weatherData.current_weather.temperature}°
            {isCelsius ? "C" : "F"}
          </p>
          <p>Kecepatan Angin: {weatherData.current_weather.windspeed} km/h</p>
        </div>
      )}

      <footer style={{ marginTop: 20, fontSize: 14, color: "#555" }}>
        Tampilan: {width < 600 ? "📱 Mobile" : "🖥️ Desktop"}
      </footer>
    </div>
  );
}

// 🔹 CSS sederhana (inline biar gampang)
const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    padding: "20px",
    maxWidth: "400px",
    margin: "auto",
    textAlign: "center",
  },
  title: { marginBottom: "10px" },
  form: { display: "flex", gap: "10px", marginBottom: "10px" },
  input: { flex: 1, padding: "8px" },
  button: { padding: "8px 12px", cursor: "pointer" },
  toggle: {
    padding: "6px 10px",
    marginBottom: "15px",
    cursor: "pointer",
    background: "#444",
    color: "white",
    border: "none",
    borderRadius: "5px",
  },
  card: {
    background: "#f0f0f0",
    padding: "15px",
    borderRadius: "8px",
    marginTop: "10px",
  },
};
