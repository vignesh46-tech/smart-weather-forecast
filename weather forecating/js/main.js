let apiKey = "1e3e8f230b6064d27976e41163a82b77";

// Main Weather + 6-Day Forecast
navigator.geolocation.getCurrentPosition(async function (position) {
    try {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        // 1️⃣ WEATHER API (with forecast)
        let url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        let respond = await fetch(url);
        let data = await respond.json();

        // --- Current weather ---
        document.getElementById("city-name").innerText = data.city.name;
        document.getElementById("metric").innerText = Math.floor(data.list[0].main.temp) + "°";
        document.querySelectorAll("#weather-main")[0].innerText = data.list[0].weather[0].description;
        document.querySelectorAll("#weather-main")[1].innerText = data.list[0].weather[0].description;
        document.getElementById("humidity").innerText = Math.floor(data.list[0].main.humidity);
        document.getElementById("feels-like").innerText = Math.floor(data.list[0].main.feels_like);
        document.getElementById("temp-min-today").innerText = Math.floor(data.list[0].main.temp_min) + "°";
        document.getElementById("temp-max-today").innerText = Math.floor(data.list[0].main.temp_max) + "°";

        // --- Weather icons ---
        let weatherImg = document.querySelector(".weather-icon");
        let weatherImgs = document.querySelector(".weather-icons");
        let condition = data.list[0].weather[0].main.toLowerCase();

        if (condition.includes("rain")) { weatherImg.src = "img/rain.png"; weatherImgs.src = "img/rain.png"; }
        else if (condition.includes("clear")) { weatherImg.src = "img/sun.png"; weatherImgs.src = "img/sun.png"; }
        else if (condition.includes("snow")) { weatherImg.src = "img/snow.png"; weatherImgs.src = "img/snow.png"; }
        else if (condition.includes("cloud")) { weatherImg.src = "img/cloud.png"; weatherImgs.src = "img/cloud.png"; }
        else if (condition.includes("mist") || condition.includes("fog")) { weatherImg.src = "img/mist.png"; weatherImgs.src = "img/mist.png"; }
        else if (condition.includes("haze")) { weatherImg.src = "img/haze.png"; weatherImgs.src = "img/haze.png"; }
        else { weatherImg.src = "img/sun.png"; weatherImgs.src = "img/sun.png"; }

        // 2️⃣ 6-DAY FORECAST
        const dailyForecasts = {};
        data.list.forEach(item => {
            const date = item.dt_txt.split(' ')[0];
            const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            const day = new Date(date).getDay();

            if (!dailyForecasts[date]) {
                dailyForecasts[date] = {
                    day_today: dayName[day],
                    temperature: Math.floor(item.main.temp) + "°",
                    description: item.weather[0].description,
                    weatherImg: item.weather[0].main.toLowerCase()
                };
            }
        });

        let forecastHTML = "";
        for (const date in dailyForecasts) {
            let imgSrc = "img/sun.png";
            switch (dailyForecasts[date].weatherImg) {
                case "rain": imgSrc = "img/rain.png"; break;
                case "snow": imgSrc = "img/snow.png"; break;
                case "clouds": case "smoke": imgSrc = "img/cloud.png"; break;
                case "mist": imgSrc = "img/mist.png"; break;
                case "haze": imgSrc = "img/haze.png"; break;
                case "thunderstorm": imgSrc = "img/thunderstorm.png"; break;
            }

            forecastHTML += `
                <div class="weather-forecast-box">
                    <div class="day-weather"><span>${dailyForecasts[date].day_today}</span></div>
                    <div class="weather-icon-forecast"><img src="${imgSrc}" /></div>
                    <div class="temp-weather"><span>${dailyForecasts[date].temperature}</span></div>
                    <div class="weather-main-forecast">${dailyForecasts[date].description}</div>
                </div>`;
        }

        document.getElementById('future-forecast-box').innerHTML = forecastHTML;

        // Save coordinates globally for button fetches
        window.userLat = lat;
        window.userLon = lon;

    } catch (error) {
        console.error("Error:", error);
        alert("Unable to fetch weather data. Please check your internet connection.");
    }
}, 
() => {
    alert("Please enable your location and refresh the page.");
});

// 3️⃣ ON-DEMAND AQI
async function getAQI() {
    try {
        const lat = window.userLat, lon = window.userLon;
        if (!lat || !lon) return alert("Location not available yet.");

        const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
        const res = await fetch(aqiUrl);
        const data = await res.json();

        const aqiValue = data.list[0].main.aqi;
        const aqiText = ["Good", "Fair", "Moderate", "Poor", "Very Poor"][aqiValue - 1];

        document.getElementById("aqi").innerText = `Air Quality: ${aqiText} (${aqiValue})`;
    } catch (err) {
        console.error(err);
        alert("Unable to fetch AQI data.");
    }
}

// 4️⃣ ON-DEMAND POLLEN
async function getPollen() {
    try {
        const lat = window.userLat, lon = window.userLon;
        if (!lat || !lon) return alert("Location not available yet.");

        const pollenUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5,allergens`;
        const res = await fetch(pollenUrl);
        const data = await res.json();

        let pollenValue = data.hourly?.pm10?.[0] || "N/A";
        document.getElementById("pollen").innerText = `Pollen Level: ${pollenValue}`;
    } catch (err) {
        console.error(err);
        alert("Unable to fetch Pollen data.");
    }
}
