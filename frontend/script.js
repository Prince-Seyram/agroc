if (document.getElementById('registerForm')) {
  document.getElementById('registerForm').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        name: form.name.value,
        email: form.email.value,
        password: form.password.value,
        city: form.city.value
      })
    });
    const data = await res.json();
    document.getElementById('registerMsg').innerText = data.message || data.error;
    if ((data.success || data.token) && data.token && data.user) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location = 'climate.html';
    }
  };
}


if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        email: form.email.value,
        password: form.password.value
      })
    });
    const data = await res.json();
    if (data.token && data.user) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location = 'climate.html';
    } else {
      document.getElementById('loginMsg').innerText = data.error;
    }
  };
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location = 'login.html';
}

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch (e) {
    return null;
  }
}


function renderWelcome() {
  const user = getProfile();
  if (user && document.getElementById("welcome")) {
    document.getElementById(
      "welcome"
    ).innerHTML = `<h2>Welcome, ${user.name || ""}!</h2>
    <p><b>Email:</b> ${user.email || "N/A"}<br><b>City:</b> ${user.city || "N/A"}</p>`;
  }
}

function renderPlantations() {
  if (document.getElementById("plantations")) {
    document.getElementById("plantations").innerHTML = "<em>Your plantations info here.</em>";
  }
}


const OPENWEATHER_API_KEY = "47f812351a3a7968f023ab58161b2374";

async function fetchWeather() {
  const user = getProfile();
  const weatherDiv = document.getElementById("weatherResult");
  if (!user || !user.city) {
    if (weatherDiv) weatherDiv.innerHTML = "No city specified in your profile.";
    return;
  }
  if (weatherDiv) weatherDiv.innerHTML = "Checking weather...";

  try {
    const resp = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        user.city
      )}&appid=${OPENWEATHER_API_KEY}&units=metric`
    );
    if (!resp.ok) throw new Error("Weather unavailable.");
    const data = await resp.json();
    if (weatherDiv) weatherDiv.innerHTML = `
      <b>Weather in ${user.city}:</b> ${data.weather[0].description}<br>
      <b>Temperature:</b> ${Math.round(data.main.temp)}°C<br>
      <b>Humidity:</b> ${data.main.humidity}%
    `;
  } catch (err) {
    if (weatherDiv) weatherDiv.innerHTML = `<span style="color:red;">${err.message}</span>`;
  }
}

function renderClimateChart() {
  if (document.getElementById("climateChart")) {
    document.getElementById("climateChart").innerHTML =
      "<em>Climate chart will appear here.</em>";
  }
}


async function fetchSimpleForecast() {
  const user = getProfile();
  const forecastDiv = document.getElementById("simpleForecast");
  if (!user || !user.city) {
    if (forecastDiv) forecastDiv.innerHTML = "No city specified in your profile.";
    return;
  }
  if (forecastDiv) forecastDiv.innerHTML = "Checking forecast...";

  try {
    
    const resp = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
        user.city
      )}&appid=${OPENWEATHER_API_KEY}&units=metric`
    );
    if (!resp.ok) throw new Error("Forecast unavailable.");
    const data = await resp.json();

    let rainEvents = [];
    let drought = true;
    let severeEvent = null;

    for (let item of data.list) {
      const dt = new Date(item.dt * 1000);
      const dateStr = dt.toLocaleDateString();

      if (item.weather.some(w => w.main === "Rain" || w.main === "Thunderstorm")) {
        drought = false;
        let desc = "mild";
        if (item.rain && item.rain["3h"] && item.rain["3h"] > 15) desc = "severe";
        else if (item.rain && item.rain["3h"] && item.rain["3h"] > 5) desc = "heavy";
        else if (item.rain && item.rain["3h"] && item.rain["3h"] > 1) desc = "moderate";
        rainEvents.push({date: dateStr, time: dt.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}), desc});
      }
      if (item.weather.some(w => w.main === "Thunderstorm" || w.main === "Tornado")) {
        severeEvent = {date: dateStr, type: item.weather[0].main, desc: item.weather[0].description};
      }
    }

    let output = "";

    if (rainEvents.length > 0) {
      const firstRain = rainEvents[0];
      output += `There will be ${firstRain.desc} rain on ${firstRain.date} at ${firstRain.time}.<br>`;
      if (rainEvents.length > 1) {
        output += `Rain is expected on other days too.<br>`;
      }
    }

    if (severeEvent) {
      output += `Severe weather alert: ${severeEvent.type} (${severeEvent.desc}) expected on ${severeEvent.date}.<br>`;
    }

    if (drought && rainEvents.length === 0) {
      output += `No rain is expected in the coming days. There may be mild drought conditions.<br>`;
    }

    if (!output) {
      output = "No significant weather changes are expected in the coming days.";
    }

    if (forecastDiv) forecastDiv.innerHTML = output;

  } catch (err) {
    if (forecastDiv) forecastDiv.innerHTML = `<span style="color:red;">${err.message}</span>`;
  }
}


if (window.location.pathname.endsWith("climate.html")) {
  window.onload = function() {
    if (!localStorage.getItem('token')) {
      window.location = 'login.html';
      return;
    }
    renderWelcome();
    renderPlantations();
    fetchWeather();
    renderClimateChart();
    fetchSimpleForecast(); // Plain-language summary for farmers
  };
}
if (window.location.pathname.endsWith("profile.html")) {
  window.onload = function() {
    if (!localStorage.getItem('token')) {
      window.location = 'login.html';
      return;
    }
    renderWelcome();
    renderPlantations();
  };
}