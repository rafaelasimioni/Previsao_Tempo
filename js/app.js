document.getElementById('weather-form').addEventListener('submit', function(event) {
    event.preventDefault();
    const city = document.getElementById('city-input').value.trim();
    if (city) {
        getWeather(city);
    }
});

async function getWeather(city) {
    const display = document.getElementById('weather-display');
    display.innerHTML = '<div class="loading"></div><p>Carregando dados meteorológicos...</p>';

    try {
        // Geocoding to get lat/long
        const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&language=pt`);
        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            display.innerHTML = '<div class="error-message">Cidade não encontrada. Verifique se o nome está correto.</div>';
            return;
        }
        
        const { latitude, longitude, name } = geoData.results[0];
        
        // Fetch weather
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`);
        const weatherData = await weatherResponse.json();
        
        const { temperature, weathercode, windspeed } = weatherData.current_weather;
        
        // Map weather code to description and icon
        const weatherDataMap = {
            0: { desc: 'Céu limpo', icon: '☀️' },
            1: { desc: 'Principalmente limpo', icon: '🌤️' },
            2: { desc: 'Parcialmente nublado', icon: '⛅' },
            3: { desc: 'Nublado', icon: '☁️' },
            45: { desc: 'Névoa', icon: '🌫️' },
            48: { desc: 'Névoa com geada', icon: '🌫️' },
            51: { desc: 'Garoa leve', icon: '🌦️' },
            53: { desc: 'Garoa moderada', icon: '🌦️' },
            55: { desc: 'Garoa intensa', icon: '🌦️' },
            56: { desc: 'Garoa congelante leve', icon: '🌨️' },
            57: { desc: 'Garoa congelante intensa', icon: '🌨️' },
            61: { desc: 'Chuva leve', icon: '🌧️' },
            63: { desc: 'Chuva moderada', icon: '🌧️' },
            65: { desc: 'Chuva forte', icon: '🌧️' },
            66: { desc: 'Chuva congelante leve', icon: '🌨️' },
            67: { desc: 'Chuva congelante forte', icon: '🌨️' },
            71: { desc: 'Neve leve', icon: '❄️' },
            73: { desc: 'Neve moderada', icon: '❄️' },
            75: { desc: 'Neve forte', icon: '❄️' },
            77: { desc: 'Grãos de neve', icon: '❄️' },
            80: { desc: 'Chuva leve', icon: '🌧️' },
            81: { desc: 'Chuva moderada', icon: '🌧️' },
            82: { desc: 'Chuva forte', icon: '🌧️' },
            85: { desc: 'Neve leve', icon: '❄️' },
            86: { desc: 'Neve forte', icon: '❄️' },
            95: { desc: 'Tempestade', icon: '⛈️' },
            96: { desc: 'Tempestade com granizo leve', icon: '⛈️' },
            99: { desc: 'Tempestade com granizo forte', icon: '⛈️' }
        };
        
        const weatherInfo = weatherDataMap[weathercode] || { desc: 'Desconhecido', icon: '❓' };
        
        display.innerHTML = `
            <div class="weather-card">
                <h2>${name}</h2>
                <div class="weather-info">
                    <div class="weather-item">
                        <span class="weather-icon">${weatherInfo.icon}</span>
                        <span class="temperature">${temperature}°C</span>
                    </div>
                    <div class="weather-item">
                        <span>${weatherInfo.desc}</span>
                    </div>
                    <div class="weather-item">
                        <span>💨 Vento: ${windspeed} km/h</span>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        display.innerHTML = '<div class="error-message">Erro ao buscar dados meteorológicos. Tente novamente.</div>';
        console.error(error);
    }
}