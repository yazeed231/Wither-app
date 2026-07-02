//* ===== Definition elements & variables: =====

const unitsBtn = document.querySelector("#unitsBtn");
const unitsMenu = document.querySelector("#dropdown-menu");
const unitsSections = document.querySelectorAll(".dropdown-section");
const daysListBtn = document.querySelector(".day-btn");
const daysList = document.querySelector(".days-list");
const daysBtns = document.querySelectorAll(".day-item");
const cityInput = document.querySelector(".search-bar input");
const geocodingUrl = "https://geocoding-api.open-meteo.com/v1/search?name=";
const weatherUrl = "https://api.open-meteo.com/v1/forecast";
const searchBtn = document.querySelector(".search-btn");
const countryName = document.querySelector(".the-city");
const currentTemp = document.querySelector(".weather-degree i");
const currentHistory = document.querySelector(".the-history");
const feelsLikeValue = document.querySelector(".feels-like-item .item-info");
const humidityValue = document.querySelector(".humidity-item .item-info");
const windSpeedValue = document.querySelector(".wind-item .item-info");
const hourlyItems = document.querySelectorAll("#hours-degrees .day-card");
const hourlyContainer = document.querySelector("#hours-degrees");
const notFoundMessage = document.querySelector(".not-found-mesg");
const spinner = document.querySelector("#loading-spinner");
const mainContainer = document.querySelector("#main-app-container");
const precipitationValue = document.querySelector(
  ".precipitation-item .item-info",
);
const dailyItems = document.querySelectorAll(
  ".daily-forecast-items-container .item",
);
const theLiveWeatherIcon = document.querySelector(
  ".weather-stat .weather-stat-img",
);

let currentWeatherData = null;
let temperatureUnit = "celsius";
let windSpeedUnit = "kmh";
let precipitationUnit = "mm";

//* ===== Units list display event: =====

unitsBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (unitsMenu.style.display === "none") {
    unitsMenu.style.display = "block";
  } else {
    unitsMenu.style.display = "none";
  }
});

//* ===== Units list active event: =====

unitsSections.forEach((section) => {
  const sectionBtns = section.querySelectorAll(".dropdown-item");
  sectionBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      sectionBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const btnText = btn.textContent.toLowerCase();

      if (section.classList.contains("temperature-section")) {
        temperatureUnit = btnText.includes("celsius")
          ? "celsius"
          : "fahrenheit";
      } else if (section.classList.contains("wind-section")) {
        windSpeedUnit = btnText.includes("km/h") ? "kmh" : "mph";
      } else if (
        section.classList.contains("precipitation-section") ||
        btnText.includes("millimeters") ||
        btnText.includes("inches")
      ) {
        precipitationUnit =
          btnText.includes("millimeters") || btnText.includes("mm")
            ? "mm"
            : "inch";
      }

      if (
        countryName.textContent &&
        countryName.textContent !== "Berlin, Germany"
      ) {
        const currentCity = countryName.textContent.split(",")[0];
        searchCity(currentCity);
      }
    });
  });
});

//* ===== Days button event: =====

daysListBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (daysList.style.display === "none") {
    daysList.style.display = "block";
  } else {
    daysList.style.display = "none";
  }
});

//* ===== Days button event: =====

daysBtns.forEach((btn, i) => {
  btn.addEventListener("click", () => {
    daysListBtn.firstChild.textContent = btn.textContent;

    if (currentWeatherData) {
      const selectedDay = currentWeatherData.daily.time[i];
      updateHourlyWeather(currentWeatherData, selectedDay);
    }
  });
});

//* ===== Smart close menus event: =====

window.addEventListener("click", () => {
  unitsMenu.style.display = "none";
  daysList.style.display = "none";
});

//* ===== Fetch weather data: =====

async function searchCity(cityName) {
  spinner.style.display = "flex";
  mainContainer.style.display = "none";
  notFoundMessage.style.display = "none";

  const response = await fetch(
    `${geocodingUrl}${cityName}&count=1&language=en`,
  );
  const geoData = await response.json();

  if (!geoData.results) {
    mainContainer.style.display = "none";
    notFoundMessage.style.display = "block";
    return;
  }

  const lat = geoData.results[0].latitude;
  const lon = geoData.results[0].longitude;

  const weatherResponse = await fetch(
    `${weatherUrl}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`,
  );

  const weatherData = await weatherResponse.json();
  currentWeatherData = weatherData;

  const fullCityName = `${geoData.results[0].name}, ${geoData.results[0].country}`;

  spinner.style.display = "none";
  mainContainer.style.display = "grid";

  updateCurrentWeather(weatherData, fullCityName);
}

//* ===== Search button event: =====

searchBtn.addEventListener("click", () => {
  const cityName = cityInput.value.trim();

  if (cityName) {
    searchCity(cityName);
    cityInput.value = "";
  }
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

//* Update weather icon function =====

function updateWeatherIcon(weatherCode) {
  if (weatherCode === 0) {
    return { src: "./images/icon-sunny.webp", alt: "Sunny" };
  } else if (weatherCode >= 1 && weatherCode <= 3) {
    return { src: "./images/icon-partly-cloudy.webp", alt: "Cloudy" };
  } else if (weatherCode === 45 || weatherCode === 48) {
    return { src: "./images/icon-fog.webp", alt: "Foggy" };
  } else if (
    (weatherCode >= 51 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82)
  ) {
    return { src: "./images/icon-rain.webp", alt: "Rainy" };
  } else if (
    (weatherCode >= 71 && weatherCode <= 77) ||
    (weatherCode >= 85 && weatherCode <= 86)
  ) {
    return { src: "./images/icon-snow.webp", alt: "Snowy" };
  } else if (weatherCode >= 95) {
    return { src: "./images/icon-storm.webp", alt: "Thunderstorm" };
  }
  return { src: "./images/icon-sunny.webp", alt: "Clear" };
}
//* ===== Update weather function =====

function updateCurrentWeather(data, cityName) {
  const tUnit = temperatureUnit === "celsius" ? "°C" : "°F";
  const wUnit = windSpeedUnit === "kmh" ? "km/h" : "mph";
  const pUnit = precipitationUnit === "mm" ? "mm" : "inch";

  countryName.textContent = cityName;
  currentTemp.textContent = `${Math.round(data.current.temperature_2m)}${tUnit}`;

  const today = new Date();
  const options = {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  };

  const formattedDate = today.toLocaleDateString("en-US", options);

  feelsLikeValue.textContent = `${Math.round(data.current.apparent_temperature)}${tUnit}`;
  humidityValue.textContent = `${data.current.relative_humidity_2m}%`;
  windSpeedValue.textContent = `${data.current.wind_speed_10m} ${wUnit}`;
  precipitationValue.textContent = `${data.current.precipitation} ${pUnit}`;

  currentHistory.textContent = formattedDate;

  const currentWeatherCode = data.current.weather_code;
  const currentIconData = updateWeatherIcon(currentWeatherCode);
  theLiveWeatherIcon.src = currentIconData.src;
  theLiveWeatherIcon.alt = currentIconData.alt;

  updateForecastDays(data);
  updateHourlyWeather(data, data.daily.time[0]);
}

//* ===== Forecast days update function =====

function updateForecastDays(data) {
  dailyItems.forEach((item, i) => {
    const apiDate = data.daily.time[i];
    const currentDate = new Date(apiDate);
    const dayName = currentDate.toLocaleDateString("en-US", {
      weekday: "short",
    });
    const fullDayName = currentDate.toLocaleDateString("en-US", {
      weekday: "long",
    });
    const dayElement = item.querySelector(".day");
    const maxTempElement = item.querySelector(".highest-degree");
    const minTempElement = item.querySelector(".lowest-degree");
    const elementIcon = item.querySelector(".weather-stat-img");
    const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
    const minTemp = Math.round(data.daily.temperature_2m_min[i]);
    const dayWeatherCode = data.daily.weather_code[i];
    const dayIconData = updateWeatherIcon(dayWeatherCode);

    dayElement.textContent = dayName;
    maxTempElement.textContent = `${maxTemp}°`;
    minTempElement.textContent = `${minTemp}°`;
    elementIcon.src = dayIconData.src;
    elementIcon.alt = dayIconData.alt;

    if (daysBtns[i]) {
      daysBtns[i].textContent = fullDayName;
    }
  });
}

//* ====== Update hourly weather stat function ======

function updateHourlyWeather(data, targetDate) {
  if (!targetDate) {
    targetDate = data.daily.time[0];
  }

  const filteredHours = data.hourly.time
    .map((time, i) => ({
      time: time,
      temp: data.hourly.temperature_2m[i],
      weatherCode: data.hourly.weather_code[i],
    }))
    .filter((hour) => hour.time.startsWith(targetDate));

  hourlyContainer.innerHTML = "";

  filteredHours.forEach((hour) => {
    const hourDate = new Date(hour.time);
    let hourDisplay = hourDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });

    const iconData = updateWeatherIcon(hour.weatherCode);

    const card = document.createElement("div");
    card.className = "item day-card";
    card.innerHTML = `
      <div class="left-side">
        <img src="${iconData.src}" alt="${iconData.alt}" class="weather-stat-img" />
        <p class="the-time">${hourDisplay}</p>
      </div>
      <div class="right-side">
        <p class="the-degree">${Math.round(hour.temp)}${temperatureUnit === "celsius" ? "°" : "°F"}</p>
      </div>
    `;

    hourlyContainer.appendChild(card);
  });
}
