$(document).ready(function () {

const cityMap = {
  '서울': 'Seoul',
  '부산': 'Busan',
  '인천': 'Incheon',
  '대구': 'Daegu',
  '대전': 'Daejeon',
  '광주': 'Gwangju',
  '제주': 'Jeju',
  '도쿄': 'Tokyo',
  '오사카': 'Osaka',
  '뉴욕': 'New York',
  '런던': 'London',
  '파리': 'Paris'
};

let tempC = null;
let tempFeelC = null;
let isCelsius = true;

function toF(c) {
  return Math.round((c * 9 / 5 + 32) * 10) / 10;
}

function renderTemp() {
  if (tempC === null) return;

  if (isCelsius) {
    $('#temp').text(tempC);
    $('#feel').text(tempFeelC);
    $('#ondo').text('°C');
    $('#ondoB').text('°F로 변경');
  } else {
    $('#temp').text(toF(tempC));
    $('#feel').text(toF(tempFeelC));
    $('#ondo').text('°F');
    $('#ondoB').text('°C로 변경');
  }
}

function showStatus(type, message) {
  $('#status')
    .removeClass('error loading notfound fail')
    .addClass(type)
    .text(message)
    .show();
}

function hideStatus() {
  $('#status').hide();
}

function getWeatherText(code) {
  if (code === 0) return '☀️ 맑음';
  if (code <= 3) return '⛅ 흐림';
  if (code <= 48) return '🌫 안개';
  if (code <= 57) return '🌦 이슬비';
  if (code <= 67) return '🌧 비';
  if (code <= 77) return '❄️ 눈';
  if (code <= 82) return '🌧 소나기';
  if (code <= 86) return '❄️ 눈 소나기';
  return '⛈ 뇌우';
}

async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`;
  const res = await fetch(url);
  const data = await res.json();
  return data.current;
}

function showWeather(place, current) {
  tempC = current.temperature_2m;
  tempFeelC = current.apparent_temperature;

  $('#cityN').text(`${place.name}, ${place.country}`);
  $('#desc').text(getWeatherText(current.weather_code));
  renderTemp();
  $('#subdo').text(current.relative_humidity_2m);
  $('#wind').text(current.wind_speed_10m);
  $('#weather').show();
}
async function getCoords(city) {
  const q = cityMap[city] || city;
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ko`;
  const res = await fetch(url);
  const data = await res.json();

  if (!data.results) {
    return null;
  }
  return data.results[0];
}

async function search() {
  const city = $('#city').val().trim();

  if (city === '') {
    showStatus('error', '도시명을 입력해주세요.');
    return;
  }

  showStatus('loading', '불러오는 중...');

  try {
    const place = await getCoords(city);

    if (place === null) {
      showStatus('notfound', `'${city}' 도시를 찾을 수 없습니다.`);
      return;
    }

    const current = await getWeather(place.latitude, place.longitude);
    showWeather(place, current);
    hideStatus();

  } catch (err) {
    showStatus('fail', '오류가 발생했습니다.');
  }
}

$('#searchB').on('click', search);

$('#city').on('keypress', function (e) {
  if (e.key === 'Enter') {
    search();
  } 
});

$('#ondoB').on('click', function () {
  isCelsius = !isCelsius;
  $(this).toggleClass('active');
  renderTemp();
});
});