# Zephyr Weather App 🌤️

**Intelligent Weather Reimagined**

A comprehensive, modern weather application featuring real-time weather data, interactive maps, air quality monitoring, UV index tracking, and personalized lifestyle recommendations.

![Zephyr Weather App](https://via.placeholder.com/800x400/667eea/ffffff?text=Zephyr+Weather+App)

## ✨ Features

### 🌟 Core Weather Features
- **Real-time Weather Data** - Current conditions, temperature, humidity, wind speed
- **5-Day Forecast** - Extended weather predictions with detailed information
- **Weather Icons** - Dynamic icons that change based on weather conditions
- **Location Services** - GPS-based location detection and manual city search
- **Smart Location Search** - Google Places autocomplete with intelligent suggestions

### 🗺️ Interactive Maps
- **Google Maps Integration** - Interactive weather maps with location markers
- **Weather Overlays** - Visual representation of weather patterns
- **Custom Markers** - Temperature display on map markers

### 🌡️ Advanced Metrics
- **UV Index** - Real-time UV radiation levels with safety recommendations
- **Air Quality Index (AQI)** - PM2.5, PM10 monitoring with health advisories
- **Atmospheric Pressure** - Visual pressure gauge with trend indicators
- **Cloud Coverage** - Percentage and visual representation
- **Visibility** - Current visibility conditions
- **Feels Like Temperature** - Apparent temperature with explanations

### 💡 Smart Features
- **Lifestyle Tips** - Weather-based recommendations for activities and safety
- **Theme Switching** - 5 beautiful themes (Ocean Breeze, Golden Sunset, Forest Green, Midnight Blue, Aurora)
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile devices
- **Glassmorphism UI** - Modern, translucent design with blur effects

### 🎨 Design Features
- **Title Card** - Elegant app introduction inspired by the provided design
- **Animated Icons** - Smooth animations and transitions throughout the app
- **Multiple Themes** - Customizable color schemes and backgrounds
- **Modern Typography** - Clean, readable fonts with proper hierarchy

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection for API calls
- OpenWeatherMap API key
- Google Maps API key

### API Keys Setup

1. **OpenWeatherMap API Key** (Required)
   - Visit [OpenWeatherMap](https://openweathermap.org/api)
   - Sign up for a free account
   - Generate an API key
   - The free tier includes:
     - Current weather data
     - 5-day forecast
     - Air pollution data
     - UV index data
     - Geocoding API (for location search)

2. **Google Maps API Key** (Optional)
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable the following APIs:
     - Maps JavaScript API
     - Places API (for enhanced location search)
   - Create credentials (API key)
   - Restrict the API key to your domain for security
   - **Note**: If you don't have Google Maps API, the app will use OpenWeatherMap's geocoding for location search and hide the map section

### Installation

1. **Clone or Download**
   ```bash
   git clone <repository-url>
   cd zephyr-weather
   ```

2. **Configure API Keys**
   The OpenWeatherMap API key is already configured in `script.js`. If you want to add Google Maps support:
   
   a. **For Google Maps** (Optional):
   - Uncomment the Google Maps script in `index.html`:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places"></script>
   ```
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual Google Maps API key
   
   b. **OpenWeatherMap API key is already set** in `script.js`:
   ```javascript
   OPENWEATHER_API_KEY: 'b77d1c2d29a5834cb6c5e63cac2f37af'
   ```

3. **Launch the App**
   - Open `index.html` in a web browser
   - Or use a local server:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js (http-server)
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```

## 📱 Usage Guide

### Getting Started
1. **Launch the App** - Open the application to see the beautiful title card
2. **Enter App** - Click "Enter App" to access the main weather interface
3. **Search Location** - Enter a city name or use the location button for GPS detection
4. **Explore Features** - Browse through weather cards, maps, and lifestyle tips

### Navigation
- **Smart Search Bar** - Type any location and get intelligent autocomplete suggestions
- **Location Button** - GPS icon in the header for current location
- **Theme Button** - Palette icon to switch between 5 different themes

### Smart Location Search
- **Autocomplete Suggestions** - Real-time location suggestions as you type
- **Keyboard Navigation** - Use arrow keys to navigate suggestions, Enter to select
- **Worldwide Coverage** - Search for any city or location globally
- **Detailed Information** - Shows city names with country/state context

### Weather Cards
- **Main Weather** - Large card showing current temperature and conditions
- **UV Index** - Sun protection recommendations with color-coded levels
- **Air Quality** - Health advisories based on PM2.5 and PM10 levels
- **Pressure** - Atmospheric pressure with visual gauge
- **Feels Like** - Apparent temperature with explanations
- **Sun Times** - Sunrise and sunset times
- **Cloud Cover** - Percentage with visual representation

### Lifestyle Tips
Smart recommendations based on current weather conditions:
- **Sun Protection** - UV safety and clothing recommendations
- **Activity Suggestions** - Indoor/outdoor activity recommendations
- **Safety Alerts** - Weather-related safety precautions
- **Health Tips** - Air quality and temperature-based health advice

## 🎨 Themes

Choose from 5 beautiful themes:

1. **Ocean Breeze** (Default) - Blue gradient with ocean vibes
2. **Golden Sunset** - Warm orange and pink gradients
3. **Forest Green** - Nature-inspired green tones
4. **Midnight Blue** - Dark theme for night usage
5. **Aurora** - Bright blue with aurora-like effects

## 🔧 Customization

### Adding New Themes
1. Add CSS variables in `styles.css`:
   ```css
   [data-theme="mytheme"] {
       --primary-gradient: linear-gradient(135deg, #color1, #color2);
       --accent-color: #accentcolor;
       /* ... other variables */
   }
   ```

2. Add theme option in HTML:
   ```html
   <div class="theme-option" data-theme="mytheme">
       <div class="theme-preview mytheme-preview"></div>
       <span>My Theme</span>
   </div>
   ```

### Adding New Lifestyle Tips
Modify the `LIFESTYLE_TIPS` object in `script.js`:
```javascript
const LIFESTYLE_TIPS = {
    // ... existing tips
    newCondition: [
        {
            icon: 'fas fa-icon-name',
            title: 'Tip Title',
            content: 'Tip description and recommendations.'
        }
    ]
};
```

## 📊 API Data Sources

- **Weather Data**: OpenWeatherMap API
- **Air Quality**: OpenWeatherMap Air Pollution API
- **UV Index**: OpenWeatherMap UV Index API
- **Maps**: Google Maps JavaScript API
- **Icons**: Font Awesome 6.4.0

## 🌐 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📱 Responsive Design

The app is fully responsive and works on:
- **Desktop** - Full feature set with large displays
- **Tablet** - Optimized layout for medium screens
- **Mobile** - Touch-friendly interface with simplified navigation

## 🔒 Security Features

- **API Key Protection** - Instructions for proper API key management
- **HTTPS Ready** - Secure connections for all API calls
- **Input Validation** - Sanitized user inputs for city searches
- **Error Handling** - Graceful error handling for API failures

## 🚀 Performance Features

- **Lazy Loading** - Efficient resource loading
- **Caching** - Browser caching for better performance
- **Optimized Images** - Efficient icon and image loading
- **Smooth Animations** - Hardware-accelerated CSS animations

## 🛠️ Development

### File Structure
```
zephyr-weather/
├── index.html          # Main HTML structure
├── styles.css          # All CSS styles and themes
├── script.js           # JavaScript functionality
└── README.md          # Documentation
```

### Key Components
- **Title Card** - App introduction and branding
- **Weather Display** - Main weather information cards
- **Theme System** - Dynamic theme switching
- **API Integration** - Weather and map data fetching
- **Responsive Layout** - Mobile-first design approach

## 🐛 Troubleshooting

### Common Issues

1. **Weather data not loading**
   - Check your OpenWeatherMap API key
   - Ensure internet connection is stable
   - Verify the city name is spelled correctly

2. **Maps not displaying**
   - Verify Google Maps API key is correct
   - Check if Maps JavaScript API is enabled
   - Ensure the API key has proper restrictions

3. **Location services not working**
   - Enable location permissions in browser
   - Use HTTPS for geolocation to work
   - Check if location services are enabled on device

4. **Themes not switching**
   - Clear browser cache
   - Check for JavaScript errors in console
   - Ensure theme CSS is properly loaded

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure all API keys are properly configured
4. Verify internet connection and API service status

## 🎯 Future Enhancements

- Weather alerts and notifications
- Historical weather data
- Weather radar integration
- Social sharing features
- Progressive Web App (PWA) support
- Offline functionality
- Weather widgets
- Multi-language support

---

**Zephyr Weather App** - Intelligent Weather Reimagined 🌤️

Built with ❤️ using modern web technologies
