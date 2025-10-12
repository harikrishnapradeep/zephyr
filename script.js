// Weather App Configuration
const CONFIG = {
    OPENWEATHER_API_KEY: 'b77d1c2d29a5834cb6c5e63cac2f37af', // Your OpenWeatherMap API key
    GOOGLE_MAPS_API_KEY: 'AIzaSyDmvfq-CUf8-gvf-IbIlbaC6EeJtoIAMTA', // Your Google Maps API key
    WEATHER_API_URL: 'https://api.openweathermap.org/data/2.5',
    AIR_POLLUTION_API_URL: 'https://api.openweathermap.org/data/2.5/air_pollution',
    ONECALL_API_URL: 'https://api.openweathermap.org/data/3.0/onecall',
    FORECAST_API_URL: 'https://api.openweathermap.org/data/2.5/forecast',
    GEOCODING_API_URL: 'https://api.openweathermap.org/geo/1.0'
};

// Global variables
let map;
let weatherLayer;
let currentWeatherData = null;
let currentTheme = 'light'; // 'light' or 'dark'
let autocompleteService;
let placesService;
let autocompleteTimeout;
let selectedSuggestionIndex = -1;
let currentSuggestions = [];

// Weather icons mapping
const WEATHER_ICONS = {
    '01d': 'fas fa-sun',
    '01n': 'fas fa-moon',
    '02d': 'fas fa-cloud-sun',
    '02n': 'fas fa-cloud-moon',
    '03d': 'fas fa-cloud',
    '03n': 'fas fa-cloud',
    '04d': 'fas fa-clouds',
    '04n': 'fas fa-clouds',
    '09d': 'fas fa-cloud-rain',
    '09n': 'fas fa-cloud-rain',
    '10d': 'fas fa-cloud-sun-rain',
    '10n': 'fas fa-cloud-moon-rain',
    '11d': 'fas fa-bolt',
    '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake',
    '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog',
    '50n': 'fas fa-smog'
};

// UV Index levels
const UV_LEVELS = {
    0: { level: 'Low', color: '#00ff00', description: 'No protection needed' },
    3: { level: 'Moderate', color: '#ffff00', description: 'Some protection required' },
    6: { level: 'High', color: '#ff8000', description: 'Protection essential' },
    8: { level: 'Very High', color: '#ff0000', description: 'Extra protection needed' },
    11: { level: 'Extreme', color: '#8000ff', description: 'Avoid being outside' }
};

// Air Quality Index levels (US EPA Standard)
const AQI_LEVELS = {
    good: { range: [0, 50], level: 'Good', color: '#00e400', description: 'Air quality is satisfactory, and air pollution poses little or no risk.' },
    moderate: { range: [51, 100], level: 'Moderate', color: '#ffff00', description: 'Air quality is acceptable. However, there may be a risk for some people.' },
    unhealthySensitive: { range: [101, 150], level: 'Unhealthy for Sensitive Groups', color: '#ff7e00', description: 'Members of sensitive groups may experience health effects.' },
    unhealthy: { range: [151, 200], level: 'Unhealthy', color: '#ff0000', description: 'Some members of the general public may experience health effects.' },
    veryUnhealthy: { range: [201, 300], level: 'Very Unhealthy', color: '#8f3f97', description: 'Health alert: The risk of health effects is increased for everyone.' },
    hazardous: { range: [301, 500], level: 'Hazardous', color: '#7e0023', description: 'Health warning of emergency conditions. Everyone is more likely to be affected.' }
};

// OpenWeatherMap AQI to US EPA AQI conversion (approximate)
const OWM_TO_EPA_AQI = {
    1: 25,   // Good -> Good (0-50)
    2: 75,   // Fair -> Moderate (51-100)
    3: 125,  // Moderate -> Unhealthy for Sensitive (101-150)
    4: 175,  // Poor -> Unhealthy (151-200)
    5: 250   // Very Poor -> Very Unhealthy (201-300)
};

// Lifestyle tips based on weather conditions
const LIFESTYLE_TIPS = {
    sunny: [
        {
            icon: 'fas fa-sun',
            title: 'Sun Protection',
            content: 'Apply sunscreen with SPF 30+ and wear sunglasses. Stay hydrated throughout the day.'
        },
        {
            icon: 'fas fa-tshirt',
            title: 'Clothing',
            content: 'Wear light-colored, loose-fitting clothes. A hat can provide extra protection.'
        }
    ],
    cloudy: [
        {
            icon: 'fas fa-cloud',
            title: 'Perfect Day Out',
            content: 'Great weather for outdoor activities. UV rays can still be strong, so consider light protection.'
        },
        {
            icon: 'fas fa-camera',
            title: 'Photography',
            content: 'Cloudy skies provide excellent natural lighting for photography.'
        }
    ],
    rainy: [
        {
            icon: 'fas fa-umbrella',
            title: 'Stay Dry',
            content: 'Carry an umbrella and wear waterproof clothing. Drive carefully on wet roads.'
        },
        {
            icon: 'fas fa-home',
            title: 'Indoor Activities',
            content: 'Perfect weather for cozy indoor activities like reading or watching movies.'
        }
    ],
    snowy: [
        {
            icon: 'fas fa-snowflake',
            title: 'Winter Safety',
            content: 'Dress in layers and wear non-slip shoes. Be extra careful when driving.'
        },
        {
            icon: 'fas fa-fire',
            title: 'Stay Warm',
            content: 'Keep your home warm and have emergency supplies ready in case of power outages.'
        }
    ],
    stormy: [
        {
            icon: 'fas fa-bolt',
            title: 'Storm Safety',
            content: 'Stay indoors and avoid using electrical appliances. Keep away from windows.'
        },
        {
            icon: 'fas fa-battery-full',
            title: 'Emergency Prep',
            content: 'Charge your devices and have flashlights ready in case of power outages.'
        }
    ],
    hot: [
        {
            icon: 'fas fa-thermometer-full',
            title: 'Heat Safety',
            content: 'Stay in air-conditioned spaces when possible. Drink plenty of water and avoid strenuous outdoor activities.'
        },
        {
            icon: 'fas fa-clock',
            title: 'Timing',
            content: 'Plan outdoor activities for early morning or evening when temperatures are cooler.'
        }
    ],
    cold: [
        {
            icon: 'fas fa-thermometer-empty',
            title: 'Cold Weather',
            content: 'Dress warmly in layers. Protect exposed skin and limit time outdoors.'
        },
        {
            icon: 'fas fa-car',
            title: 'Vehicle Care',
            content: 'Allow extra time for your car to warm up. Keep an emergency kit in your vehicle.'
        }
    ]
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadSavedTheme();
    updateCurrentDate();
    
    // Automatically get current location on page load
    autoGetCurrentLocation();
    
    // Add event listeners
    const cityInput = document.getElementById('cityInput');
    
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            hideAutocomplete();
            getWeather();
        }
    });
    
    // Add autocomplete event listeners
    cityInput.addEventListener('input', handleAutocompleteInput);
    cityInput.addEventListener('keydown', handleAutocompleteKeydown);
    cityInput.addEventListener('blur', function() {
        // Delay hiding to allow click events on suggestions
        setTimeout(() => hideAutocomplete(), 150);
    });
    
    // Initialize theme
    initializeThemeOptions();
    loadSavedTheme();
    
    // Initialize Google Places services when available (optional)
    if (typeof google !== 'undefined' && google.maps && google.maps.places) {
        initializeAutocomplete();
    } else {
        console.log('Google Places API not available, using OpenWeatherMap geocoding for location search');
    }
    
    // Click outside to close autocomplete
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.search-container')) {
            hideAutocomplete();
        }
    });
});

// Initialize the application
function initializeApp() {
    console.log('Zephyr Weather App initialized');
    
    // Check if geolocation is available
    if (navigator.geolocation) {
        console.log('Geolocation is available');
    }
    
    // Initialize Google Maps when API is loaded (optional)
    if (typeof google !== 'undefined' && google.maps) {
        initializeMap();
    } else {
        // Hide map section if Google Maps is not available
        const mapSection = document.querySelector('.map-section');
        if (mapSection) {
            mapSection.style.display = 'none';
        }
        console.log('Google Maps API not available, map section hidden');
    }
}

// Enter the main app from title card
function enterApp() {
    const titleCard = document.getElementById('titleCard');
    const mainApp = document.getElementById('mainApp');
    
    titleCard.classList.add('hidden');
    
    setTimeout(() => {
        titleCard.style.display = 'none';
        mainApp.classList.add('active');
    }, 800);
}

// Update current date
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
}

// Automatically get current location on page load
function autoGetCurrentLocation() {
    if (navigator.geolocation) {
        console.log('Requesting automatic location access...');
        
        // Show a brief message about location request
        updateLoadingMessage('Getting your location...');
        showLoading(true);
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                console.log('Location obtained automatically:', lat, lon);
                updateLoadingMessage('Loading weather data...');
                getWeatherByCoords(lat, lon);
            },
            (error) => {
                showLoading(false);
                console.log('Automatic location access denied or failed:', error.message);
                
                // Handle different error types
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        console.log('User denied location access. Weather data will need to be requested manually.');
                        showLocationDeniedMessage();
                        break;
                    case error.POSITION_UNAVAILABLE:
                        console.log('Location information unavailable.');
                        break;
                    case error.TIMEOUT:
                        console.log('Location request timed out.');
                        break;
                    default:
                        console.log('An unknown error occurred while retrieving location.');
                        break;
                }
                
                // Don't show alert on page load - just log the info
                // User can still manually search for weather or click location button
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes
            }
        );
    } else {
        console.log('Geolocation is not supported by this browser.');
    }
}

// Update loading message
function updateLoadingMessage(message) {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        const messageElement = loadingSpinner.querySelector('p');
        if (messageElement) {
            messageElement.textContent = message;
        }
    }
}

// Show a brief message when location is denied
function showLocationDeniedMessage() {
    // Create a temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        border: 1px solid var(--card-border);
        border-radius: 12px;
        padding: 1rem;
        color: var(--text-primary);
        backdrop-filter: blur(20px);
        z-index: 2000;
        font-size: 0.9rem;
        max-width: 300px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas fa-location-slash" style="color: var(--accent-color);"></i>
            <span>Location access denied. You can search manually or click the location button.</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Get current location (manual button click)
function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                getWeatherByCoords(lat, lon);
            },
            (error) => {
                showLoading(false);
                console.error('Geolocation error:', error);
                alert('Unable to get your location. Please enter a city name manually.');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000 // 1 minute for manual requests
            }
        );
    } else {
        alert('Geolocation is not supported by this browser.');
    }
}

// Get weather by city name
async function getWeather() {
    const cityName = document.getElementById('cityInput').value.trim();
    if (!cityName) {
        alert('Please enter a city name');
        return;
    }
    
    showLoading(true);
    
    try {
        const weatherUrl = `${CONFIG.WEATHER_API_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${CONFIG.OPENWEATHER_API_KEY}&units=metric`;
        const response = await fetch(weatherUrl);
        
        if (!response.ok) {
            throw new Error(`Weather data not found for ${cityName}`);
        }
        
        const data = await response.json();
        currentWeatherData = data;
        
        // Get additional data
        await Promise.all([
            getAirQuality(data.coord.lat, data.coord.lon),
            getUVIndex(data.coord.lat, data.coord.lon),
            getForecast(cityName)
        ]);
        
        displayWeatherData(data);
        updateMap(data.coord.lat, data.coord.lon);
        generateLifestyleTips(data);
        // Weather animations are now called from displayWeatherData function
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        alert(error.message || 'Error fetching weather data. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Get weather by coordinates
async function getWeatherByCoords(lat, lon) {
    try {
        const weatherUrl = `${CONFIG.WEATHER_API_URL}/weather?lat=${lat}&lon=${lon}&appid=${CONFIG.OPENWEATHER_API_KEY}&units=metric`;
        const response = await fetch(weatherUrl);
        
        if (!response.ok) {
            throw new Error('Weather data not found for your location');
        }
        
        const data = await response.json();
        currentWeatherData = data;
        
        // Update city input with location name
        document.getElementById('cityInput').value = `${data.name}, ${data.sys.country}`;
        
        // Get additional data
        await Promise.all([
            getAirQuality(lat, lon),
            getUVIndex(lat, lon),
            getForecast(data.name)
        ]);
        
        displayWeatherData(data);
        updateMap(lat, lon);
        generateLifestyleTips(data);
        // Weather animations are now called from displayWeatherData function
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        alert(error.message || 'Error fetching weather data. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Get air quality data
async function getAirQuality(lat, lon) {
    try {
        const airUrl = `${CONFIG.AIR_POLLUTION_API_URL}?lat=${lat}&lon=${lon}&appid=${CONFIG.OPENWEATHER_API_KEY}`;
        console.log('Fetching air quality data from:', airUrl);
        const response = await fetch(airUrl);
        
        if (!response.ok) {
            throw new Error(`Air quality API returned status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Air quality data received:', data);
        
        if (data.list && data.list.length > 0 && data.list[0]) {
            displayAirQuality(data.list[0]);
        } else {
            throw new Error('Invalid air quality data structure');
        }
    } catch (error) {
        console.error('Error fetching air quality data:', error);
        displayAirQualityError();
    }
}

// Get UV index data
async function getUVIndex(lat, lon) {
    try {
        // Try OneCall API 3.0 first (requires subscription)
        const onecallUrl = `${CONFIG.ONECALL_API_URL}?lat=${lat}&lon=${lon}&appid=${CONFIG.OPENWEATHER_API_KEY}&exclude=minutely,hourly,daily,alerts`;
        const response = await fetch(onecallUrl);
        
        if (response.ok) {
            const data = await response.json();
            if (data.current && data.current.uvi !== undefined) {
                displayUVIndex(data.current.uvi);
                return;
            }
        }
    } catch (error) {
        console.log('OneCall API not available, using estimation:', error.message);
    }
    
    // Fallback: estimate UV based on weather conditions and time
    console.log('Using UV estimation based on weather conditions');
    estimateUVIndex();
}

// Get 5-day forecast
async function getForecast(cityName) {
    try {
        const forecastUrl = `${CONFIG.FORECAST_API_URL}?q=${encodeURIComponent(cityName)}&appid=${CONFIG.OPENWEATHER_API_KEY}&units=metric`;
        const response = await fetch(forecastUrl);
        
        if (response.ok) {
            const data = await response.json();
            displayHourlyForecast(data.list.slice(0, 8)); // Next 24 hours
            displayForecast(data.list);
        }
    } catch (error) {
        console.error('Error fetching forecast data:', error);
    }
}

// Display weather data - Apple Style
function displayWeatherData(data) {
    // Update main weather display
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°`;
    document.getElementById('weatherDescription').textContent = data.weather[0].description;
    document.getElementById('tempMax').textContent = `${Math.round(data.main.temp_max)}°`;
    document.getElementById('tempMin').textContent = `${Math.round(data.main.temp_min)}°`;
    
    // Update weather icon
    const iconCode = data.weather[0].icon;
    const iconClass = WEATHER_ICONS[iconCode] || 'fas fa-cloud';
    document.getElementById('mainWeatherIcon').className = iconClass;
    
    // Update individual metric cards
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    
    // Update wind direction
    const windDirection = data.wind.deg ? getWindDirection(data.wind.deg) : 'Variable';
    const windDirectionElement = document.getElementById('windDirection');
    if (windDirectionElement) {
        windDirectionElement.textContent = `${windDirection} wind`;
    }
    
    // Update dew point (approximate calculation)
    const dewPoint = calculateDewPoint(data.main.temp, data.main.humidity);
    const dewPointElement = document.getElementById('dewPoint');
    if (dewPointElement) {
        dewPointElement.textContent = `${Math.round(dewPoint)}°`;
    }
    
    // Update feels like description
    updateFeelsLikeDescription(data.main.temp, data.main.feels_like);
    
    // Update pressure description
    updatePressureDescription(data.main.pressure);
    
    // Update sun times
    updateSunTimes(data.sys.sunrise, data.sys.sunset, data.timezone);
    
    // Activate weather animations based on current conditions
    activateWeatherAnimations(data);
}

// Display air quality data
function displayAirQuality(airData) {
    if (!airData || !airData.main) {
        console.error('Invalid air quality data received:', airData);
        displayAirQualityError();
        return;
    }
    
    // Convert OpenWeatherMap AQI (1-5) to US EPA AQI (0-500)
    const owmAqi = airData.main.aqi;
    const epaAqi = OWM_TO_EPA_AQI[owmAqi] || 50;
    
    // Get AQI level info
    const aqiInfo = getAQILevel(epaAqi);
    
    // Update AQI values
    const aqiValueElement = document.getElementById('aqiValue');
    const aqiLevelElement = document.getElementById('aqiLevel');
    const aqiDescriptionElement = document.getElementById('aqiDescription');
    const aqiIndicator = document.getElementById('aqiIndicator');
    
    if (aqiValueElement) {
        aqiValueElement.textContent = epaAqi;
    }
    
    if (aqiLevelElement) {
        aqiLevelElement.textContent = aqiInfo.level;
        aqiLevelElement.style.color = aqiInfo.color;
    }
    
    if (aqiDescriptionElement) {
        aqiDescriptionElement.textContent = aqiInfo.description;
    }
    
    // Update AQI scale indicator position (0-200+ scale)
    if (aqiIndicator) {
        const position = Math.min((epaAqi / 200) * 100, 100);
        aqiIndicator.style.left = `${position}%`;
        aqiIndicator.style.backgroundColor = aqiInfo.color;
    }
    
    // Update AQI card styling
    const aqiCard = document.querySelector('.air-quality-card');
    if (aqiCard) {
        aqiCard.style.background = `linear-gradient(135deg, ${aqiInfo.color}15, var(--glass-bg))`;
        aqiCard.style.borderLeft = `4px solid ${aqiInfo.color}`;
    }
    
    console.log(`Air quality updated: EPA AQI ${epaAqi} (${aqiInfo.level}) - OWM AQI: ${owmAqi}`);
    
    // Log PM values for debugging
    if (airData.components) {
        console.log(`PM2.5: ${airData.components.pm2_5?.toFixed(1)} μg/m³, PM10: ${airData.components.pm10?.toFixed(1)} μg/m³`);
    }
}

// Get AQI level information based on EPA AQI value
function getAQILevel(aqi) {
    if (aqi <= 50) return AQI_LEVELS.good;
    if (aqi <= 100) return AQI_LEVELS.moderate;
    if (aqi <= 150) return AQI_LEVELS.unhealthySensitive;
    if (aqi <= 200) return AQI_LEVELS.unhealthy;
    if (aqi <= 300) return AQI_LEVELS.veryUnhealthy;
    return AQI_LEVELS.hazardous;
}

// Display air quality error
function displayAirQualityError() {
    const aqiValueElement = document.getElementById('aqiValue');
    const aqiLevelElement = document.getElementById('aqiLevel');
    const aqiDescriptionElement = document.getElementById('aqiDescription');
    const aqiIndicator = document.getElementById('aqiIndicator');
    
    if (aqiValueElement) aqiValueElement.textContent = '--';
    if (aqiLevelElement) {
        aqiLevelElement.textContent = 'Unavailable';
        aqiLevelElement.style.color = 'var(--text-muted)';
    }
    if (aqiDescriptionElement) {
        aqiDescriptionElement.textContent = 'Air quality data is currently unavailable for this location.';
    }
    if (aqiIndicator) {
        aqiIndicator.style.display = 'none';
    }
    
    console.log('Air quality data unavailable');
}

// Display UV index
function displayUVIndex(uvValue) {
    const uvIndex = Math.round(uvValue);
    let uvInfo = UV_LEVELS[0];
    
    // Find appropriate UV level
    for (const threshold in UV_LEVELS) {
        if (uvIndex >= threshold) {
            uvInfo = UV_LEVELS[threshold];
        }
    }
    
    const uvIndexElement = document.getElementById('uvIndex');
    const uvLevelElement = document.getElementById('uvLevel');
    const uvProgress = document.getElementById('uvProgress');
    const uvCard = document.querySelector('.uv-card');
    
    if (uvIndexElement) {
        uvIndexElement.textContent = uvIndex;
        uvIndexElement.style.color = uvInfo.color;
    }
    if (uvLevelElement) {
        uvLevelElement.textContent = uvInfo.level;
        uvLevelElement.style.color = uvInfo.color;
    }
    
    // Update UV progress bar
    if (uvProgress) {
        const progressWidth = Math.min((uvIndex / 12) * 100, 100);
        uvProgress.style.width = `${progressWidth}%`;
        uvProgress.style.background = uvInfo.color;
    }
    
    // Update UV card background
    if (uvCard) {
        uvCard.style.background = `linear-gradient(135deg, ${uvInfo.color}20, var(--glass-bg))`;
        uvCard.style.borderLeft = `4px solid ${uvInfo.color}`;
        
        // Apply dynamic animation class based on UV level
        updateUVAnimation(uvIndex, uvCard);
    }
    
    console.log(`UV Index updated: ${uvIndex} (${uvInfo.level})`);
}

// Update UV animation based on index value
function updateUVAnimation(uvIndex, uvCard) {
    // Remove existing UV animation classes
    uvCard.classList.remove('uv-low', 'uv-moderate', 'uv-high', 'uv-very-high', 'uv-extreme');
    
    // Apply appropriate animation class
    if (uvIndex <= 2) {
        uvCard.classList.add('uv-low');
    } else if (uvIndex <= 5) {
        uvCard.classList.add('uv-moderate');
    } else if (uvIndex <= 7) {
        uvCard.classList.add('uv-high');
    } else if (uvIndex <= 10) {
        uvCard.classList.add('uv-very-high');
    } else {
        uvCard.classList.add('uv-extreme');
    }
}

// Estimate UV index based on weather conditions
function estimateUVIndex() {
    if (!currentWeatherData) {
        console.log('No weather data available for UV estimation');
        displayUVIndex(0);
        return;
    }
    
    const hour = new Date().getHours();
    const cloudCover = currentWeatherData.clouds ? currentWeatherData.clouds.all : 0;
    const weatherId = currentWeatherData.weather[0].id;
    const month = new Date().getMonth(); // 0-11
    
    let estimatedUV = 0;
    
    // Base UV on time of day
    if (hour >= 10 && hour <= 16) {
        estimatedUV = 8; // Peak hours
    } else if (hour >= 8 && hour <= 18) {
        estimatedUV = 5; // Moderate hours
    } else {
        estimatedUV = 1; // Low hours
    }
    
    // Adjust for season (higher in summer, lower in winter)
    if (month >= 5 && month <= 7) { // June-August (summer in northern hemisphere)
        estimatedUV *= 1.2;
    } else if (month >= 11 || month <= 1) { // Dec-Feb (winter)
        estimatedUV *= 0.6;
    }
    
    // Adjust for cloud cover
    estimatedUV = estimatedUV * (1 - (cloudCover / 150)); // Less aggressive reduction
    
    // Adjust for weather conditions
    if (weatherId >= 200 && weatherId < 300) estimatedUV *= 0.3; // Thunderstorm
    if (weatherId >= 300 && weatherId < 600) estimatedUV *= 0.5; // Rain
    if (weatherId >= 600 && weatherId < 700) estimatedUV *= 0.8; // Snow
    
    const finalUV = Math.max(0, Math.min(11, estimatedUV)); // Cap at 11
    console.log(`Estimated UV Index: ${finalUV.toFixed(1)} (based on time: ${hour}:00, clouds: ${cloudCover}%, weather: ${weatherId})`);
    displayUVIndex(finalUV);
}

// Update feels like description with more detailed analysis
function updateFeelsLikeDescription(temp, feelsLike) {
    const diff = feelsLike - temp;
    const humidity = currentWeatherData ? currentWeatherData.main.humidity : 0;
    const windSpeed = currentWeatherData ? currentWeatherData.wind.speed : 0;
    let description = '';
    
    if (Math.abs(diff) < 1) {
        description = 'Matches actual temperature';
    } else if (diff > 0) {
        if (humidity > 70) {
            description = `Feels ${Math.round(Math.abs(diff))}° warmer due to high humidity (${humidity}%)`;
        } else {
            description = `Feels ${Math.round(Math.abs(diff))}° warmer`;
        }
    } else {
        if (windSpeed > 5) {
            description = `Feels ${Math.round(Math.abs(diff))}° cooler due to wind chill (${(windSpeed * 3.6).toFixed(1)} km/h)`;
        } else {
            description = `Feels ${Math.round(Math.abs(diff))}° cooler`;
        }
    }
    
    document.getElementById('feelsLikeDesc').textContent = description;
    
    // Apply dynamic animation class based on temperature
    const feelsLikeCard = document.querySelector('.feels-like-card');
    updateTemperatureAnimation(feelsLike, feelsLikeCard);
}

// Update temperature animation based on feels like value
function updateTemperatureAnimation(temperature, tempCard) {
    // Remove existing temperature animation classes
    tempCard.classList.remove('temp-freezing', 'temp-cold', 'temp-cool', 'temp-comfortable', 'temp-warm', 'temp-hot', 'temp-extreme');
    
    // Apply appropriate animation class based on temperature
    if (temperature < 0) {
        tempCard.classList.add('temp-freezing');
    } else if (temperature < 10) {
        tempCard.classList.add('temp-cold');
    } else if (temperature < 18) {
        tempCard.classList.add('temp-cool');
    } else if (temperature < 25) {
        tempCard.classList.add('temp-comfortable');
    } else if (temperature < 30) {
        tempCard.classList.add('temp-warm');
    } else if (temperature < 35) {
        tempCard.classList.add('temp-hot');
    } else {
        tempCard.classList.add('temp-extreme');
    }
}

// Update pressure gauge with better visualization
function updatePressureGauge(pressure) {
    const needle = document.getElementById('pressureNeedle');
    if (!needle) return;
    
    // Normal pressure range: 980-1040 hPa
    const minPressure = 980;
    const maxPressure = 1040;
    const normalizedPressure = Math.max(0, Math.min(1, (pressure - minPressure) / (maxPressure - minPressure)));
    const angle = normalizedPressure * 180 - 90; // -90 to 90 degrees
    
    // Apply transform with smooth transition
    needle.style.transform = `translateX(-50%) rotate(${angle}deg)`;
    needle.style.transition = 'transform 0.5s ease-out';
    
    // Add pressure status description
    let pressureStatus = '';
    if (pressure < 1000) {
        pressureStatus = 'Low pressure - possible storms';
    } else if (pressure > 1020) {
        pressureStatus = 'High pressure - clear skies';
    } else {
        pressureStatus = 'Normal pressure';
    }
    
    // Update pressure description if element exists
    const pressureDesc = document.getElementById('pressureDesc');
    if (pressureDesc) {
        pressureDesc.textContent = pressureStatus;
    }
    
    console.log(`Pressure gauge updated: ${pressure} hPa (${pressureStatus})`);
}

// Update cloud progress
function updateCloudProgress(cloudCover) {
    const cloudProgress = document.getElementById('cloudProgress');
    cloudProgress.style.width = `${cloudCover}%`;
}

// Update sun times
function updateSunTimes(sunrise, sunset, timezone) {
    const sunriseTime = new Date((sunrise + timezone) * 1000);
    const sunsetTime = new Date((sunset + timezone) * 1000);
    
    document.getElementById('sunrise').textContent = sunriseTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC'
    });
    
    document.getElementById('sunset').textContent = sunsetTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC'
    });
}

// Display hourly forecast - Apple Style
function displayHourlyForecast(hourlyList) {
    const hourlyContainer = document.getElementById('hourlyForecast');
    if (!hourlyContainer) return;
    
    hourlyContainer.innerHTML = '';
    
    hourlyList.forEach((hourly, index) => {
        const hourlyItem = createHourlyItem(hourly, index === 0);
        hourlyContainer.appendChild(hourlyItem);
    });
}

// Create hourly forecast item
function createHourlyItem(hourly, isNow = false) {
    const date = new Date(hourly.dt * 1000);
    const time = isNow ? 'Now' : date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        hour12: false 
    });
    
    const iconCode = hourly.weather[0].icon;
    const iconClass = WEATHER_ICONS[iconCode] || 'fas fa-cloud';
    
    const item = document.createElement('div');
    item.className = 'hourly-item';
    item.innerHTML = `
        <div class="hourly-time">${time}</div>
        <div class="hourly-icon">
            <i class="${iconClass}"></i>
        </div>
        <div class="hourly-temp">${Math.round(hourly.main.temp)}°</div>
    `;
    
    return item;
}

// Display forecast - Apple Style
function displayForecast(forecastList) {
    const forecastContainer = document.getElementById('forecastContainer');
    if (!forecastContainer) return;
    
    forecastContainer.innerHTML = '';
    
    // Group forecast by day (take one forecast per day at noon)
    const dailyForecasts = [];
    const processedDates = new Set();
    
    forecastList.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const dateString = date.toDateString();
        
        if (!processedDates.has(dateString) && dailyForecasts.length < 5) {
            dailyForecasts.push(forecast);
            processedDates.add(dateString);
        }
    });
    
    dailyForecasts.forEach((forecast, index) => {
        const forecastItem = createForecastItem(forecast, index === 0);
        forecastContainer.appendChild(forecastItem);
    });
}

// Create forecast item - Apple Style
function createForecastItem(forecast, isToday = false) {
    const date = new Date(forecast.dt * 1000);
    const dayName = isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
    const iconCode = forecast.weather[0].icon;
    const iconClass = WEATHER_ICONS[iconCode] || 'fas fa-cloud';
    
    const item = document.createElement('div');
    item.className = 'forecast-item';
    item.innerHTML = `
        <div class="forecast-day">${dayName}</div>
        <div class="forecast-icon-small">
            <i class="${iconClass}"></i>
        </div>
        <div class="forecast-temps-row">
            <span class="forecast-temp-low">${Math.round(forecast.main.temp_min)}°</span>
            <span class="forecast-temp-high">${Math.round(forecast.main.temp_max)}°</span>
        </div>
    `;
    
    return item;
}

// Generate lifestyle tips based on weather and location
function generateLifestyleTips(weatherData) {
    const tipsContainer = document.getElementById('lifestyleTips');
    tipsContainer.innerHTML = '';
    
    const temp = weatherData.main.temp;
    const feelsLike = weatherData.main.feels_like;
    const weatherId = weatherData.weather[0].id;
    const windSpeed = weatherData.wind.speed * 3.6; // Convert to km/h
    const humidity = weatherData.main.humidity;
    const visibility = weatherData.visibility / 1000; // Convert to km
    const pressure = weatherData.main.pressure;
    const uvIndex = getCurrentUVIndex(); // Get current UV index
    const airQuality = getCurrentAirQuality(); // Get current air quality
    const cityName = weatherData.name;
    const country = weatherData.sys.country;
    
    let tips = [];
    
    // Weather-specific tips with location context
    if (weatherId >= 200 && weatherId < 300) {
        // Thunderstorm
        tips.push({
            icon: 'fas fa-bolt',
            title: 'Storm Alert',
            content: `Thunderstorm conditions in ${cityName}. Stay indoors and avoid outdoor activities. Unplug electronics to prevent damage.`
        });
        tips.push({
            icon: 'fas fa-car',
            title: 'Travel Safety',
            content: `Driving conditions are dangerous in ${cityName}. If you must travel, reduce speed and increase following distance.`
        });
    } else if (weatherId >= 300 && weatherId < 600) {
        // Rain
        const rainIntensity = weatherId >= 500 ? 'heavy' : 'light';
        tips.push({
            icon: 'fas fa-umbrella',
            title: 'Rain Protection',
            content: `${rainIntensity === 'heavy' ? 'Heavy' : 'Light'} rain in ${cityName}. Carry an umbrella and wear waterproof clothing.`
        });
        if (visibility < 5) {
            tips.push({
                icon: 'fas fa-eye-slash',
                title: 'Low Visibility',
                content: `Poor visibility (${visibility.toFixed(1)}km) in ${cityName}. Use headlights and drive carefully.`
            });
        }
    } else if (weatherId >= 600 && weatherId < 700) {
        // Snow
        tips.push({
            icon: 'fas fa-snowflake',
            title: 'Winter Conditions',
            content: `Snow conditions in ${cityName}. Dress warmly in layers and wear non-slip footwear for safety.`
        });
        tips.push({
            icon: 'fas fa-car',
            title: 'Winter Driving',
            content: `Snowy roads in ${cityName}. Use winter tires, drive slowly, and keep emergency supplies in your vehicle.`
        });
    } else if (weatherId >= 800 && weatherId <= 801) {
        // Clear/Sunny
        if (uvIndex > 6) {
            tips.push({
                icon: 'fas fa-sun',
                title: 'UV Protection',
                content: `High UV levels in ${cityName} (${uvIndex}). Apply SPF 30+ sunscreen and wear protective clothing.`
            });
        }
        tips.push({
            icon: 'fas fa-walking',
            title: 'Perfect Weather',
            content: `Beautiful clear weather in ${cityName}! Great day for outdoor activities and sightseeing.`
        });
    } else {
        // Cloudy
        tips.push({
            icon: 'fas fa-cloud',
            title: 'Cloudy Conditions',
            content: `Overcast skies in ${cityName}. Good weather for outdoor activities with natural UV protection.`
        });
    }
    
    // Temperature-specific tips with location
    if (temp > 35) {
        tips.push({
            icon: 'fas fa-thermometer-full',
            title: 'Extreme Heat Warning',
            content: `Dangerous heat in ${cityName} (${Math.round(temp)}°C). Stay in air-conditioned spaces, drink water frequently, avoid outdoor exertion.`
        });
    } else if (temp > 30) {
        tips.push({
            icon: 'fas fa-tint',
            title: 'Hot Weather',
            content: `Very hot in ${cityName} (${Math.round(temp)}°C). Stay hydrated, seek shade, and limit outdoor activities during peak hours.`
        });
    } else if (temp < -10) {
        tips.push({
            icon: 'fas fa-thermometer-empty',
            title: 'Extreme Cold Warning',
            content: `Dangerously cold in ${cityName} (${Math.round(temp)}°C). Limit outdoor exposure, dress in multiple layers, protect extremities.`
        });
    } else if (temp < 0) {
        tips.push({
            icon: 'fas fa-snowflake',
            title: 'Freezing Conditions',
            content: `Below freezing in ${cityName} (${Math.round(temp)}°C). Watch for ice, dress warmly, and be extra careful when walking or driving.`
        });
    }
    
    // Wind-specific tips
    if (windSpeed > 50) {
        tips.push({
            icon: 'fas fa-wind',
            title: 'High Wind Warning',
            content: `Very strong winds in ${cityName} (${windSpeed.toFixed(1)} km/h). Avoid outdoor activities, secure loose objects.`
        });
    } else if (windSpeed > 25) {
        tips.push({
            icon: 'fas fa-wind',
            title: 'Windy Conditions',
            content: `Windy weather in ${cityName} (${windSpeed.toFixed(1)} km/h). Hold onto hats and umbrellas, be cautious of flying debris.`
        });
    }
    
    // Humidity-specific tips
    if (humidity > 80) {
        tips.push({
            icon: 'fas fa-tint',
            title: 'High Humidity',
            content: `Very humid in ${cityName} (${humidity}%). Feels warmer than actual temperature. Stay cool and hydrated.`
        });
    } else if (humidity < 30) {
        tips.push({
            icon: 'fas fa-leaf',
            title: 'Low Humidity',
            content: `Dry air in ${cityName} (${humidity}%). Use moisturizer, stay hydrated, and consider a humidifier indoors.`
        });
    }
    
    // Air quality tips
    if (airQuality && airQuality >= 4) {
        tips.push({
            icon: 'fas fa-mask',
            title: 'Poor Air Quality',
            content: `Unhealthy air quality in ${cityName}. Limit outdoor activities, consider wearing a mask, keep windows closed.`
        });
    }
    
    // Pressure-related tips
    if (pressure < 1000) {
        tips.push({
            icon: 'fas fa-head-side-cough',
            title: 'Low Pressure',
            content: `Low atmospheric pressure in ${cityName} may trigger headaches or joint pain in sensitive individuals.`
        });
    }
    
    // Location-specific seasonal tips
    const month = new Date().getMonth();
    const season = getSeason(month, country);
    
    if (season === 'summer' && temp > 25) {
        tips.push({
            icon: 'fas fa-swimming-pool',
            title: 'Summer Activities',
            content: `Perfect summer weather in ${cityName}! Great for swimming, beach activities, or outdoor dining.`
        });
    } else if (season === 'winter' && temp < 10) {
        tips.push({
            icon: 'fas fa-mug-hot',
            title: 'Winter Comfort',
            content: `Cold winter day in ${cityName}. Perfect weather for hot beverages, cozy indoor activities, or winter sports.`
        });
    }
    
    // Create tip items (limit to 4 most relevant)
    const relevantTips = tips.slice(0, 4);
    relevantTips.forEach(tip => {
        const tipItem = createTipItem(tip);
        tipsContainer.appendChild(tipItem);
    });
    
    console.log(`Generated ${relevantTips.length} lifestyle tips for ${cityName}`);
}

// Helper function to determine season based on month and country
function getSeason(month, country) {
    // Northern hemisphere countries
    const northernCountries = ['US', 'CA', 'GB', 'FR', 'DE', 'IT', 'ES', 'RU', 'CN', 'JP', 'KR', 'IN'];
    const isNorthern = northernCountries.includes(country);
    
    if (isNorthern) {
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 7) return 'summer';
        if (month >= 8 && month <= 10) return 'autumn';
        return 'winter';
    } else {
        // Southern hemisphere - seasons are opposite
        if (month >= 2 && month <= 4) return 'autumn';
        if (month >= 5 && month <= 7) return 'winter';
        if (month >= 8 && month <= 10) return 'spring';
        return 'summer';
    }
}

// Helper function to get current UV index
function getCurrentUVIndex() {
    const uvElement = document.getElementById('uvIndex');
    return uvElement ? parseInt(uvElement.textContent) || 0 : 0;
}

// Helper function to get current air quality
function getCurrentAirQuality() {
    const aqiElement = document.getElementById('aqiValue');
    return aqiElement ? parseInt(aqiElement.textContent) || 0 : 0;
}

// Create tip item - Apple Style
function createTipItem(tip) {
    const item = document.createElement('div');
    item.className = 'tip-item';
    item.innerHTML = `
        <div class="tip-icon">
            <i class="${tip.icon}"></i>
        </div>
        <div class="tip-content-apple">
            <div class="tip-title-apple">${tip.title}</div>
            <div class="tip-description">${tip.content}</div>
        </div>
    `;
    
    return item;
}

// Initialize Google Maps
function initializeMap() {
    const mapElement = document.getElementById('map');
    if (!mapElement) return;
    
    try {
        map = new google.maps.Map(mapElement, {
            zoom: 10,
            center: { lat: 40.7128, lng: -74.0060 }, // Default to New York
            mapTypeControl: true,
            streetViewControl: false,
            fullscreenControl: true,
            styles: [
                {
                    featureType: 'all',
                    elementType: 'geometry.fill',
                    stylers: [{ color: '#1e3a8a' }]
                },
                {
                    featureType: 'water',
                    elementType: 'geometry.fill',
                    stylers: [{ color: '#0ea5e9' }]
                },
                {
                    featureType: 'landscape',
                    elementType: 'geometry.fill',
                    stylers: [{ color: '#2563eb' }]
                },
                {
                    featureType: 'road',
                    elementType: 'geometry.fill',
                    stylers: [{ color: '#3b82f6' }]
                },
                {
                    featureType: 'poi',
                    elementType: 'geometry.fill',
                    stylers: [{ color: '#1d4ed8' }]
                }
            ]
        });
        
        console.log('Google Maps initialized successfully');
    } catch (error) {
        console.error('Google Maps initialization error:', error);
        // Hide map card if initialization fails
        const mapCard = document.querySelector('.map-card');
        if (mapCard) {
            mapCard.style.display = 'none';
        }
    }
}

// Global variable to store current marker
let currentMarker = null;

// Update map location and weather layer
function updateMap(lat, lon) {
    if (!map) return;
    
    const location = { lat: lat, lng: lon };
    
    // Clear existing marker
    if (currentMarker) {
        currentMarker.setMap(null);
    }
    
    // Set map center to new location
    map.setCenter(location);
    map.setZoom(12); // Set appropriate zoom level
    
    // Add weather marker with current temperature
    currentMarker = new google.maps.Marker({
        position: location,
        map: map,
        title: currentWeatherData ? `${currentWeatherData.name} - ${Math.round(currentWeatherData.main.temp)}°C` : 'Weather Location',
        icon: {
            url: 'data:image/svg+xml;base64,' + btoa(`
                <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50">
                    <circle cx="25" cy="25" r="22" fill="#00d4ff" stroke="white" stroke-width="3" opacity="0.9"/>
                    <circle cx="25" cy="25" r="18" fill="rgba(0,212,255,0.8)" stroke="white" stroke-width="1"/>
                    <text x="25" y="30" text-anchor="middle" fill="white" font-size="14" font-weight="bold" font-family="Arial">
                        ${currentWeatherData ? Math.round(currentWeatherData.main.temp) + '°' : '?'}
                    </text>
                </svg>
            `),
            scaledSize: new google.maps.Size(50, 50),
            anchor: new google.maps.Point(25, 25)
        },
        animation: google.maps.Animation.DROP
    });
    
    // Add info window with weather details
    if (currentWeatherData) {
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="padding: 10px; font-family: Arial, sans-serif;">
                    <h3 style="margin: 0 0 10px 0; color: #333;">${currentWeatherData.name}, ${currentWeatherData.sys.country}</h3>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div>
                            <div style="font-size: 24px; font-weight: bold; color: #00d4ff;">${Math.round(currentWeatherData.main.temp)}°C</div>
                            <div style="color: #666; text-transform: capitalize;">${currentWeatherData.weather[0].description}</div>
                        </div>
                        <div style="font-size: 30px; color: #00d4ff;">
                            <i class="${WEATHER_ICONS[currentWeatherData.weather[0].icon] || 'fas fa-cloud'}"></i>
                        </div>
                    </div>
                    <div style="margin-top: 10px; font-size: 12px; color: #888;">
                        Feels like ${Math.round(currentWeatherData.main.feels_like)}°C • Humidity ${currentWeatherData.main.humidity}%
                    </div>
                </div>
            `
        });
        
        currentMarker.addListener('click', () => {
            infoWindow.open(map, currentMarker);
        });
    }
    
    // Remove old weather layer if exists
    if (weatherLayer) {
        weatherLayer.setMap(null);
    }
    
    console.log(`Map updated to location: ${lat}, ${lon}`);
}

// Theme management - Dark/Light Mode
function toggleTheme() {
    // Toggle between light and dark mode
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(currentTheme);
    updateThemeIcon();
    localStorage.setItem('zephyr-theme', currentTheme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
    } else {
        document.body.removeAttribute('data-theme');
    }
}

function updateThemeIcon() {
    const themeToggle = document.querySelector('.theme-toggle i');
    if (themeToggle) {
        if (currentTheme === 'dark') {
            themeToggle.className = 'fas fa-sun'; // Show sun icon in dark mode
        } else {
            themeToggle.className = 'fas fa-moon'; // Show moon icon in light mode
        }
    }
}

function loadSavedTheme() {
    const savedTheme = localStorage.getItem('zephyr-theme');
    if (savedTheme) {
        currentTheme = savedTheme;
        applyTheme(currentTheme);
    }
    updateThemeIcon();
}

function initializeThemeOptions() {
    // Initialize theme icon on page load
    updateThemeIcon();
}

// Loading spinner
function showLoading(show) {
    const spinner = document.getElementById('loadingSpinner');
    if (show) {
        spinner.classList.add('active');
    } else {
        spinner.classList.remove('active');
    }
}

// Utility functions
function formatTime(timestamp, timezone = 0) {
    const date = new Date((timestamp + timezone) * 1000);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC'
    });
}

function getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
}

// Calculate dew point
function calculateDewPoint(temp, humidity) {
    const a = 17.27;
    const b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(humidity / 100);
    return (b * alpha) / (a - alpha);
}

// Update pressure description
function updatePressureDescription(pressure) {
    const pressureDescElement = document.getElementById('pressureDesc');
    if (!pressureDescElement) return;
    
    let description = '';
    if (pressure < 1000) {
        description = 'Low pressure - possible storms';
    } else if (pressure > 1020) {
        description = 'High pressure - clear skies';
    } else {
        description = 'Normal atmospheric pressure';
    }
    
    pressureDescElement.textContent = description;
}


// Error handling
window.addEventListener('error', function(e) {
    console.error('Application error:', e.error);
});

// Service worker registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('✅ Service Worker registered successfully:', registration.scope);
            })
            .catch((error) => {
                console.log('❌ Service Worker registration failed:', error);
            });
    });
}

// PWA Install Prompt
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    console.log('💾 Install prompt available');
    e.preventDefault();
    deferredPrompt = e;
    showInstallButton();
});

function showInstallButton() {
    // Create install button
    const installBtn = document.createElement('button');
    installBtn.className = 'install-app-btn';
    installBtn.innerHTML = '<i class="fas fa-download"></i> Install App';
    installBtn.onclick = installApp;
    
    // Add to header
    const headerControls = document.querySelector('.header-controls');
    if (headerControls && !document.querySelector('.install-app-btn')) {
        headerControls.insertBefore(installBtn, headerControls.firstChild);
    }
}

async function installApp() {
    if (!deferredPrompt) {
        console.log('Install prompt not available');
        return;
    }
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    
    if (outcome === 'accepted') {
        console.log('✅ App installed successfully');
        // Hide install button
        const installBtn = document.querySelector('.install-app-btn');
        if (installBtn) installBtn.remove();
    }
    
    deferredPrompt = null;
}

// Detect if app is installed
window.addEventListener('appinstalled', () => {
    console.log('✅ Zephyr Weather App installed!');
    deferredPrompt = null;
    const installBtn = document.querySelector('.install-app-btn');
    if (installBtn) installBtn.remove();
});

// Autocomplete Functions
function initializeAutocomplete() {
    autocompleteService = new google.maps.places.AutocompleteService();
    placesService = new google.maps.places.PlacesService(document.createElement('div'));
    console.log('Google Places Autocomplete initialized');
}

function handleAutocompleteInput(e) {
    const query = e.target.value.trim();
    
    // Clear previous timeout
    if (autocompleteTimeout) {
        clearTimeout(autocompleteTimeout);
    }
    
    if (query.length < 2) {
        hideAutocomplete();
        return;
    }
    
    // Debounce the search
    autocompleteTimeout = setTimeout(() => {
        searchPlaces(query);
    }, 300);
}

function handleAutocompleteKeydown(e) {
    const dropdown = document.getElementById('autocompleteDropdown');
    const suggestions = dropdown.querySelectorAll('.autocomplete-item:not(.autocomplete-loading):not(.autocomplete-no-results)');
    
    if (!dropdown.classList.contains('active') || suggestions.length === 0) {
        return;
    }
    
    switch (e.key) {
        case 'ArrowDown':
            e.preventDefault();
            selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestions.length - 1);
            updateSelectedSuggestion(suggestions);
            break;
            
        case 'ArrowUp':
            e.preventDefault();
            selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
            updateSelectedSuggestion(suggestions);
            break;
            
        case 'Enter':
            e.preventDefault();
            if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
                selectSuggestion(currentSuggestions[selectedSuggestionIndex]);
            }
            break;
            
        case 'Escape':
            hideAutocomplete();
            e.target.blur();
            break;
    }
}

function searchPlaces(query) {
    showAutocompleteLoading();
    
    // Try Google Places first if available
    if (autocompleteService) {
        const request = {
            input: query,
            types: ['(cities)'],
            componentRestrictions: {} // Remove restrictions to search worldwide
        };
        
        autocompleteService.getPlacePredictions(request, (predictions, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
                currentSuggestions = predictions;
                displayAutocompleteSuggestions(predictions);
            } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
                // Fallback to OpenWeatherMap geocoding
                searchPlacesWithOpenWeather(query);
            } else {
                console.error('Places search failed:', status);
                // Fallback to OpenWeatherMap geocoding
                searchPlacesWithOpenWeather(query);
            }
        });
    } else {
        // Use OpenWeatherMap geocoding as primary method
        searchPlacesWithOpenWeather(query);
    }
}

// Fallback function using OpenWeatherMap Geocoding API
async function searchPlacesWithOpenWeather(query) {
    try {
        const geocodingUrl = `${CONFIG.GEOCODING_API_URL}/direct?q=${encodeURIComponent(query)}&limit=5&appid=${CONFIG.OPENWEATHER_API_KEY}`;
        const response = await fetch(geocodingUrl);
        
        if (!response.ok) {
            throw new Error('Geocoding request failed');
        }
        
        const locations = await response.json();
        
        if (locations && locations.length > 0) {
            // Convert OpenWeatherMap format to Google Places format for consistency
            const predictions = locations.map((location, index) => ({
                place_id: `owm_${location.lat}_${location.lon}`, // Custom ID for OpenWeatherMap results
                structured_formatting: {
                    main_text: location.name,
                    secondary_text: `${location.state ? location.state + ', ' : ''}${location.country}`
                },
                description: `${location.name}, ${location.state ? location.state + ', ' : ''}${location.country}`,
                geometry: {
                    location: {
                        lat: () => location.lat,
                        lng: () => location.lon
                    }
                },
                formatted_address: `${location.name}, ${location.state ? location.state + ', ' : ''}${location.country}`,
                isOpenWeatherResult: true // Flag to identify OpenWeatherMap results
            }));
            
            currentSuggestions = predictions;
            displayAutocompleteSuggestions(predictions);
        } else {
            showNoResults();
        }
    } catch (error) {
        console.error('OpenWeatherMap geocoding failed:', error);
        showNoResults();
    }
}

function showAutocompleteLoading() {
    const dropdown = document.getElementById('autocompleteDropdown');
    dropdown.innerHTML = `
        <div class="autocomplete-loading">
            <i class="fas fa-spinner"></i>
            <span>Searching locations...</span>
        </div>
    `;
    dropdown.classList.add('active');
}

function displayAutocompleteSuggestions(predictions) {
    const dropdown = document.getElementById('autocompleteDropdown');
    selectedSuggestionIndex = -1;
    
    if (predictions.length === 0) {
        showNoResults();
        return;
    }
    
    const suggestionsHTML = predictions.map((prediction, index) => {
        const mainText = prediction.structured_formatting.main_text;
        const secondaryText = prediction.structured_formatting.secondary_text || '';
        
        return `
            <div class="autocomplete-item" data-index="${index}" onclick="selectSuggestionByIndex(${index})">
                <i class="fas fa-map-marker-alt"></i>
                <div class="autocomplete-item-content">
                    <div class="autocomplete-item-name">${mainText}</div>
                    ${secondaryText ? `<div class="autocomplete-item-details">${secondaryText}</div>` : ''}
                </div>
            </div>
        `;
    }).join('');
    
    dropdown.innerHTML = suggestionsHTML;
    dropdown.classList.add('active');
}

function showNoResults() {
    const dropdown = document.getElementById('autocompleteDropdown');
    dropdown.innerHTML = `
        <div class="autocomplete-no-results">
            <i class="fas fa-search"></i>
            No locations found
        </div>
    `;
    dropdown.classList.add('active');
}

function updateSelectedSuggestion(suggestions) {
    suggestions.forEach((item, index) => {
        item.classList.toggle('selected', index === selectedSuggestionIndex);
    });
    
    // Scroll selected item into view
    if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
        suggestions[selectedSuggestionIndex].scrollIntoView({
            block: 'nearest',
            behavior: 'smooth'
        });
    }
}

function selectSuggestionByIndex(index) {
    if (currentSuggestions[index]) {
        selectSuggestion(currentSuggestions[index]);
    }
}

function selectSuggestion(prediction) {
    const cityInput = document.getElementById('cityInput');
    const mainText = prediction.structured_formatting.main_text;
    const secondaryText = prediction.structured_formatting.secondary_text || '';
    
    // Set the input value to the formatted address
    cityInput.value = prediction.formatted_address || `${mainText}${secondaryText ? ', ' + secondaryText : ''}`;
    
    hideAutocomplete();
    
    // Check if this is an OpenWeatherMap result (has coordinates directly)
    if (prediction.isOpenWeatherResult && prediction.geometry) {
        const lat = prediction.geometry.location.lat();
        const lon = prediction.geometry.location.lng();
        getWeatherByCoords(lat, lon);
        return;
    }
    
    // Handle Google Places result
    if (placesService && !prediction.isOpenWeatherResult) {
        const request = {
            placeId: prediction.place_id,
            fields: ['geometry', 'name', 'formatted_address']
        };
        
        placesService.getDetails(request, (place, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && place.geometry) {
                const lat = place.geometry.location.lat();
                const lon = place.geometry.location.lng();
                
                // Update input with full address for better context
                cityInput.value = place.formatted_address;
                
                // Get weather for this location
                getWeatherByCoords(lat, lon);
            } else {
                // Fallback to text search
                getWeather();
            }
        });
    } else {
        // Fallback to text search
        getWeather();
    }
}

function hideAutocomplete() {
    const dropdown = document.getElementById('autocompleteDropdown');
    dropdown.classList.remove('active');
    selectedSuggestionIndex = -1;
    currentSuggestions = [];
    
    // Clear timeout
    if (autocompleteTimeout) {
        clearTimeout(autocompleteTimeout);
    }
}

// Weather Animation Functions
// Old updateWeatherAnimations function removed - replaced with new activateWeatherAnimations

// Old animation functions removed - these were conflicting with the new weather-based system

// Old raindrop functions also removed

// Old snow functions removed - using new weather-based animation system

// Activate weather animations based on current conditions
function activateWeatherAnimations(weatherData) {
    console.log('=== WEATHER ANIMATION DEBUG ===');
    console.log('Weather data received:', weatherData);
    
    if (!weatherData || !weatherData.weather || !weatherData.weather[0]) {
        console.log('❌ No weather data available for animations');
        return;
    }
    
    // Clear all existing animations
    clearAllWeatherAnimations();
    
    const weatherId = weatherData.weather[0].id;
    const weatherMain = weatherData.weather[0].main.toLowerCase();
    const weatherDescription = weatherData.weather[0].description;
    const windSpeed = weatherData.wind ? weatherData.wind.speed * 3.6 : 0; // Convert to km/h
    const visibility = weatherData.visibility / 1000; // Convert to km
    
    console.log(`🌤️ Weather Details:`);
    console.log(`   - Main: ${weatherMain}`);
    console.log(`   - Description: ${weatherDescription}`);
    console.log(`   - ID: ${weatherId}`);
    console.log(`   - Wind Speed: ${windSpeed.toFixed(1)} km/h`);
    console.log(`   - Visibility: ${visibility.toFixed(1)} km`);
    
    // Activate animations based on weather conditions
    if (weatherId >= 200 && weatherId < 300) {
        // Thunderstorm conditions (200-299)
        console.log('⛈️ Activating THUNDERSTORM animations');
        activateAnimation('lightningAnimation');
        activateAnimation('rainAnimation');
        createRainDrops(30, true); // Heavy rain for thunderstorms
        
    } else if (weatherId >= 300 && weatherId < 400) {
        // Drizzle conditions (300-399)
        console.log('🌦️ Activating DRIZZLE animations');
        activateAnimation('rainAnimation');
        activateAnimation('mistAnimation');
        createRainDrops(15, false); // Light drizzle
        
    } else if (weatherId >= 500 && weatherId < 600) {
        // Rain conditions (500-599)
        console.log('🌧️ Activating RAIN animations');
        activateAnimation('rainAnimation');
        if (weatherId >= 520) {
            // Heavy rain
            createRainDrops(40, true);
            activateAnimation('cloudAnimation');
            console.log('   - Heavy rain with clouds');
        } else {
            // Moderate rain
            createRainDrops(25, false);
            console.log('   - Moderate rain');
        }
        
    } else if (weatherId >= 600 && weatherId < 700) {
        // Snow conditions (600-699)
        console.log('❄️ Activating SNOW animations');
        activateAnimation('snowAnimation');
        createSnowFlakes(20);
        if (weatherId >= 620) {
            // Heavy snow
            activateAnimation('cloudAnimation');
            console.log('   - Heavy snow with clouds');
        } else {
            console.log('   - Light to moderate snow');
        }
        
    } else if (weatherId >= 700 && weatherId < 800) {
        // Atmospheric conditions (700-799)
        console.log('🌫️ Activating ATMOSPHERIC animations');
        if (weatherId === 701 || weatherId === 741) {
            // Mist or Fog
            activateAnimation('mistAnimation');
            activateAnimation('fogAnimation');
            console.log('   - Mist/Fog effects');
        } else if (weatherId === 721) {
            // Haze
            activateAnimation('hazeAnimation');
            console.log('   - Haze effects');
        } else if (weatherId === 731 || weatherId === 761) {
            // Dust or Sand
            activateAnimation('windAnimation');
            console.log('   - Dust/Sand effects');
        } else if (weatherId === 771) {
            // Squalls
            activateAnimation('windAnimation');
            activateAnimation('cloudAnimation');
            console.log('   - Squall effects');
        }
        
    } else if (weatherId === 800) {
        // Clear sky
        console.log('☀️ Activating CLEAR SKY animations');
        activateAnimation('sunAnimation');
        
    } else if (weatherId > 800 && weatherId < 900) {
        // Cloudy conditions (801-804)
        console.log('☁️ Activating CLOUD animations');
        activateAnimation('cloudAnimation');
        if (weatherId === 801) {
            // Few clouds - also show sun
            activateAnimation('sunAnimation');
            console.log('   - Few clouds with sun');
        } else {
            console.log('   - Cloudy conditions');
        }
    } else {
        console.log('❓ Unknown weather condition, no animations activated');
    }
    
    // Additional wind animation for windy conditions
    if (windSpeed > 20) {
        activateAnimation('windAnimation');
        console.log('💨 Added wind animations (high wind speed)');
    }
    
    // Fog animation for low visibility
    if (visibility < 1) {
        activateAnimation('fogAnimation');
        console.log('🌫️ Added fog animations (low visibility)');
    }
    
    console.log('=== ANIMATION ACTIVATION COMPLETE ===');
}

// Clear all weather animations
function clearAllWeatherAnimations() {
    const animations = [
        'rainAnimation', 'snowAnimation', 'cloudAnimation', 
        'lightningAnimation', 'fogAnimation', 'sunAnimation',
        'windAnimation', 'mistAnimation', 'hazeAnimation'
    ];
    
    animations.forEach(animationId => {
        const element = document.getElementById(animationId);
        if (element) {
            element.classList.remove('active');
            // Clear dynamic content
            if (animationId === 'rainAnimation' || animationId === 'snowAnimation') {
                element.innerHTML = '';
            }
        }
    });
}

// Activate specific animation
function activateAnimation(animationId) {
    const element = document.getElementById(animationId);
    if (element) {
        element.classList.add('active');
    }
}

// Create rain drops dynamically
function createRainDrops(count, isHeavy = false) {
    const rainContainer = document.getElementById('rainAnimation');
    if (!rainContainer) return;
    
    rainContainer.innerHTML = ''; // Clear existing drops
    
    if (isHeavy) {
        rainContainer.classList.add('heavy-rain');
    }
    
    for (let i = 0; i < count; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = Math.random() * 100 + '%';
        drop.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
        drop.style.animationDelay = Math.random() * 2 + 's';
        rainContainer.appendChild(drop);
    }
}

// Create snow flakes dynamically
function createSnowFlakes(count) {
    const snowContainer = document.getElementById('snowAnimation');
    if (!snowContainer) return;
    
    snowContainer.innerHTML = ''; // Clear existing flakes
    
    const snowSymbols = ['❄', '❅', '❆', '✻', '✼', '❋'];
    
    for (let i = 0; i < count; i++) {
        const flake = document.createElement('div');
        flake.className = 'snow-flake';
        flake.textContent = snowSymbols[Math.floor(Math.random() * snowSymbols.length)];
        flake.style.left = Math.random() * 100 + '%';
        flake.style.fontSize = (Math.random() * 0.8 + 0.8) + 'rem';
        flake.style.animationDuration = (Math.random() * 3 + 2) + 's';
        flake.style.animationDelay = Math.random() * 2 + 's';
        snowContainer.appendChild(flake);
    }
}

// Initialize weather animations
function initializeWeatherAnimations() {
    console.log('Initializing weather animations...');
    
    // Check for reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        console.log('Reduced motion preference detected, animations will be minimal');
        return;
    }
    
    // Clear all animations on initialization
    clearAllWeatherAnimations();
    
    // Add event listener for reduced motion preference
    window.matchMedia('(prefers-reduced-motion: reduce)').addListener(function(e) {
        if (e.matches) {
            console.log('Reduced motion preference detected, animations will be minimal');
            clearAllWeatherAnimations();
        } else {
            console.log('No reduced motion preference detected, animations will be normal');
        }
    });
}

// Call initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeWeatherAnimations();
});

// Open Google Maps with current location
function openGoogleMaps() {
    if (!currentWeatherData) {
        alert('Please get weather data first to view the location on Google Maps.');
        return;
    }
    
    const lat = currentWeatherData.coord.lat;
    const lon = currentWeatherData.coord.lon;
    const cityName = currentWeatherData.name;
    const country = currentWeatherData.sys.country;
    
    // Create Google Maps URL with weather location
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}&zoom=12`;
    
    // Alternative URL with place name for better context
    const googleMapsUrlWithName = `https://www.google.com/maps/search/${encodeURIComponent(cityName + ', ' + country)}/@${lat},${lon},12z`;
    
    // Open in new tab/window
    window.open(googleMapsUrlWithName, '_blank', 'noopener,noreferrer');
    
    console.log(`Opening Google Maps for ${cityName}, ${country} at coordinates: ${lat}, ${lon}`);
}

// Export functions for global access
window.enterApp = enterApp;
window.getWeather = getWeather;
window.getCurrentLocation = getCurrentLocation;
window.toggleTheme = toggleTheme;
window.closeThemeModal = closeThemeModal;
window.selectSuggestionByIndex = selectSuggestionByIndex;
window.openGoogleMaps = openGoogleMaps;
