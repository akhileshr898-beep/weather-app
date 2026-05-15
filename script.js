const apiKey = "ad4a4c6b420259bf83f508c056ba562c";

// UI elements
const weatherResult = document.getElementById("weatherResult");
const errorMessage = document.getElementById("errorMessage");

// 🌙 DARK MODE TOGGLE
function toggleDarkMode() {
    document.body.classList.toggle("dark");
}

// 🌍 AUTO LOAD WEATHER ON START (GPS)
window.addEventListener("load", () => {
    getWeatherByLocation();
});

// 🌍 CITY SEARCH
async function getWeatherByCity() {
    const city = document.getElementById("cityInput").value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    fetchWeather(url);
}

// 📍 GPS WEATHER
function getWeatherByLocation() {
    if (!navigator.geolocation) {
        showError("Geolocation not supported.");
        return;
    }

    showLoading(true);

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

            fetchWeather(url);
            fetchForecast(lat, lon);
        },
        () => {
            showLoading(false);
            showError("Location access denied.");
        }
    );
}

// 🌦 FETCH CURRENT WEATHER
async function fetchWeather(url) {
    try {
        showLoading(true);
        errorMessage.textContent = "";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City not found or API issue.");
        }

        const data = await response.json();
        displayWeather(data);

    } catch (err) {
        showError(err.message);
    } finally {
        showLoading(false);
    }
}

// 📅 5-DAY FORECAST
async function fetchForecast(lat, lon) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

        const res = await fetch(url);
        const data = await res.json();

        displayForecast(data);

    } catch (err) {
        console.log("Forecast error:", err);
    }
}

// 📊 CURRENT WEATHER UI
function displayWeather(data) {
    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("description").textContent =
        data.weather[0].description;

    document.getElementById("temperature").textContent =
        Math.round(data.main.temp);

    document.getElementById("feelsLike").textContent =
        Math.round(data.main.feels_like);

    document.getElementById("humidity").textContent =
        data.main.humidity;

    document.getElementById("wind").textContent =
        data.wind.speed;

    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    weatherResult.classList.remove("hidden");
}

// 📅 FORECAST UI (simple 5-day)
function displayForecast(data) {
    const container = document.getElementById("forecast");
    container.innerHTML = "";

    // pick one forecast per day
    const daily = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    daily.slice(0, 5).forEach(day => {
        const div = document.createElement("div");
        div.className = "forecast-card";

        div.innerHTML = `
            <p>${new Date(day.dt_txt).toDateString().slice(0, 10)}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
            <p>${Math.round(day.main.temp)}°C</p>
        `;

        container.appendChild(div);
    });
}

// ⏳ LOADING
function showLoading(state) {
    const loader = document.getElementById("loading");

    if (!loader) return;

    loader.style.display = state ? "block" : "none";
}

// ❌ ERROR
function showError(message) {
    errorMessage.textContent = message;
}