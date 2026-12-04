const $=id=>document.getElementById(id);
let place={name:"باکو",admin:"جمهوری آذربایجان",lat:40.4093,lon:49.8671,tz:"Asia/Baku"};
let forecast=null;
const codeMap={0:["صاف","☀️"],1:["عمدتاً صاف","🌤️"],2:["نیمه‌ابری","⛅"],3:["ابری","☁️"],45:["مه","🌫️"],48:["مه یخ‌زده","🌫️"],51:["نم‌نم باران خفیف","🌦️"],53:["نم‌نم باران","🌦️"],55:["نم‌نم باران شدید","🌧️"],56:["باران یخ‌زن","🌧️"],57:["باران یخ‌زن شدید","🌧️"],61:["باران خفیف","🌦️"],63:["باران","🌧️"],65:["باران شدید","🌧️"],66:["باران یخ‌زن خفیف","🌧️"],67:["باران یخ‌زن شدید","🌧️"],71:["برف خفیف","🌨️"],73:["برف","🌨️"],75:["برف سنگین","❄️"],77:["دانه‌های برف","🌨️"],80:["رگبار خفیف","🌦️"],81:["رگبار","🌧️"],82:["رگبار شدید","⛈️"],85:["رگبار برف","🌨️"],86:["رگبار برف شدید","❄️"],95:["رعدوبرق","⛈️"],96:["رعدوبرق و تگرگ","⛈️"],99:["رعدوبرق و تگرگ شدید","⛈️"]};
const condition=c=>codeMap[c]||["متغیر","🌡️"];
const n=(v,d=0)=>Number(v).toLocaleString("fa-IR",{maximumFractionDigits:d,minimumFractionDigits:d});
const timeFa=t=>new Date(t).toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"});
const dayFa=d=>new Date(d+"T12:00:00").toLocaleDateString("fa-IR",{weekday:"long"});
async function loadForecast(){
 $("currentBody").innerHTML='<div class="loading">دریافت داده‌های جاری…</div>';
 const p=new URLSearchParams({latitude:place.lat,longitude:place.lon,current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m",hourly:"temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m",daily:"weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",timezone:place.tz||"auto",forecast_days:"7",forecast_hours:"24",wind_speed_unit:"kmh"});
 try{
  const r=await fetch("https://api.open-meteo.com/v1/forecast?"+p);if(!r.ok)throw Error("سرویس پیش‌بینی پاسخ نداد");
  forecast=await r.json();renderCurrent();renderDaily();renderHourly();renderMetrics();renderAlerts();
  $("lastUpdated").textContent="آخرین دریافت: "+new Date().toLocaleString("fa-IR");
 }catch(e){$("currentBody").innerHTML='<div class="error">دریافت داده‌ها ناموفق بود. اتصال اینترنت را بررسی و صفحه را تازه‌سازی کنید.</div>';$("alertsList").innerHTML='<div class="error">تحلیل هشدارها بدون داده تازه ممکن نیست.</div>'}
}
function renderCurrent(){
 const c=forecast.current,[desc,ico]=condition(c.weather_code);
 $("placeName").textContent=place.name;$("placeMeta").textContent=place.admin+" · "+timeFa(c.time);
 $("currentBody").innerHTML=`<div class="weather-icon">${ico}</div><div><div class="temperature">${n(c.temperature_2m)}<small>°C</small></div><div class="condition">${desc}</div><div class="feels">دمای محسوس ${n(c.apparent_temperature)}°C</div></div>`;
 const stats=[["رطوبت",n(c.relative_humidity_2m)+"٪"],["باد",n(c.wind_speed_10m)+" km/h"],["فشار",n(c.pressure_msl)+" hPa"],["پوشش ابر",n(c.cloud_cover)+"٪"]];
 $("currentStats").innerHTML=stats.map(([a,b])=>`<div class="stat"><span>${a}</span><b>${b}</b></div>`).join("");
}
function renderDaily(){
 const d=forecast.daily;$("daily").innerHTML=d.time.map((date,i)=>{const [desc,ico]=condition(d.weather_code[i]);return `<article class="day-card"><div class="day">${i===0?"امروز":dayFa(date)}</div><div class="icon">${ico}</div><div class="desc">${desc}</div><div class="range">${n(d.temperature_2m_max[i])}° <span>${n(d.temperature_2m_min[i])}°</span></div><div class="rain">بارش ${n(d.precipitation_probability_max[i]??0)}٪</div></article>`}).join("");
}
function renderHourly(){
 const h=forecast.hourly;$("hourly").innerHTML=h.time.slice(0,24).map((t,i)=>{const [desc,ico]=condition(h.weather_code[i]);return `<div class="hour"><span>${i===0?"اکنون":timeFa(t)}</span><i title="${desc}">${ico}</i><b>${n(h.temperature_2m[i])}°</b><small>بارش ${n(h.precipitation_probability[i]??0)}٪</small></div>`}).join("");
}
function renderMetrics(){
 const c=forecast.current,d=forecast.daily,vals=[["دمای محسوس",n(c.apparent_temperature)+" °C"],["بارش فعلی",n(c.precipitation,1)+" mm"],["تندباد",n(c.wind_gusts_10m)+" km/h"],["جهت باد",n(c.wind_direction_10m)+"°"],["شاخص UV",n(d.uv_index_max[0],1)],["طلوع خورشید",timeFa(d.sunrise[0])],["غروب خورشید",timeFa(d.sunset[0])],["بیشینه دما",n(d.temperature_2m_max[0])+" °C"],["کمینه دما",n(d.temperature_2m_min[0])+" °C"],["برف فعلی",n(c.snowfall,1)+" cm"]];
 $("metrics").innerHTML=vals.map(([a,b])=>`<div class="metric"><span>${a}</span><b>${b}</b></div>`).join("");
}
function renderAlerts(){
 const c=forecast.current,h=forecast.hourly,d=forecast.daily,alerts=[];
 const maxGust=Math.max(c.wind_gusts_10m,...h.wind_speed_10m.slice(0,12));
 const maxRain=Math.max(...h.precipitation_probability.slice(0,12));
 const thunder=h.weather_code.slice(0,12).some(x=>[95,96,99].includes(x));
 const maxTemp=Math.max(...h.temperature_2m.slice(0,12)),minTemp=Math.min(...h.temperature_2m.slice(0,12));
 if(thunder)alerts.push(["رعدوبرق محتمل","در پیش‌بینی ساعات آینده کد رعدوبرق ثبت شده است؛ فعالیت فضای باز را با احتیاط برنامه‌ریزی کنید.","red"]);
 if(maxGust>=60)alerts.push(["باد شدید","سرعت تندباد پیش‌بینی‌شده تا حدود "+n(maxGust)+" کیلومتر بر ساعت می‌رسد؛ اشیای سبک و فعالیت در فضای باز را ایمن کنید.","red"]);
 else if(maxGust>=40)alerts.push(["باد قابل توجه","سرعت باد/تندباد می‌تواند به حدود "+n(maxGust)+" کیلومتر بر ساعت برسد.","blue"]);
 if(maxRain>=70)alerts.push(["احتمال بالای بارش","احتمال بارش در ساعات آینده تا "+n(maxRain)+"٪ پیش‌بینی شده است؛ وضعیت محلی را بررسی کنید.","blue"]);
 if(c.snowfall>0||h.weather_code.slice(0,12).some(x=>[71,73,75,77,85,86].includes(x)))alerts.push(["برف یا یخ‌زدگی محتمل","در داده‌های فعلی یا پیش‌بینی نزدیک، برف گزارش شده است؛ احتمال لغزندگی مسیرها را در نظر بگیرید.","blue"]);
 if(maxTemp>=35)alerts.push(["گرمای قابل توجه","دمای پیش‌بینی‌شده در ساعات آینده به "+n(maxTemp)+"°C می‌رسد؛ آب کافی بنوشید و از گرمای طولانی دوری کنید.","red"]);
 if(minTemp<=0)alerts.push(["دمای نزدیک یا زیر صفر","دمای ساعتی تا "+n(minTemp)+"°C پایین می‌آید؛ احتمال یخ‌زدگی موضعی را بررسی کنید.","blue"]);
 if(d.uv_index_max[0]>=8)alerts.push(["شاخص UV بسیار بالا","شاخص UV روزانه "+n(d.uv_index_max[0],1)+" پیش‌بینی شده؛ محافظت در برابر آفتاب توصیه می‌شود.","red"]);
 $("alertCount").textContent=alerts.length?`${n(alerts.length)} مورد احتمالی`:"بدون مورد محاسبه‌شده";
 $("alertCount").className="pill "+(alerts.some(a=>a[2]==="red")?"":"neutral");
 $("alertsList").innerHTML=alerts.length?alerts.map(a=>`<div class="alert-item ${a[2]}"><b>${a[0]}</b><p>${a[1]}</p></div>`).join(""):'<div class="no-alert">در داده‌های پیش‌بینی فعلی، آستانه هشدارهای این داشبورد فعال نشده است.</div>';
}
async function searchCity(){
 const q=$("cityInput").value.trim();if(!q)return;
 $("searchStatus").textContent="در حال جست‌وجو…";
 try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=fa&format=json`);const data=await r.json(),p=data.results?.[0];if(!p){$("searchStatus").textContent="موقعیت پیدا نشد؛ نام دیگری را امتحان کنید.";return}
 place={name:p.name,admin:[p.admin1,p.country].filter(Boolean).join("، "),lat:p.latitude,lon:p.longitude,tz:p.timezone};$("searchStatus").textContent="موقعیت انتخاب شد.";loadForecast();
 }catch(e){$("searchStatus").textContent="خطا در جست‌وجو؛ اتصال اینترنت را بررسی کنید."}
}
$("searchBtn").addEventListener("click",searchCity);$("cityInput").addEventListener("keydown",e=>{if(e.key==="Enter")searchCity()});
$("locateBtn").addEventListener("click",()=>{if(!navigator.geolocation){$("searchStatus").textContent="موقعیت‌یابی در این مرورگر پشتیبانی نمی‌شود.";return}$("searchStatus").textContent="در انتظار مجوز موقعیت…";navigator.geolocation.getCurrentPosition(pos=>{place={name:"موقعیت فعلی",admin:"مکان دستگاه",lat:pos.coords.latitude,lon:pos.coords.longitude,tz:"auto"};$("searchStatus").textContent="موقعیت دستگاه دریافت شد.";loadForecast()},()=>{$("searchStatus").textContent="موقعیت در دسترس نیست؛ نام شهر را جست‌وجو کنید."},{enableHighAccuracy:true,timeout:12000})});
function tick(){ $("clock").textContent=new Date().toLocaleString("fa-IR",{weekday:"short",hour:"2-digit",minute:"2-digit"}); }
$("year").textContent=new Date().getFullYear();tick();setInterval(tick,30000);loadForecast();setInterval(loadForecast,10*60*1000);

$("urmiaBtn").addEventListener("click",()=>{
 place={name:"ارومیه",admin:"آذربایجان غربی، ایران",lat:37.5527,lon:45.0761,tz:"Asia/Tehran"};
 $("searchStatus").textContent="موقعیت ارومیه انتخاب شد.";
 $("cityInput").value="ارومیه";
 loadForecast();
});
