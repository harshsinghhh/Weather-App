const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city');
const errorEl = document.getElementById('error');
const weatherCard = document.getElementById('weather-card');
const locationEl = document.getElementById('location');
const conditionEl = document.getElementById('condition');
const tempEl = document.getElementById('temp');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const updatedEl = document.getElementById('updated');
const iconEl = document.getElementById('weather-icon');

searchForm.addEventListener('submit', event => {
    event.preventDefault();
    loadWeather();
});

async function loadWeather() {
    const city = cityInput.value.trim();
    errorEl.textContent = '';
    weatherCard.classList.add('hidden');

    if (!city) {
        errorEl.textContent = 'Please enter a city name.';
        return;
    }

    try {
        weatherCard.classList.remove('visible');
        setLoadingState();
        const location = await getLocation(city);
        const weather = await getWeatherData(location.latitude, location.longitude, location.timezone);
        displayWeather(location, weather);
    } catch (error) {
        errorEl.textContent = error.message;
    }
}

function setLoadingState() {
    locationEl.textContent = 'Loading...';
    conditionEl.textContent = '';
    tempEl.textContent = '';
    humidityEl.textContent = '';
    windEl.textContent = '';
    updatedEl.textContent = '';
    iconEl.textContent = '⏳';
    weatherCard.classList.remove('hidden');
}

async function getLocation(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Unable to fetch location information. Please try again.');
    }

    const data = await response.json();
    const result = data.results && data.results[0];

    if (!result) {
        throw new Error('City not found. Try another name.');
    }

    return {
        name: `${result.name}${result.admin1 ? ', ' + result.admin1 : ''}${result.country ? ', ' + result.country : ''}`,
        latitude: result.latitude,
        longitude: result.longitude,
        timezone: result.timezone || 'UTC'
    };
}

async function getWeatherData(latitude, longitude, timezone) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m&timezone=${encodeURIComponent(timezone)}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Unable to load weather data. Please try again later.');
    }

    const data = await response.json();
    const current = data.current_weather;
    const humidityIndex = data.hourly.time.indexOf(current.time);

    return {
        temperature: Math.round(current.temperature),
        windSpeed: Math.round(current.windspeed),
        humidity: humidityIndex >= 0 ? data.hourly.relativehumidity_2m[humidityIndex] : null,
        time: current.time,
        weatherCode: current.weathercode
    };
}

function displayWeather(location, weather) {
    locationEl.textContent = location.name;
    conditionEl.textContent = weatherDescription(weather.weatherCode);
    tempEl.textContent = `${weather.temperature}°C`;
    humidityEl.textContent = weather.humidity !== null ? `${weather.humidity}%` : 'N/A';
    windEl.textContent = `${weather.windSpeed} m/s`;
    updatedEl.textContent = formatTime(weather.time);
    iconEl.textContent = weatherIcon(weather.weatherCode);
    weatherCard.classList.remove('hidden');
    weatherCard.classList.add('visible');
    iconEl.classList.add('pop');
    setTimeout(() => iconEl.classList.remove('pop'), 500);
    const metrics = document.querySelectorAll('.metric');
    metrics.forEach(metric => metric.style.animationPlayState = 'running');
}

function weatherDescription(code) {
    const map = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        61: 'Light rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        71: 'Light snow',
        73: 'Snow',
        75: 'Heavy snow',
        80: 'Light showers',
        81: 'Moderate showers',
        82: 'Violent showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with hail',
        99: 'Severe thunderstorm'
    };
    return map[code] || 'Current conditions';
}

function weatherIcon(code) {
    const icons = {
        0: '☀️',
        1: '🌤️',
        2: '⛅',
        3: '☁️',
        45: '🌫️',
        48: '🌫️',
        51: '🌧️',
        53: '🌦️',
        55: '🌧️',
        61: '🌧️',
        63: '🌧️',
        65: '⛈️',
        71: '🌨️',
        73: '🌨️',
        75: '❄️',
        80: '🌦️',
        81: '🌧️',
        82: '⛈️',
        95: '⛈️',
        96: '🌩️',
        99: '🌩️'
    };
    return icons[code] || '☀️';
}

function formatTime(timeString) {
    const date = new Date(timeString);
    return date.toLocaleString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
