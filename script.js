// ============================================
// WEATHER APP - Modern JavaScript Project
// ============================================

console.log('🌤️ Weather App Loaded!');

// ============================================
// API CONFIGURATION
// ============================================

// ⚠️ IMPORTANT: Replace 'YOUR_API_KEY_HERE' with your actual API key
// Get free API key from: https://openweathermap.org/api
const API_KEY = '9cabec1b9b1dc99fb2526a536ebe83ca';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ============================================
// STATE MANAGEMENT
// ============================================

let currentUnit = 'metric'; // 'metric' for Celsius, 'imperial' for Fahrenheit
let currentWeatherData = null;

// ============================================
// DOM ELEMENTS
// ============================================

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const weatherDisplay = document.getElementById('weatherDisplay');
const instructions = document.getElementById('instructions');

// Weather info elements
const cityName = document.getElementById('cityName');
const country = document.getElementById('country');
const dateEl = document.getElementById('date');
const weatherIcon = document.getElementById('weatherIcon');
const temp = document.getElementById('temp');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');
const forecastContainer = document.getElementById('forecast');

// Unit toggle buttons
const celsiusBtn = document.getElementById('celsiusBtn');
const fahrenheitBtn = document.getElementById('fahrenheitBtn');

// ============================================
// EVENT LISTENERS
// ============================================

searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) {
    getWeatherByCity(city);
  } else {
    showError('Please enter a city name');
  }
});

cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    searchBtn.click();
  }
});

locationBtn.addEventListener('click', getWeatherByLocation);

celsiusBtn.addEventListener('click', () => {
  if (currentUnit !== 'metric') {
    currentUnit = 'metric';
    updateUnitButtons();
    if (currentWeatherData) {
      displayWeatherData(currentWeatherData);
    }
  }
});

fahrenheitBtn.addEventListener('click', () => {
  if (currentUnit !== 'imperial') {
    currentUnit = 'imperial';
    updateUnitButtons();
    if (currentWeatherData) {
      displayWeatherData(currentWeatherData);
    }
  }
});

// ============================================
// API FUNCTIONS
// ============================================

// Get weather by city name
async function getWeatherByCity(city) {
  try {
    showLoading();
    
    // Check if API key is set
    if (API_KEY === 'YOUR_API_KEY_HERE') {
      throw new Error('Please add your API key in script.js');
    }
    
    // Fetch current weather
    const weatherUrl = `${API_BASE_URL}/weather?q=${city}&units=${currentUnit}&appid=${API_KEY}`;
    const weatherResponse = await fetch(weatherUrl);
    
    if (!weatherResponse.ok) {
      if (weatherResponse.status === 404) {
        throw new Error('City not found. Please check spelling.');
      } else if (weatherResponse.status === 401) {
        throw new Error('Invalid API key. Please check your key.');
      } else {
        throw new Error('Failed to fetch weather data');
      }
    }
    
    const weatherData = await weatherResponse.json();
    
    // Fetch 5-day forecast
    const forecastUrl = `${API_BASE_URL}/forecast?q=${city}&units=${currentUnit}&appid=${API_KEY}`;
    const forecastResponse = await fetch(forecastUrl);
    const forecastData = await forecastResponse.json();
    
    // Store and display data
    currentWeatherData = { weather: weatherData, forecast: forecastData };
    displayWeatherData(currentWeatherData);
    
    console.log('✅ Weather data loaded:', weatherData);
    
  } catch (err) {
    console.error('❌ Error:', err);
    showError(err.message);
  }
}

// Get weather by geolocation
function getWeatherByLocation() {
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by your browser');
    return;
  }
  
  showLoading();
  
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      
      try {
        // Check if API key is set
        if (API_KEY === 'YOUR_API_KEY_HERE') {
          throw new Error('Please add your API key in script.js');
        }
        
        // Fetch weather by coordinates
        const weatherUrl = `${API_BASE_URL}/weather?lat=${latitude}&lon=${longitude}&units=${currentUnit}&appid=${API_KEY}`;
        const weatherResponse = await fetch(weatherUrl);
        
        if (!weatherResponse.ok) {
          throw new Error('Failed to fetch weather data');
        }
        
        const weatherData = await weatherResponse.json();
        
        // Fetch forecast by coordinates
        const forecastUrl = `${API_BASE_URL}/forecast?lat=${latitude}&lon=${longitude}&units=${currentUnit}&appid=${API_KEY}`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        
        // Store and display data
        currentWeatherData = { weather: weatherData, forecast: forecastData };
        displayWeatherData(currentWeatherData);
        
        console.log('✅ Location weather loaded:', weatherData);
        
      } catch (err) {
        console.error('❌ Error:', err);
        showError(err.message);
      }
    },
    (err) => {
      console.error('❌ Geolocation error:', err);
      showError('Unable to get your location. Please enter city manually.');
    }
  );
}

// ============================================
// DISPLAY FUNCTIONS
// ============================================

// Display weather data
function displayWeatherData(data) {
  const { weather, forecast } = data;
  
  // Update location info
  cityName.textContent = weather.name;
  country.textContent = weather.sys.country;
  dateEl.textContent = formatDate(new Date());
  
  // Update weather icon and description
  const iconCode = weather.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = weather.weather[0].description;
  description.textContent = weather.weather[0].description;
  
  // Update temperature
  temp.textContent = Math.round(weather.main.temp);
  
  // Update weather details
  humidity.textContent = `${weather.main.humidity}%`;
  windSpeed.textContent = `${Math.round(weather.wind.speed)} ${currentUnit === 'metric' ? 'km/h' : 'mph'}`;
  feelsLike.textContent = `${Math.round(weather.main.feels_like)}°${currentUnit === 'metric' ? 'C' : 'F'}`;
  pressure.textContent = `${weather.main.pressure} hPa`;
  
  // Update unit display
  document.querySelectorAll('.temp-unit').forEach(el => {
    el.textContent = `°${currentUnit === 'metric' ? 'C' : 'F'}`;
  });
  
  // Display forecast
  displayForecast(forecast);
  
  // Show weather display, hide others
  hideLoading();
  hideError();
  hideInstructions();
  weatherDisplay.classList.remove('hidden');
}

// Display 5-day forecast
function displayForecast(forecastData) {
  forecastContainer.innerHTML = '';
  
  // Get one forecast per day (at 12:00)
  const dailyForecasts = forecastData.list.filter(item => 
    item.dt_txt.includes('12:00:00')
  ).slice(0, 5);
  
  dailyForecasts.forEach(day => {
    const forecastItem = document.createElement('div');
    forecastItem.className = 'forecast-item';
    
    const date = new Date(day.dt * 1000);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    
    const iconCode = day.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}.png`;
    
    forecastItem.innerHTML = `
      <div class="forecast-day">${dayName}</div>
      <img src="${iconUrl}" alt="${day.weather[0].description}" class="forecast-icon">
      <div class="forecast-temp">${Math.round(day.main.temp)}°</div>
      <div class="forecast-desc">${day.weather[0].description}</div>
    `;
    
    forecastContainer.appendChild(forecastItem);
  });
}

// ============================================
// UI STATE FUNCTIONS
// ============================================

function showLoading() {
  loading.classList.remove('hidden');
  weatherDisplay.classList.add('hidden');
  error.classList.add('hidden');
  instructions.classList.add('hidden');
}

function hideLoading() {
  loading.classList.add('hidden');
}

function showError(message) {
  errorMessage.textContent = message;
  error.classList.remove('hidden');
  loading.classList.add('hidden');
  weatherDisplay.classList.add('hidden');
  
  // Hide error after 5 seconds
  setTimeout(() => {
    error.classList.add('hidden');
    instructions.classList.remove('hidden');
  }, 5000);
}

function hideError() {
  error.classList.add('hidden');
}

function hideInstructions() {
  instructions.classList.add('hidden');
}

function updateUnitButtons() {
  if (currentUnit === 'metric') {
    celsiusBtn.classList.add('active');
    fahrenheitBtn.classList.remove('active');
  } else {
    celsiusBtn.classList.remove('active');
    fahrenheitBtn.classList.add('active');
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format date
function formatDate(date) {
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return date.toLocaleDateString('en-US', options);
}

// Convert Celsius to Fahrenheit
function celsiusToFahrenheit(celsius) {
  return (celsius * 9/5) + 32;
}

// Convert Fahrenheit to Celsius
function fahrenheitToCelsius(fahrenheit) {
  return (fahrenheit - 32) * 5/9;
}

// ============================================
// INITIALIZATION
// ============================================

// Check if API key is set
if (API_KEY === 'YOUR_API_KEY_HERE') {
  console.warn('⚠️ API key not set! Please add your OpenWeatherMap API key.');
  console.log('Get free API key from: https://openweathermap.org/api');
}

// Load default city on page load (optional)
// getWeatherByCity('London');

console.log('✅ Weather App Ready!');
console.log('💡 Enter a city name or use your location to get weather data');
console.log('🔑 API Key Status:', API_KEY === 'YOUR_API_KEY_HERE' ? 'NOT SET ❌' : 'SET ✅');