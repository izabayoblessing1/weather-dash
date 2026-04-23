// DOM elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const citySpan = document.querySelector('#cityDisplay span');
const dateSpan = document.querySelector('#dateDisplay span');
const temperature = document.getElementById('temperature');
const weatherIconContainer = document.getElementById('weatherIcon');
const weatherDesc = document.getElementById('weatherDescription');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');
const errorBox = document.getElementById('errorBox');
const errorText = document.getElementById('errorText');
const loading = document.getElementById('loadingIndicator');

// Update current date
function updateDate() {
    const now = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    dateSpan.textContent = now.toLocaleDateString(undefined, options);
}
updateDate();

// Show/hide error and loading
function showError(msg) {
    errorText.innerText = msg;
    errorBox.style.display = 'block';
    loading.style.display = 'none';
}

function hideError() {
    errorBox.style.display = 'none';
}

function setLoading(state) {
    if (state) {
        loading.style.display = 'block';
        hideError();
    } else {
        loading.style.display = 'none';
    }
}

// Map weather conditions to FontAwesome icons
function getIconClass(condition) {
    const conditionLower = condition.toLowerCase();
    
    if (conditionLower.includes('sun') || conditionLower.includes('clear')) {
        return 'fas fa-sun';
    } else if (conditionLower.includes('cloud') && conditionLower.includes('part')) {
        return 'fas fa-cloud-sun';
    } else if (conditionLower.includes('cloud')) {
        return 'fas fa-cloud';
    } else if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
        return 'fas fa-cloud-rain';
    } else if (conditionLower.includes('thunder') || conditionLower.includes('storm')) {
        return 'fas fa-cloud-bolt';
    } else if (conditionLower.includes('snow')) {
        return 'fas fa-snowflake';
    } else if (conditionLower.includes('mist') || conditionLower.includes('fog')) {
        return 'fas fa-smog';
    } else if (conditionLower.includes('wind')) {
        return 'fas fa-wind';
    } else {
        return 'fas fa-cloud-sun';
    }
}

// Update UI with weather data
function updateWeatherUI(data) {
    citySpan.textContent = data.city + (data.country ? ', ' + data.country : '');
    temperature.textContent = Math.round(data.temp);
    feelsLike.innerHTML = Math.round(data.feels_like) + ' <span class="unit">°C</span>';
    humidity.innerHTML = data.humidity + ' <span class="unit">%</span>';
    windSpeed.innerHTML = data.wind_speed + ' <span class="unit">km/h</span>';
    pressure.innerHTML = data.pressure + ' <span class="unit">hPa</span>';
    weatherDesc.textContent = data.description;
    
    const iconClass = getIconClass(data.description);
    weatherIconContainer.innerHTML = `<i class="${iconClass}"></i>`;
}

// Fetch weather data from free API
async function fetchWeather(city) {
    if (!city.trim()) {
        showError('Please enter a city name.');
        return;
    }

    setLoading(true);
    hideError();

    try {
        // Using wttr.in - free weather API that doesn't require a key
        // This API returns JSON format
        const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        
        // Check if we got valid data
        if (!data.current_condition || data.current_condition.length === 0) {
            throw new Error('No weather data available');
        }

        // Parse wttr.in data format
        const current = data.current_condition[0];
        const areaInfo = data.nearest_area && data.nearest_area[0];
        
        const weatherData = {
            city: city.charAt(0).toUpperCase() + city.slice(1), // Capitalize first letter
            country: areaInfo?.country?.[0]?.value || '',
            temp: parseInt(current.temp_C) || 0,
            feels_like: parseInt(current.FeelsLikeC) || 0,
            humidity: parseInt(current.humidity) || 0,
            pressure: parseInt(current.pressure) || 0,
            wind_speed: current.windspeedKmph || '0',
            description: current.weatherDesc[0]?.value || 'Unknown'
        };
        
        updateWeatherUI(weatherData);
        setLoading(false);
        hideError();
        
    } catch (err) {
        console.error('Weather fetch error:', err);
        setLoading(false);
        showError('Could not find weather for "' + city + '". Please check the city name.');
    }
}

// Load default city on page load
window.addEventListener('load', () => {
    fetchWeather('London');
});

// Search button click
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    } else {
        showError('Please type a city.');
    }
});

// Press enter in input field
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        searchBtn.click();
    }
});

// Hide error when user starts typing
cityInput.addEventListener('input', () => {
    hideError();
});