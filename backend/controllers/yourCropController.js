const WEATHER_API_KEY = 'a95bc74dd959caff7f8c7f1551945014';
const axios = require('axios');

exports.getWeather = async (req, res) => {
    const { city, lat, lon } = req.query;
    try {
        let url;
        if (lat && lon) {
            url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`;
        } else {
            url = `https://api.openweathermap.org/data/2.5/weather?q=${city || 'Chennai'}&appid=${WEATHER_API_KEY}&units=metric`;
        }
        const response = await axios.get(url);
        const data = response.data;

        res.json({
            city: data.name,
            temperature: data.main.temp,
            feelsLike: data.main.feels_like,
            humidity: data.main.humidity,
            description: data.weather[0].description,
            windSpeed: data.wind.speed,
            rainfall: data.rain ? data.rain['1h'] || 0 : 0,
            icon: data.weather[0].icon,
            main: data.weather[0].main
        });
    } catch (err) {
        res.status(500).json({ error: 'Weather fetch failed', details: err.message });
    }
};

exports.getRecommendations = (req, res) => {
    const { crop, farmData, weather } = req.body;

    const suggestions = generateSuggestions(crop, farmData, weather);
    const irrigationSchedule = generateIrrigationSchedule(crop, farmData, weather);
    const weeklyGuidance = generateWeeklyGuidance(crop, farmData, weather);

    res.json({ suggestions, irrigationSchedule, weeklyGuidance });
};

function generateSuggestions(crop, farmData, weather) {
    const alerts = [];
    const tips = [];
    const precautions = [];

    const temp = weather.temperature;
    const humidity = weather.humidity;
    const rainfall = weather.rainfall;
    const condition = weather.main?.toLowerCase();

    if (temp > 35) {
        alerts.push({ type: 'danger', key: 'high_temp' });
        precautions.push({ key: 'shade_net' });
        precautions.push({ key: 'morning_irrigation' });
    } else if (temp < 10) {
        alerts.push({ type: 'warning', key: 'low_temp' });
        precautions.push({ key: 'mulching' });
    } else {
        tips.push({ key: 'ideal_temp' });
    }

    if (humidity > 80) {
        alerts.push({ type: 'warning', key: 'high_humidity' });
        precautions.push({ key: 'fungal_watch' });
    } else if (humidity < 30) {
        alerts.push({ type: 'warning', key: 'low_humidity' });
        precautions.push({ key: 'increase_water' });
    }

    if (rainfall > 0) {
        alerts.push({ type: 'info', key: 'rainfall_detected' });
        tips.push({ key: 'reduce_irrigation' });
    }

    if (condition === 'rain' || condition === 'drizzle') {
        precautions.push({ key: 'drainage_check' });
        tips.push({ key: 'rain_benefit' });
    }

    if (condition === 'thunderstorm') {
        alerts.push({ type: 'danger', key: 'storm_alert' });
        precautions.push({ key: 'secure_crops' });
    }

    if (farmData.farmingType === 'organic') {
        tips.push({ key: 'organic_tip' });
    }
    if (farmData.cropRotation === 'yes') {
        tips.push({ key: 'rotation_tip' });
    }
    if (farmData.soilTested === 'yes') {
        tips.push({ key: 'soil_tested_tip' });
    }
    if (farmData.nutrientDeficiency) {
        precautions.push({ key: 'nutrient_fix' });
    }

    return { alerts, tips, precautions };
}

function generateIrrigationSchedule(crop, farmData, weather) {
    const waterSource = farmData.waterSource;
    const isConsistent = farmData.waterConsistent === 'yes';
    const rainfall = weather.rainfall;
    const temp = weather.temperature;

    const cropIntervals = {
        rice: 2, wheat: 4, maize: 3, sugarcane: 5, cotton: 6,
        tomato: 2, onion: 3, potato: 4, groundnut: 5, banana: 3
    };

    let baseInterval = cropIntervals[crop.toLowerCase()] || 3;

    if (temp > 35) baseInterval = Math.max(1, baseInterval - 1);
    if (temp < 20) baseInterval += 1;
    if (rainfall > 5) baseInterval += 2;
    if (!isConsistent) baseInterval += 1;

    const schedule = [];
    for (let week = 1; week <= 4; week++) {
        const days = [];
        for (let day = 1; day <= 7; day += baseInterval) {
            days.push(day);
        }
        schedule.push({
            week,
            days,
            amount: temp > 35 ? 'high' : temp < 20 ? 'low' : 'medium',
            time: 'morning',
            source: waterSource
        });
    }

    return { schedule, interval: baseInterval, adjustments: { temp, rainfall, isConsistent } };
}

function generateWeeklyGuidance(crop, farmData, weather) {
    const daysSinceSeed = parseInt(farmData.daysSinceSeed) || 0;
    const temp = weather.temperature;
    const humidity = weather.humidity;

    const cropStages = {
        rice: [{ stage: 'germination', end: 14 }, { stage: 'seedling', end: 30 }, { stage: 'tillering', end: 60 }, { stage: 'panicle', end: 90 }, { stage: 'flowering', end: 105 }, { stage: 'harvest', end: 120 }],
        wheat: [{ stage: 'germination', end: 10 }, { stage: 'seedling', end: 25 }, { stage: 'tillering', end: 60 }, { stage: 'jointing', end: 90 }, { stage: 'heading', end: 110 }, { stage: 'harvest', end: 130 }],
        maize: [{ stage: 'germination', end: 10 }, { stage: 'seedling', end: 30 }, { stage: 'vegetative', end: 60 }, { stage: 'tasseling', end: 75 }, { stage: 'silking', end: 90 }, { stage: 'harvest', end: 105 }],
        sugarcane: [{ stage: 'germination', end: 30 }, { stage: 'tillering', end: 90 }, { stage: 'grand_growth', end: 270 }, { stage: 'maturity', end: 330 }, { stage: 'harvest', end: 365 }],
        cotton: [{ stage: 'germination', end: 10 }, { stage: 'seedling', end: 30 }, { stage: 'squaring', end: 70 }, { stage: 'flowering', end: 100 }, { stage: 'boll', end: 130 }, { stage: 'harvest', end: 165 }],
        tomato: [{ stage: 'germination', end: 10 }, { stage: 'seedling', end: 30 }, { stage: 'vegetative', end: 50 }, { stage: 'flowering', end: 70 }, { stage: 'fruiting', end: 90 }, { stage: 'harvest', end: 110 }],
        onion: [{ stage: 'germination', end: 12 }, { stage: 'seedling', end: 45 }, { stage: 'bulb_development', end: 90 }, { stage: 'maturity', end: 120 }, { stage: 'harvest', end: 140 }],
        potato: [{ stage: 'sprouting', end: 20 }, { stage: 'vegetative', end: 50 }, { stage: 'tuber_init', end: 70 }, { stage: 'tuber_bulking', end: 100 }, { stage: 'maturity', end: 120 }],
        groundnut: [{ stage: 'germination', end: 10 }, { stage: 'vegetative', end: 35 }, { stage: 'flowering', end: 65 }, { stage: 'pegging', end: 90 }, { stage: 'pod_fill', end: 115 }, { stage: 'harvest', end: 130 }],
        banana: [{ stage: 'establishment', end: 60 }, { stage: 'vegetative', end: 150 }, { stage: 'flowering', end: 240 }, { stage: 'fruit_dev', end: 300 }, { stage: 'harvest', end: 365 }]
    };

    const stages = cropStages[crop.toLowerCase()] || cropStages.rice;
    const currentWeek = Math.floor(daysSinceSeed / 7) + 1;

    let currentStage = stages[0].stage;
    for (const s of stages) {
        if (daysSinceSeed <= s.end) { currentStage = s.stage; break; }
        currentStage = s.stage;
    }

    const weeks = [];
    for (let w = 0; w < 4; w++) {
        const weekDay = daysSinceSeed + w * 7;
        let stg = stages[stages.length - 1].stage;
        for (const s of stages) {
            if (weekDay <= s.end) { stg = s.stage; break; }
        }
        weeks.push({
            weekNumber: currentWeek + w,
            stage: stg,
            dayRange: `Day ${weekDay + 1} - ${weekDay + 7}`,
            activities: getActivities(stg, crop, temp, humidity),
            weatherNote: getWeatherNote(temp, humidity, weather.rainfall)
        });
    }

    return { currentStage, currentWeek, daysSinceSeed, weeks };
}

function getActivities(stage, crop, temp, humidity) {
    const base = {
        germination: ['activity_check_germination', 'activity_light_watering', 'activity_weed_control'],
        seedling: ['activity_thinning', 'activity_first_fertilizer', 'activity_pest_check'],
        tillering: ['activity_nitrogen_apply', 'activity_weeding', 'activity_irrigation_check'],
        vegetative: ['activity_top_dressing', 'activity_pest_monitoring', 'activity_stake_if_needed'],
        squaring: ['activity_phosphorus_apply', 'activity_boll_monitoring', 'activity_pest_spray'],
        flowering: ['activity_potassium_apply', 'activity_pollination_check', 'activity_reduce_stress'],
        fruiting: ['activity_fruit_monitoring', 'activity_pest_spray', 'activity_nutrient_boost'],
        boll: ['activity_boll_monitoring', 'activity_desiccation_prep', 'activity_pest_check'],
        panicle: ['activity_panicle_check', 'activity_irrigation_critical', 'activity_bird_scare'],
        jointing: ['activity_support_stalk', 'activity_nitrogen_top', 'activity_disease_check'],
        heading: ['activity_water_critical', 'activity_no_pesticide', 'activity_bird_net'],
        silking: ['activity_irrigation_peak', 'activity_pest_check', 'activity_no_spray'],
        tasseling: ['activity_monitor_pollination', 'activity_water_daily', 'activity_disease_watch'],
        tuber_init: ['activity_hilling', 'activity_potassium_apply', 'activity_irrigation_regular'],
        tuber_bulking: ['activity_reduce_nitrogen', 'activity_irrigation_steady', 'activity_disease_check'],
        pegging: ['activity_calcium_apply', 'activity_hoe_soil', 'activity_pod_check'],
        pod_fill: ['activity_reduce_water', 'activity_harvest_prep', 'activity_pest_final'],
        bulb_development: ['activity_potassium_boost', 'activity_reduce_water', 'activity_leaf_check'],
        grand_growth: ['activity_heavy_irrigation', 'activity_fertilizer_heavy', 'activity_trash_mulch'],
        establishment: ['activity_sucker_management', 'activity_irrigation_daily', 'activity_fertilizer_start'],
        fruit_dev: ['activity_bunch_management', 'activity_bagging', 'activity_irrigation_critical'],
        maturity: ['activity_stop_irrigation', 'activity_harvest_prep', 'activity_quality_check'],
        harvest: ['activity_harvest_now', 'activity_post_harvest', 'activity_storage_prep'],
        sprouting: ['activity_check_sprouting', 'activity_light_water', 'activity_soil_cover']
    };

    const acts = base[stage] || ['activity_monitor', 'activity_water', 'activity_check_health'];

    if (temp > 35) acts.push('activity_extra_irrigation');
    if (humidity > 80) acts.push('activity_fungicide_check');

    return acts;
}

function getWeatherNote(temp, humidity, rainfall) {
    if (rainfall > 0) return 'note_rainfall';
    if (temp > 35) return 'note_heat_stress';
    if (humidity > 80) return 'note_high_humidity';
    if (temp < 15) return 'note_cool_weather';
    return 'note_ideal';
}
