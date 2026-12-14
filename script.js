
// HTML Elements

const get = id => document.getElementById(id);

const mainMenu = document.querySelector(".main-menu");
const road = document.querySelector(".road");

const gameScreen = get("game-screen");
const garageScreen = get("garage-screen");
const customScreen = get("custom-screen");

const canvas = get("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

const lanes = [58, 158, 258];


// Garage Cars

const cars = [

    {
        id: "street",
        name: "Street Runner",
        price: 0,
        color: "#22d3ee",
        stripe: "#ffffff",
        engine: 0,
        handling: 650,
        nitro: 3
    },

    {
        id: "crimson",
        name: "Crimson GT",
        price: 30,
        color: "#ef4444",
        stripe: "#18181b",
        engine: 15,
        handling: 700,
        nitro: 3.2
    },

    {
        id: "volt",
        name: "Volt X",
        price: 80,
        color: "#a3e635",
        stripe: "#172554",
        engine: 30,
        handling: 750,
        nitro: 3.5
    },

    {
        id: "phantom",
        name: "Phantom RS",
        price: 150,
        color: "#a855f7",
        stripe: "#ffffff",
        engine: 45,
        handling: 800,
        nitro: 4
    },

    {
        id: "apex",
        name: "Apex Zero",
        price: 300,
        color: "#facc15",
        stripe: "#18181b",
        engine: 60,
        handling: 850,
        nitro: 4.5
    }

];


const paintColours = [

    "#22d3ee",
    "#ef4444",
    "#a3e635",
    "#a855f7",
    "#facc15",
    "#ffffff",
    "#f97316",
    "#ec4899"

];


// Local Storage

let storageOK = true;


function readStorage(key) {

    try {

        return localStorage.getItem(key);

    } catch (error) {

        storageOK = false;

        return null;

    }

}


function readJSON(key, fallback) {

    try {

        return JSON.parse(readStorage(key)) ?? fallback;

    } catch (error) {

        return fallback;

    }

}


function readNumber(key) {

    const value = Number(readStorage(key));

    return Number.isFinite(value)
        ? Math.max(0, Math.floor(value))
        : 0;

}


function writeStorage(key, value) {

    try {

        localStorage.setItem(key, value);

    } catch (error) {

        storageOK = false;

    }

}


// Load Saved Progress

let totalScore = readNumber("totalScore");

let totalCoins = readNumber("totalCoins");

let bestScore = readNumber("bestScore");

let ownedCars = readJSON("ownedCars", ["street"]);


if (!Array.isArray(ownedCars)) {

    ownedCars = ["street"];

}


ownedCars = [...new Set([

    "street",

    ...ownedCars.filter(
        id => cars.some(car => car.id === id)
    )

])];


let selectedCar =
    readStorage("selectedCar") || "street";


if (!ownedCars.includes(selectedCar)) {

    selectedCar = "street";

}


let customCars = readJSON("customCars", {});


if (
    !customCars ||
    typeof customCars !== "object" ||
    Array.isArray(customCars)
) {

    customCars = {};

}


let leaderboard = readJSON("raceLeaderboard", []);


if (!Array.isArray(leaderboard)) {

    leaderboard = [];

}


leaderboard = leaderboard.filter(

    race => race &&
    Number.isFinite(race.score) &&
    race.score >= 0

);


leaderboard.sort((a, b) => b.score - a.score);

leaderboard = leaderboard.slice(0, 10);


if (leaderboard.length > 0) {

    bestScore = Math.max(
        bestScore,
        leaderboard[0].score
    );

}


let racesPlayed =
    readStorage("racesPlayed") === null
        ? leaderboard.length
        : readNumber("racesPlayed");


let lastReward = readStorage("lastReward") || "";


// Settings

const savedSettings = readJSON("gameSettings", {});


let settings = {

    sound: savedSettings.sound !== false,

    music: savedSettings.music === true,

    environment: ["auto", "forest", "desert", "city"]
        .includes(savedSettings.environment)
        ? savedSettings.environment
        : "auto",

    time: ["auto", "day", "night"]
        .includes(savedSettings.time)
        ? savedSettings.time
        : "auto"

};


get("soundSetting").checked = settings.sound;

get("musicSetting").checked = settings.music;

get("environmentSetting").value = settings.environment;

get("timeSetting").value = settings.time;


// Save All Progress

function saveAll() {

    writeStorage("totalScore", totalScore);

    writeStorage("totalCoins", totalCoins);

    writeStorage("bestScore", bestScore);

    writeStorage("racesPlayed", racesPlayed);

    writeStorage(
        "ownedCars",
        JSON.stringify(ownedCars)
    );

    writeStorage("selectedCar", selectedCar);

    writeStorage(
        "customCars",
        JSON.stringify(customCars)
    );

    writeStorage(
        "raceLeaderboard",
        JSON.stringify(leaderboard)
    );

    writeStorage(
        "gameSettings",
        JSON.stringify(settings)
    );

    writeStorage("lastReward", lastReward);

}


// Car Configuration

function getCar(id) {

    return cars.find(car => car.id === id)
        || cars[0];

}


function getCarConfig(id) {

    const car = getCar(id);

    const saved = customCars[id] || {};

    const level = value => Math.min(
        5,
        Math.max(0, Math.floor(Number(value) || 0))
    );

    return {

        color: paintColours.includes(saved.color)
            ? saved.color
            : car.color,

        engine: level(saved.engine),

        handling: level(saved.handling),

        nitro: level(saved.nitro)

    };

}


function getPerformance(id) {

    const car = getCar(id);

    const config = getCarConfig(id);

    return {

        engine: car.engine + config.engine * 12,

        handling: car.handling +
            config.handling * 70,

        nitro: car.nitro +
            config.nitro * 0.5

    };

}


// Update Player Statistics

function updateTotals() {

    get("totalScore").textContent = totalScore;

    get("totalCoins").textContent = totalCoins;

    get("bestScore").textContent = bestScore;

    get("garageCoins").textContent = totalCoins;

    get("customCoins").textContent = totalCoins;

    get("recordTotal").textContent = totalScore;

    get("recordBest").textContent = bestScore;

    get("recordCoins").textContent = totalCoins;

    get("recordRaces").textContent = racesPlayed;

    get("currentCar").textContent =
        "Selected Car: " + getCar(selectedCar).name;

}


// Screen Navigation

function showScreen(screen) {

    const screens = [

        mainMenu,

        gameScreen,

        ...document.querySelectorAll(".page-screen")

    ];


    screens.forEach(item => {

        item.hidden = item !== screen;

    });


    road.hidden = screen !== mainMenu;

    window.scrollTo(0, 0);

    updateTotals();

}


function showMenu() {

    if (adBusy) return;

    if (gameState !== "idle") {

        saveProgress();

        stopRace();

    }


    gameState = "idle";

    releaseBrake();

    showScreen(mainMenu);

}


document.querySelectorAll(".back-menu")
    .forEach(button => {

        button.addEventListener("click", showMenu);

    });


// Main Menu Buttons

get("play").addEventListener("click", function () {

    unlockAudio();

    showScreen(gameScreen);

    startGame();

});


get("garage").addEventListener("click", function () {

    showScreen(garageScreen);

    get("garageMessage").textContent = "";

    renderGarage();

});


get("settings").addEventListener("click", function () {

    showScreen(get("settings-screen"));

});


get("instructions").addEventListener("click", function () {

    showScreen(get("instructions-screen"));

});


get("leaderboard").addEventListener("click", function () {

    showScreen(get("leaderboard-screen"));

    renderRecords();

});


get("daily").addEventListener("click", function () {

    showScreen(get("daily-screen"));

    updateDailyReward();

});


// Garage System

function renderGarage() {

    updateTotals();

    const list = get("car-list");

    list.replaceChildren();


    for (const car of cars) {

        const owned = ownedCars.includes(car.id);

        const selected = selectedCar === car.id;

        const performance = getPerformance(car.id);

        const config = getCarConfig(car.id);

        const card = document.createElement("article");

        card.className =
            "car-card" + (selected ? " selected" : "");


        // Car Preview

        const preview = document.createElement("canvas");

        preview.width = 90;

        preview.height = 128;

        preview.className = "car-preview";

        const previewCtx = preview.getContext("2d");

        previewCtx.scale(1.4, 1.4);

        drawCar({

            x: 10,

            y: 7,

            color: config.color,

            stripe: car.stripe

        }, previewCtx);


        // Car Name

        const name = document.createElement("h3");

        name.textContent = car.name;


        // Car Status

        const status = document.createElement("p");

        status.className = "muted";

        status.textContent = selected
            ? "SELECTED"
            : owned
                ? "UNLOCKED"
                : "LOCKED";


        // Car Price

        const price = document.createElement("p");

        price.className = "gold";

        price.textContent = owned
            ? "OWNED"
            : car.price + " COINS";


        // Performance Bars

        const stats = document.createElement("div");

        stats.className = "car-performance";

        stats.innerHTML = `

            <small>ENGINE</small>

            <div class="performance-track">

                <div class="performance-fill"
                     style="width:${Math.min(
                         100,
                         30 + performance.engine * 0.58
                     )}%">
                </div>

            </div>

            <small>HANDLING</small>

            <div class="performance-track">

                <div class="performance-fill"
                     style="width:${Math.min(
                         100,
                         performance.handling / 12
                     )}%">
                </div>

            </div>

            <small>NITRO</small>

            <div class="performance-track">

                <div class="performance-fill"
                     style="width:${Math.min(
                         100,
                         performance.nitro / 7 * 100
                     )}%">
                </div>

            </div>

        `;


        // Purchase or Select Button

        const button = document.createElement("button");

        button.textContent = selected
            ? "SELECTED"
            : owned
                ? "SELECT CAR"
                : "BUY CAR";

        button.disabled = selected;


        button.addEventListener("click", function () {

            if (owned) {

                selectCar(car.id);

            } else {

                buyCar(car.id);

            }

        });


        card.append(

            preview,

            name,

            status,

            price,

            stats,

            button

        );


        // Customize Button

        if (owned) {

            const customize =
                document.createElement("button");

            customize.textContent = "CUSTOMIZE";


            customize.addEventListener("click", function () {

                openCustomization(car.id);

            });


            card.append(customize);

        }


        list.append(card);

    }

}


// Buy Car

function buyCar(id) {

    const car = cars.find(item => item.id === id);

    if (!car || ownedCars.includes(id)) return;


    if (totalCoins < car.price) {

        get("garageMessage").textContent =
            "You need " +
            (car.price - totalCoins) +
            " more coins.";

        return;

    }


    totalCoins -= car.price;

    ownedCars.push(id);

    saveAll();

    renderGarage();

    playSound("purchase");


    get("garageMessage").textContent =
        car.name + " purchased successfully!";

}


// Select Car

function selectCar(id) {

    if (!ownedCars.includes(id)) return;

    selectedCar = id;

    saveAll();

    renderGarage();


    get("garageMessage").textContent =
        getCar(id).name + " selected!";

}


// Car Customization

let customizingCar = "street";


function openCustomization(id) {

    if (!ownedCars.includes(id)) return;

    customizingCar = id;

    get("customMessage").textContent = "";

    showScreen(customScreen);

    renderCustomization();

}


get("customBack").addEventListener("click", function () {

    showScreen(garageScreen);

    renderGarage();

});


function renderCustomization() {

    updateTotals();

    const car = getCar(customizingCar);

    const config = getCarConfig(customizingCar);

    get("customCarName").textContent = car.name;


    // Car Preview

    const preview = get("customPreview");

    const previewCtx = preview.getContext("2d");

    previewCtx.setTransform(1, 0, 0, 1, 0, 0);

    previewCtx.clearRect(
        0, 0, preview.width, preview.height
    );

    previewCtx.scale(1.8, 1.8);


    drawCar({

        x: 20,

        y: 14,

        color: config.color,

        stripe: car.stripe

    }, previewCtx);


    // Colour Options

    const colours = get("colourOptions");

    colours.replaceChildren();


    for (const colour of paintColours) {

        const button = document.createElement("button");

        button.className = "colour-button";

        button.style.backgroundColor = colour;

        button.setAttribute(
            "aria-label",
            "Select paint " + colour
        );

        button.disabled = colour === config.color;


        button.addEventListener("click", function () {

            changeColour(colour);

        });


        colours.append(button);

    }


    // Car Upgrades

    const upgrades = [

        {
            id: "engine",
            name: "ENGINE UPGRADE",
            description: "Increases maximum speed.",
            price: 20
        },

        {
            id: "handling",
            name: "HANDLING UPGRADE",
            description: "Faster lane switching.",
            price: 15
        },

        {
            id: "nitro",
            name: "NITRO UPGRADE",
            description: "Increases boost duration.",
            price: 25
        }

    ];


    const list = get("upgrade-list");

    list.replaceChildren();


    for (const upgrade of upgrades) {

        const level = config[upgrade.id];

        const cost = upgrade.price * (level + 1);

        const card = document.createElement("div");

        card.className = "upgrade-card";


        card.innerHTML = `

            <h3>${upgrade.name}</h3>

            <p>${upgrade.description}</p>

            <p>Level ${level} / 5</p>

            <div class="performance-track">

                <div class="performance-fill"
                     style="width:${level * 20}%">
                </div>

            </div>

        `;


        const button = document.createElement("button");

        button.textContent = level >= 5
            ? "MAX LEVEL"
            : "UPGRADE — " + cost + " COINS";

        button.disabled = level >= 5;


        button.addEventListener("click", function () {

            upgradeCar(upgrade.id, upgrade.price);

        });


        card.append(button);

        list.append(card);

    }

}


// Change Car Colour

function changeColour(colour) {

    if (!ownedCars.includes(customizingCar)) return;

    if (!paintColours.includes(colour)) return;


    const config = getCarConfig(customizingCar);

    const car = getCar(customizingCar);


    if (config.color === colour) return;


    const cost = colour === car.color ? 0 : 10;


    if (totalCoins < cost) {

        get("customMessage").textContent =
            "Not enough coins.";

        return;

    }


    totalCoins -= cost;

    config.color = colour;

    customCars[customizingCar] = config;

    saveAll();

    renderCustomization();

    playSound("purchase");


    get("customMessage").textContent =
        "Car colour updated!";

}


// Upgrade Car

function upgradeCar(type, basePrice) {

    if (!ownedCars.includes(customizingCar)) return;


    if (!["engine", "handling", "nitro"].includes(type)) {

        return;

    }


    const config = getCarConfig(customizingCar);

    if (config[type] >= 5) return;


    const cost = basePrice * (config[type] + 1);


    if (totalCoins < cost) {

        get("customMessage").textContent =
            "You need " +
            (cost - totalCoins) +
            " more coins.";

        return;

    }


    totalCoins -= cost;

    config[type]++;

    customCars[customizingCar] = config;

    saveAll();

    renderCustomization();

    playSound("purchase");


    get("customMessage").textContent =
        "Upgrade successful!";

}


// Daily Rewards

function todayDate() {

    const now = new Date();

    return [

        now.getFullYear(),

        String(now.getMonth() + 1).padStart(2, "0"),

        String(now.getDate()).padStart(2, "0")

    ].join("-");

}


function updateDailyReward() {

    const claimed = lastReward === todayDate();

    get("claimReward").disabled = claimed;

    get("claimReward").textContent =
        claimed ? "ALREADY CLAIMED" : "CLAIM REWARD";

    get("rewardMessage").textContent =
        claimed
            ? "Come back tomorrow!"
            : "Your daily reward is available.";

}


get("claimReward").addEventListener("click", function () {

    if (lastReward === todayDate()) return;

    totalCoins += 25;

    lastReward = todayDate();

    saveAll();

    updateTotals();

    updateDailyReward();

    playSound("purchase");


    get("rewardMessage").textContent =
        "25 coins collected!";

});


// My Records

function renderRecords() {

    updateTotals();

    const list = get("leaderboard-list");

    list.replaceChildren();


    if (leaderboard.length === 0) {

        list.textContent =
            "Play your first race to create a record.";

        return;

    }


    leaderboard.slice(0, 10).forEach((race, index) => {

        const row = document.createElement("div");

        row.className = "record-row";


        const rank = document.createElement("span");

        rank.className = "rank";

        rank.textContent = "#" + (index + 1);


        const name = document.createElement("span");

        name.textContent = race.car || "Racing Car";


        const raceCoins = document.createElement("span");

        raceCoins.className = "gold";

        raceCoins.textContent = race.coins || 0;


        const points = document.createElement("strong");

        points.textContent = race.score;


        row.append(rank, name, raceCoins, points);

        list.append(row);

    });

}


// Game Settings

get("soundSetting").addEventListener("change", function () {

    settings.sound = this.checked;

    saveAll();


    if (settings.sound) {

        unlockAudio();

        playSound("coin");

    } else {

        stopEngineSound();

    }

});


get("musicSetting").addEventListener("change", function () {

    settings.music = this.checked;

    saveAll();


    if (settings.music) {

        unlockAudio();

    }

});


get("environmentSetting")
    .addEventListener("change", function () {

        settings.environment = this.value;

        saveAll();

    });


get("timeSetting")
    .addEventListener("change", function () {

        settings.time = this.value;

        saveAll();

    });


// Reset All Progress

get("resetProgress").addEventListener("click", function () {

    const confirmed = confirm(

        "Delete all scores, coins, cars and upgrades? " +
        "This cannot be undone."

    );


    if (!confirmed) return;


    const keys = [

        "totalScore",
        "totalCoins",
        "bestScore",
        "racesPlayed",
        "ownedCars",
        "selectedCar",
        "customCars",
        "raceLeaderboard",
        "gameSettings",
        "lastReward"

    ];


    try {

        keys.forEach(key => localStorage.removeItem(key));

        gameState = "idle";

        stopEngineSound();

        location.reload();

    } catch (error) {

        alert("Could not reset saved progress.");

    }

});


// Sound Effects

let audioContext = null;


function unlockAudio() {

    try {

        const AudioClass =
            window.AudioContext ||
            window.webkitAudioContext;


        if (!AudioClass) return;


        if (!audioContext) {

            audioContext = new AudioClass();

        }


        if (audioContext.state !== "running") {

            audioContext.resume().catch(() => {});

        }

    } catch (error) {

        // Continue without sound.

    }

}


function tone(frequency, duration, volume, type) {

    if (
        !audioContext ||
        audioContext.state !== "running"
    ) return;


    const oscillator = audioContext.createOscillator();

    const gain = audioContext.createGain();

    oscillator.type = type;

    oscillator.frequency.value = frequency;


    gain.gain.setValueAtTime(

        volume,

        audioContext.currentTime

    );


    gain.gain.exponentialRampToValueAtTime(

        0.001,

        audioContext.currentTime + duration

    );


    oscillator.connect(gain);

    gain.connect(audioContext.destination);

    oscillator.start();

    oscillator.stop(
        audioContext.currentTime + duration
    );


    oscillator.onended = function () {

        oscillator.disconnect();

        gain.disconnect();

    };

}


function playSound(type) {

    if (!settings.sound || adBusy) return;

    unlockAudio();


    if (type === "coin") {

        tone(850, 0.12, 0.12, "sine");

    }


    if (type === "crash") {

        tone(70, 0.35, 0.16, "sawtooth");

    }


    if (type === "nitro") {

        tone(180, 0.3, 0.1, "triangle");

    }


    if (type === "purchase") {

        tone(1100, 0.2, 0.1, "sine");

    }

}


// Car Engine Sound

let engineSound = null;


function updateEngineSound() {

    if (
        !settings.sound ||
        gameState !== "running" ||
        adBusy
    ) {

        stopEngineSound();

        return;

    }


    if (
        !audioContext ||
        audioContext.state !== "running"
    ) return;


    const now = audioContext.currentTime;


    // Create Continuous Engine Sound

    if (!engineSound) {

        const engine =
            audioContext.createOscillator();

        const bass =
            audioContext.createOscillator();

        const filter =
            audioContext.createBiquadFilter();

        const volume =
            audioContext.createGain();


        engine.type = "sawtooth";

        bass.type = "triangle";

        filter.type = "lowpass";

        filter.frequency.value = 350;

        filter.Q.value = 0.5;

        volume.gain.value = 0;


        engine.frequency.value = 35 + speed * 0.18;

        bass.frequency.value =
            engine.frequency.value / 2;


        engine.connect(filter);

        bass.connect(filter);

        filter.connect(volume);

        volume.connect(audioContext.destination);


        engine.start();

        bass.start();


        engineSound = {

            engine: engine,

            bass: bass,

            filter: filter,

            volume: volume

        };

    }


    // Engine Pitch According to Speed

    const engineFrequency =

        35 + speed * 0.18;


    engineSound.engine.frequency.setTargetAtTime(

        engineFrequency,

        now,

        0.08

    );


    engineSound.bass.frequency.setTargetAtTime(

        engineFrequency / 2,

        now,

        0.08

    );


    // Engine Intensity

    engineSound.filter.frequency.setTargetAtTime(

        180 + speed * 0.8,

        now,

        0.1

    );


    // Normal Driving Volume

    let soundVolume = 0.045;


    // Braking Sound

    if (braking) {

        soundVolume = 0.025;

    }


    // Nitro Engine Sound

    if (nitroTime > 0) {

        soundVolume = 0.075;

    }


    engineSound.volume.gain.setTargetAtTime(

        soundVolume,

        now,

        0.1

    );

}


// Stop Engine Sound

function stopEngineSound() {

    if (!engineSound) return;


    const sound = engineSound;

    engineSound = null;


    sound.engine.stop();

    sound.bass.stop();


    sound.engine.disconnect();

    sound.bass.disconnect();

    sound.filter.disconnect();

    sound.volume.disconnect();

}


// Background Music

let musicTimer = 0;

let musicIndex = 0;


const musicNotes = [

    130.81, 164.81, 196.00, 261.63,

    146.83, 174.61, 220.00, 293.66

];


function updateMusic(dt) {

    if (!settings.music || adBusy) return;

    musicTimer += dt;


    if (musicTimer >= 0.32) {

        musicTimer = 0;


        tone(

            musicNotes[musicIndex],

            0.22,

            0.025,

            "triangle"

        );


        musicIndex =
            (musicIndex + 1) % musicNotes.length;

    }

}


// Game Variables

let gameState = "idle";

let score = 0;

let coins = 0;

let speed = 240;

let elapsed = 0;

let worldDistance = 0;

let traffic = [];

let roadCoins = [];

let spawnTimer = 0;

let animationId = 0;

let lastTime = 0;

let nitroTime = 0;

let nitroCooldown = 0;

let reviveUsed = false;

let coinAdUsed = false;

let raceId = "";

let savedScore = 0;

let savedCoins = 0;

let raceCounted = false;

let raceCarId = "street";

let performanceStats = getPerformance("street");

let adBusy = false;


// Braking Variables

let braking = false;

const brakeKeys = new Set();

let brakePointer = null;

const minimumSpeed = 75;

const acceleration = 180;

const brakePower = 650;


// Player Car

const player = {

    lane: 1,

    x: 158,

    targetX: 158,

    y: 455,

    width: 44,

    height: 75,

    color: "#22d3ee",

    stripe: "#ffffff"

};


// Start Game

function startGame() {

    if (adBusy) return;


    if (
        gameState === "paused" ||
        gameState === "running"
    ) {

        saveProgress();

        stopRace();

    }


    cancelAnimationFrame(animationId);

    stopEngineSound();

    unlockAudio();

    releaseBrake();


    score = 0;

    coins = 0;

    elapsed = 0;

    worldDistance = 0;

    traffic = [];

    roadCoins = [];

    spawnTimer = 0;

    nitroTime = 0;

    nitroCooldown = 0;

    musicTimer = 0;

    musicIndex = 0;

    reviveUsed = false;

    coinAdUsed = false;

    savedScore = 0;

    savedCoins = 0;

    raceCounted = false;


    raceId = Date.now() + "-" + Math.random();

    raceCarId = selectedCar;

    performanceStats = getPerformance(raceCarId);

    speed = 240 + performanceStats.engine;


    const car = getCar(raceCarId);

    const config = getCarConfig(raceCarId);


    player.color = config.color;

    player.stripe = car.stripe;

    player.lane = 1;

    player.x = lanes[1];

    player.targetX = lanes[1];


    get("pauseOverlay").hidden = true;

    get("gameOverOverlay").hidden = true;

    get("adMessage").textContent = "";


    gameState = "running";

    updateHUD();

    drawFrame();

    sdkGameplayStart();


    lastTime = performance.now();

    animationId = requestAnimationFrame(gameLoop);

}


// Save Race Progress

function saveProgress() {

    if (!raceId || gameState === "idle") return;


    const currentScore = Math.floor(score);


    totalScore += Math.max(

        0,

        currentScore - savedScore

    );


    totalCoins += Math.max(

        0,

        coins - savedCoins

    );


    savedScore = currentScore;

    savedCoins = coins;


    bestScore = Math.max(

        bestScore,

        currentScore

    );


    // Count Each Race Once

    if (!raceCounted && elapsed > 0) {

        racesPlayed++;

        raceCounted = true;

    }


    // Save Personal Records

    if (currentScore > 0) {

        leaderboard = leaderboard.filter(

            race => race.id !== raceId

        );


        leaderboard.push({

            id: raceId,

            car: getCar(raceCarId).name,

            score: currentScore,

            coins: coins,

            date: todayDate()

        });


        leaderboard.sort(

            (a, b) => b.score - a.score

        );


        leaderboard = leaderboard.slice(0, 10);

    }


    saveAll();

    updateTotals();

}


// Road Environments

const environments = {

    forest: {

        ground: "#24543b",

        road: "#30343b",

        name: "FOREST"

    },

    desert: {

        ground: "#b89052",

        road: "#42403c",

        name: "DESERT"

    },

    city: {

        ground: "#46505b",

        road: "#272c35",

        name: "CITY"

    }

};


function currentEnvironment() {

    if (settings.environment !== "auto") {

        return settings.environment;

    }


    const names = ["forest", "desert", "city"];


    return names[

        Math.floor(elapsed / 25) % names.length

    ];

}


// Day and Night Mode

function isNight() {

    if (settings.time === "night") return true;

    if (settings.time === "day") return false;


    return Math.floor(elapsed / 30) % 2 === 1;

}


// Draw Road

function drawRoad() {

    const environment = currentEnvironment();

    const theme = environments[environment];


    ctx.fillStyle = theme.ground;

    ctx.fillRect(0, 0, W, H);


    ctx.fillStyle = theme.road;

    ctx.fillRect(30, 0, 300, H);


    // Roadside Decorations

    const sideOffset = worldDistance % 90;


    for (let y = -90; y < H; y += 90) {

        const position = y + sideOffset;


        // Forest Trees

        if (environment === "forest") {

            ctx.fillStyle = "#123d28";


            for (const x of [14, 346]) {

                ctx.beginPath();

                ctx.arc(

                    x,

                    position,

                    12,

                    0,

                    Math.PI * 2

                );

                ctx.fill();

            }

        }


        // Desert Cactus

        if (environment === "desert") {

            ctx.fillStyle = "#526b39";


            for (const x of [12, 344]) {

                ctx.fillRect(

                    x, position, 5, 21

                );


                ctx.fillRect(

                    x - 4, position + 7, 13, 4

                );

            }

        }


        // City Buildings

        if (environment === "city") {

            ctx.fillStyle = "#202936";

            ctx.fillRect(0, position, 23, 58);

            ctx.fillRect(337, position, 23, 58);


            ctx.fillStyle = "#eab308";

            ctx.fillRect(7, position + 10, 8, 7);

            ctx.fillRect(345, position + 10, 8, 7);

        }

    }


    // Road Borders

    ctx.fillStyle = "#eeeeee";

    ctx.fillRect(30, 0, 4, H);

    ctx.fillRect(326, 0, 4, H);


    // Moving Lane Markings

    const offset = worldDistance % 70;


    for (let y = -70; y < H; y += 70) {

        ctx.fillRect(

            128, y + offset, 4, 35

        );


        ctx.fillRect(

            228, y + offset, 4, 35

        );

    }

}


// Draw Car

function drawCar(car, g = ctx) {

    const x = car.x;

    const y = car.y;

    g.save();


    // Car Shadow

    g.fillStyle = "rgba(0, 0, 0, 0.3)";

    g.fillRect(x + 3, y + 5, 44, 75);


    // Tyres

    g.fillStyle = "#080808";

    g.fillRect(x - 4, y + 10, 52, 14);

    g.fillRect(x - 4, y + 48, 52, 14);


    // Car Body

    g.fillStyle = car.color;

    g.beginPath();

    g.roundRect(x, y, 44, 75, 8);

    g.fill();


    // Racing Stripe

    if (car.stripe) {

        g.fillStyle = car.stripe;

        g.fillRect(x + 19, y + 3, 6, 69);

    }


    // Front Windshield

    g.fillStyle = "#152538";

    g.beginPath();

    g.roundRect(x + 6, y + 15, 32, 17, 4);

    g.fill();


    // Rear Windshield

    g.beginPath();

    g.roundRect(x + 6, y + 46, 32, 13, 3);

    g.fill();


    // Headlights

    g.fillStyle = "#fff5c2";

    g.fillRect(x + 5, y + 5, 9, 4);

    g.fillRect(x + 30, y + 5, 9, 4);


    // Brake Lights

    const brakeLight =

        (car === player && braking) ||

        car.isBraking;


    g.fillStyle = brakeLight
        ? "#ff0000"
        : "#ff3355";


    if (brakeLight) {

        g.shadowColor = "#ff0000";

        g.shadowBlur = 12;

    }


    g.fillRect(x + 5, y + 67, 9, 4);

    g.fillRect(x + 30, y + 67, 9, 4);

    g.shadowBlur = 0;


    // Traffic Indicators

    if (

        car.indicator &&

        Math.floor(elapsed * 5) % 2 === 0

    ) {

        const lightX = car.indicator < 0
            ? x + 2
            : x + 35;


        g.fillStyle = "#ffab00";

        g.shadowColor = "#ffab00";

        g.shadowBlur = 9;


        g.fillRect(lightX, y + 7, 7, 6);

        g.fillRect(lightX, y + 62, 7, 6);

    }


    g.restore();

}


// Move Player Left

function moveLeft() {

    if (gameState !== "running") return;


    if (player.lane > 0) {

        player.lane--;

        player.targetX = lanes[player.lane];

    }

}


// Move Player Right

function moveRight() {

    if (gameState !== "running") return;


    if (player.lane < 2) {

        player.lane++;

        player.targetX = lanes[player.lane];

    }

}


// Smooth Steering

function movePlayer(dt) {

    const difference = player.targetX - player.x;

    const movement =
        performanceStats.handling * dt;


    if (Math.abs(difference) <= movement) {

        player.x = player.targetX;

    } else {

        player.x += Math.sign(difference) * movement;

    }

}


// Braking System

function updateBrakeInput() {

    braking =

        gameState === "running" &&

        (brakeKeys.size > 0 ||
         brakePointer !== null);


    // Cancel Nitro While Braking

    if (braking && nitroTime > 0) {

        nitroTime = 0;

        nitroCooldown = 6;

    }


    get("brake").classList.toggle(

        "active",

        braking

    );


    get("speed").classList.toggle(

        "braking",

        braking

    );

}


function releaseBrake() {

    brakeKeys.clear();

    brakePointer = null;

    braking = false;


    get("brake").classList.remove("active");

    get("speed").classList.remove("braking");

}


// Mobile and Mouse Brake Controls

get("brake").addEventListener("pointerdown", function (event) {

    if (gameState !== "running") return;

    if (event.button !== 0) return;

    if (brakePointer !== null) return;


    event.preventDefault();

    brakePointer = event.pointerId;

    this.setPointerCapture(event.pointerId);

    updateBrakeInput();

});


function endPointerBrake(event) {

    if (event.pointerId !== brakePointer) return;

    brakePointer = null;

    updateBrakeInput();

}


get("brake").addEventListener(

    "pointerup",

    endPointerBrake

);


get("brake").addEventListener(

    "pointercancel",

    endPointerBrake

);


get("brake").addEventListener(

    "lostpointercapture",

    endPointerBrake

);


// Acceleration and Deceleration

function updateSpeed(dt) {

    let targetSpeed = Math.min(

        520 + performanceStats.engine,

        240 + performanceStats.engine + score * 0.5

    );


    if (nitroTime > 0) {

        targetSpeed *= 1.5;

    }


    // Apply Brake

    if (braking) {

        speed = Math.max(

            minimumSpeed,

            speed - brakePower * dt

        );

    }


    // Automatic Acceleration

    else if (speed < targetSpeed) {

        const power =
            nitroTime > 0 ? 500 : acceleration;


        speed = Math.min(

            targetSpeed,

            speed + power * dt

        );

    }


    // Return to Normal Speed

    else {

        speed = Math.max(

            targetSpeed,

            speed - 350 * dt

        );

    }

}


// Screen Controls

get("left").addEventListener("click", moveLeft);

get("right").addEventListener("click", moveRight);

get("nitro").addEventListener("click", activateNitro);


// Keyboard Controls

document.addEventListener("keydown", function (event) {

    if (gameScreen.hidden || adBusy) return;

    const key = event.key.toLowerCase();


    // Pause and Resume

    if (key === "p" || key === "escape") {

        event.preventDefault();

        if (event.repeat) return;


        if (gameState === "running") {

            pauseGame();

        } else if (gameState === "paused") {

            resumeGame();

        }

        return;

    }


    if (gameState !== "running") return;


    if (

        ["arrowleft", "arrowright", "arrowdown",
         "a", "d", "s"].includes(key)

        || event.code === "Space"

    ) {

        event.preventDefault();

    }


    // Brake

    if (key === "arrowdown" || key === "s") {

        brakeKeys.add(key);

        updateBrakeInput();

        return;

    }


    if (event.repeat) return;


    // Left

    if (key === "arrowleft" || key === "a") {

        moveLeft();

    }


    // Right

    if (key === "arrowright" || key === "d") {

        moveRight();

    }


    // Nitro

    if (event.code === "Space") {

        activateNitro();

    }

});


// Release Brake

document.addEventListener("keyup", function (event) {

    const key = event.key.toLowerCase();


    if (key === "arrowdown" || key === "s") {

        brakeKeys.delete(key);

        updateBrakeInput();

    }

});


// Pause When Window Loses Focus

window.addEventListener("blur", function () {

    releaseBrake();


    if (gameState === "running") {

        pauseGame();

    }

});


// Generate Traffic Cars

function createTraffic() {

    if (speed < 140) return;


    const availableLanes = [0, 1, 2].filter(lane => {

        return !traffic.some(car => {

            return (

                car.lane === lane ||

                car.targetLane === lane

            ) && car.y < 120;

        });

    });


    // Keep Space Between Traffic Cars

    if (availableLanes.length < 2) return;


    const lane = availableLanes[

        Math.floor(

            Math.random() * availableLanes.length

        )

    ];


    const colours = [

        "#ef4444",

        "#facc15",

        "#ffffff",

        "#f97316",

        "#a855f7"

    ];


    // Normal Driving Speed

    const cruiseSpeed = Math.min(

        520 + performanceStats.engine,

        240 + performanceStats.engine + score * 0.5

    );


    // Independent Traffic Speed

    const speedDifference =
        85 + Math.random() * 65;


    const trafficSpeed = Math.max(

        80,

        Math.min(speed, cruiseSpeed) - speedDifference

    );


    traffic.push({

        lane: lane,

        targetLane: null,

        x: lanes[lane],

        y: -85,

        width: 44,

        height: 75,

        color: colours[

            Math.floor(

                Math.random() * colours.length

            )

        ],

        driveSpeed: trafficSpeed,

        currentSpeed: trafficSpeed,

        indicator: 0,

        signalTime: 0,

        changing: false,

        isBraking: false,

        laneTimer: 0.15 + Math.random() * 0.4

    });


    createCoins(lane);

}


// Check Safe Lane Change

function canChangeLane(car, targetLane, warningTime = 0.7) {

    if (targetLane < 0 || targetLane > 2) {

        return false;

    }


    // Change Lanes Only In Upper Road Area

    if (car.y < 0 || car.y > 180) {

        return false;

    }


    const horizon = warningTime + 0.4;


    const closingSpeed = Math.max(

        0,

        speed - car.currentSpeed

    );


    // Predict Distance From Player

    const predictedPosition =

        car.y +

        car.height +

        closingSpeed * horizon +

        40;


    if (predictedPosition > player.y - 95) {

        return false;

    }


    // Check Nearby Traffic Cars

    for (const other of traffic) {

        if (other === car) continue;


        if (

            other.lane !== targetLane &&

            other.targetLane !== targetLane

        ) {

            continue;

        }


        const gap = other.y - car.y;


        const futureGap = gap +

            (car.currentSpeed - other.currentSpeed)

            * horizon;


        if (

            Math.abs(gap) < 125 ||

            Math.abs(futureGap) < 125 ||

            gap * futureGap < 0

        ) {

            return false;

        }

    }


    return true;

}


// Traffic Lane Changing

function updateTrafficLane(car, dt) {

    // Smooth Lane Movement

    if (car.changing) {

        const targetX = lanes[car.targetLane];

        const difference = targetX - car.x;

        const movement = 280 * dt;


        if (Math.abs(difference) <= movement) {

            car.x = targetX;

            car.lane = car.targetLane;

            car.targetLane = null;

            car.changing = false;

            car.indicator = 0;

            car.laneTimer = 4 + Math.random() * 3;

        }

        else {

            car.x += Math.sign(difference) * movement;

        }

        return;

    }


    // Indicator Before Changing Lane

    if (car.indicator !== 0) {

        car.signalTime = Math.max(

            0,

            car.signalTime - dt

        );


        // Cancel Unsafe Lane Change

        if (!canChangeLane(

            car,

            car.targetLane,

            car.signalTime

        )) {

            car.indicator = 0;

            car.targetLane = null;

            car.signalTime = 0;

            car.laneTimer = 0.25;

            return;

        }


        if (car.signalTime === 0) {

            car.changing = true;

        }

        return;

    }


    // Wait Until Traffic Car Is Visible

    if (car.y < 0 || car.y > 180) {

        return;

    }


    // Lane Changing Timer

    car.laneTimer -= dt;

    if (car.laneTimer > 0) return;


    // Available Lanes

    const options = [

        car.lane - 1,

        car.lane + 1

    ].filter(lane => canChangeLane(car, lane));


    if (options.length === 0) {

        car.laneTimer = 0.25;

        return;

    }


    // Select New Lane

    car.targetLane = options[

        Math.floor(

            Math.random() * options.length

        )

    ];


    // Activate Indicator

    car.indicator =
        car.targetLane > car.lane ? 1 : -1;


    // Indicator Warning Time

    car.signalTime = 0.7;

}


// Independent Traffic Movement

function updateTraffic(dt) {

    // Traffic Speed Adjustment

    for (const car of traffic) {

        let targetSpeed = car.driveSpeed;


        // Slow Down Behind Other Cars

        for (const other of traffic) {

            if (other === car) continue;


            if (Math.abs(other.x - car.x) > 55) {

                continue;

            }


            const distance = car.y - other.y;


            if (distance > 0 && distance < 145) {

                targetSpeed = Math.min(

                    targetSpeed,

                    other.currentSpeed

                );

            }

        }


        car.isBraking =
            targetSpeed < car.currentSpeed - 2;


        if (car.currentSpeed > targetSpeed) {

            car.currentSpeed = Math.max(

                targetSpeed,

                car.currentSpeed - 220 * dt

            );

        } else {

            car.currentSpeed = Math.min(

                targetSpeed,

                car.currentSpeed + 60 * dt

            );

        }

    }


    // Move Traffic Cars

    for (const car of traffic) {

        const relativeSpeed =
            speed - car.currentSpeed;


        car.y += relativeSpeed * dt;

    }


    // Update Traffic Lane Changes

    for (const car of traffic) {

        updateTrafficLane(car, dt);

    }


    // Remove Cars Outside Screen

    traffic = traffic.filter(car =>

        car.y < H + 100 &&

        car.y > -250

    );

}


// Generate Coins

function createCoins(trafficLane) {

    const availableLanes =
        [0, 1, 2].filter(lane => lane !== trafficLane);


    const lane = availableLanes[

        Math.floor(

            Math.random() * availableLanes.length

        )

    ];


    for (let i = 0; i < 3; i++) {

        roadCoins.push({

            x: lanes[lane] + 22,

            y: -45 - i * 44,

            radius: 11

        });

    }

}


// Draw Coins

function drawCoin(coin) {

    ctx.fillStyle = "#facc15";

    ctx.beginPath();

    ctx.arc(

        coin.x,

        coin.y,

        coin.radius,

        0,

        Math.PI * 2

    );

    ctx.fill();


    ctx.strokeStyle = "#ca8a04";

    ctx.lineWidth = 2;

    ctx.stroke();


    ctx.fillStyle = "#a16207";

    ctx.font = "bold 15px Arial";

    ctx.textAlign = "center";


    ctx.fillText(

        "$",

        coin.x,

        coin.y + 5

    );

}


// Collect Coins

function collectCoins() {

    roadCoins = roadCoins.filter(coin => {

        const coinBox = {

            x: coin.x - coin.radius,

            y: coin.y - coin.radius,

            width: coin.radius * 2,

            height: coin.radius * 2

        };


        if (collision(player, coinBox)) {

            coins++;

            playSound("coin");

            return false;

        }


        return coin.y - coin.radius < H;

    });

}


// Activate Nitro

function activateNitro() {

    if (

        gameState !== "running" ||

        braking ||

        nitroTime > 0 ||

        nitroCooldown > 0

    ) return;


    nitroTime = performanceStats.nitro;

    playSound("nitro");

}


// Nitro Timer

function updateNitro(dt) {

    if (nitroTime > 0) {

        nitroTime -= dt;


        if (nitroTime <= 0) {

            nitroTime = 0;

            nitroCooldown = 6;

        }

    }

    else {

        nitroCooldown = Math.max(

            0,

            nitroCooldown - dt

        );

    }

}


// Draw Nitro Flames

function drawNitro() {

    if (nitroTime <= 0) return;


    for (const offset of [8, 25]) {

        ctx.fillStyle = "#22d3ee";

        ctx.beginPath();


        ctx.moveTo(

            player.x + offset,

            player.y + 74

        );


        ctx.lineTo(

            player.x + offset + 7,

            player.y + 94

        );


        ctx.lineTo(

            player.x + offset + 14,

            player.y + 74

        );


        ctx.fill();

    }

}


// Night Effect

function drawNight() {

    if (!isNight()) return;


    const center = player.x + 22;


    const light = ctx.createRadialGradient(

        center,

        player.y - 35,

        15,

        center,

        player.y - 35,

        260

    );


    light.addColorStop(

        0,

        "rgba(0, 0, 20, 0)"

    );


    light.addColorStop(

        0.4,

        "rgba(0, 0, 20, 0.15)"

    );


    light.addColorStop(

        1,

        "rgba(0, 0, 25, 0.76)"

    );


    ctx.fillStyle = light;

    ctx.fillRect(0, 0, W, H);

}


// Draw Complete Game Frame

function drawFrame() {

    drawRoad();


    for (const coin of roadCoins) {

        drawCoin(coin);

    }


    for (const car of traffic) {

        drawCar(car);

    }


    drawNitro();

    drawCar(player);

    drawNight();

}


// Collision Detection

function collision(a, b) {

    return (

        a.x < b.x + b.width &&

        a.x + a.width > b.x &&

        a.y < b.y + b.height &&

        a.y + a.height > b.y

    );

}


// Update Game Display

function updateHUD() {

    get("score").textContent = Math.floor(score);

    get("coins").textContent = coins;

    get("speed").textContent =
        Math.round(speed * 0.4) + " km/h";

    get("environmentName").textContent =
        environments[currentEnvironment()].name;

    get("dayNight").textContent =
        isNight() ? "NIGHT" : "DAY";


    const running = gameState === "running";


    get("left").disabled = !running;

    get("right").disabled = !running;

    get("pause").disabled = !running;

    get("brake").disabled = !running;


    const button = get("nitro");


    if (nitroTime > 0) {

        button.textContent =
            "BOOST " + Math.ceil(nitroTime) + "s";

        button.disabled = true;

    }


    else if (nitroCooldown > 0) {

        button.textContent =
            Math.ceil(nitroCooldown) + "s";

        button.disabled = true;

    }


    else {

        button.textContent = "NITRO";

        button.disabled = !running || braking;

    }

}


// Stop Race

function stopRace() {

    cancelAnimationFrame(animationId);

    releaseBrake();

    stopEngineSound();

    sdkGameplayStop();

}


// Pause Game

function pauseGame() {

    if (gameState !== "running") return;

    gameState = "paused";

    stopRace();

    get("pauseOverlay").hidden = false;

    updateHUD();

}


// Resume Game

function resumeGame() {

    if (gameState !== "paused") return;

    unlockAudio();

    releaseBrake();

    gameState = "running";

    get("pauseOverlay").hidden = true;

    updateHUD();

    sdkGameplayStart();

    lastTime = performance.now();

    animationId = requestAnimationFrame(gameLoop);

}


// Pause and Restart Buttons

get("pause").addEventListener("click", pauseGame);

get("resume").addEventListener("click", resumeGame);

get("pauseRestart").addEventListener("click", startGame);

get("restart").addEventListener("click", startGame);


// Automatically Pause and Save

document.addEventListener("visibilitychange", function () {

    if (document.hidden && gameState === "running") {

        pauseGame();

    }


    if (document.hidden) {

        stopEngineSound();

        saveProgress();

    }

});


window.addEventListener("pagehide", function () {

    if (gameState === "running") {

        pauseGame();

    }

    stopEngineSound();

    saveProgress();

});


// Game Over

function gameOver() {

    if (gameState !== "running") return;

    gameState = "over";

    stopRace();

    playSound("crash");

    saveProgress();

    updateHUD();

    updateGameOver();

    get("gameOverOverlay").hidden = false;

}


// Update Game Over Screen

function updateGameOver() {

    get("finalScore").textContent =
        Math.floor(score);

    get("finalCoins").textContent = coins;

    get("finalBest").textContent = bestScore;

    get("saveStatus").textContent =
        storageOK
            ? "Progress Saved!"
            : "Browser storage unavailable.";


    updateAdButtons();

}


// Main Game Loop

function gameLoop(currentTime) {

    if (gameState !== "running") return;


    const dt = Math.min(

        Math.max(

            0,

            (currentTime - lastTime) / 1000

        ),

        0.033

    );


    lastTime = currentTime;

    elapsed += dt;


    // Update Nitro and Music

    updateNitro(dt);

    updateMusic(dt);


    // Update Speed

    updateSpeed(dt);


    // Update Car Engine Sound

    updateEngineSound();


    // Calculate Score According to Speed

    const scoreRate = Math.max(

        0,

        (speed - minimumSpeed) / 165

    );


    score += dt * 10 * scoreRate;


    // Moving Road

    worldDistance += speed * dt;


    // Player Steering

    movePlayer(dt);


    // Generate Traffic

    spawnTimer += dt;


    const spawnInterval = Math.max(

        0.85,

        1.35 - elapsed * 0.002

    );


    if (spawnTimer >= spawnInterval) {

        spawnTimer = 0;

        createTraffic();

    }


    // Update Moving Traffic

    updateTraffic(dt);


    // Move Coins

    for (const coin of roadCoins) {

        coin.y += speed * dt;

    }


    // Detect Accident

    if (traffic.some(car => collision(player, car))) {

        drawFrame();

        gameOver();

        return;

    }


    // Collect Coins

    collectCoins();


    // Draw Game

    drawFrame();

    updateHUD();


    // Continue Animation

    animationId = requestAnimationFrame(gameLoop);

}


// CrazyGames Advertisement SDK

const ENABLE_CRAZYGAMES_ADS = false;

let adSDK = null;


async function initializeAds() {

    if (!ENABLE_CRAZYGAMES_ADS) return;


    try {

        await new Promise((resolve, reject) => {

            const script =
                document.createElement("script");

            script.src =
                "https://sdk.crazygames.com/" +
                "crazygames-sdk-v3.js";


            script.onload = resolve;

            script.onerror = reject;

            document.head.append(script);

        });


        const sdk = window.CrazyGames.SDK;

        await sdk.init();


        if (

            sdk.environment === "crazygames" ||

            sdk.environment === "local"

        ) {

            adSDK = sdk;


            if (gameState === "running") {

                sdkGameplayStart();

            }


            updateAdButtons();

        }

    } catch (error) {

        console.warn("Advertisement SDK unavailable.");

    }

}


// SDK Gameplay Start

function sdkGameplayStart() {

    try {

        adSDK?.game.gameplayStart();

    } catch (error) {}

}


// SDK Gameplay Stop

function sdkGameplayStop() {

    try {

        adSDK?.game.gameplayStop();

    } catch (error) {}

}


// Advertisement Buttons

function updateAdButtons() {

    const available =
        Boolean(adSDK) && gameState === "over";


    get("reviveAd").hidden =
        !available || reviveUsed;

    get("coinAd").hidden =
        !available || coinAdUsed;


    get("reviveAd").disabled = adBusy;

    get("coinAd").disabled = adBusy;

    get("restart").disabled = adBusy;


    document.querySelectorAll(".back-menu")
        .forEach(button => {

            button.disabled = adBusy;

        });

}


// Rewarded Advertisements

function requestRewardedAd(reward) {

    if (

        !adSDK ||

        adBusy ||

        gameState !== "over"

    ) return;


    if (reward === "revive" && reviveUsed) return;

    if (reward === "coins" && coinAdUsed) return;


    adBusy = true;

    stopEngineSound();


    get("adMessage").textContent =
        "Loading advertisement...";


    updateAdButtons();

    sdkGameplayStop();


    let completed = false;


    function finish(success) {

        if (completed) return;

        completed = true;

        adBusy = false;

        unlockAudio();


        // Advertisement Error

        if (!success) {

            get("adMessage").textContent =
                "Ad unavailable. Please try again.";

            updateAdButtons();

            return;

        }


        // Extra Life Reward

        if (reward === "revive") {

            reviveUsed = true;

            traffic = [];

            roadCoins = [];

            spawnTimer = 0;

            player.lane = 1;

            player.x = lanes[1];

            player.targetX = lanes[1];

            nitroTime = 0;

            nitroCooldown = 0;

            releaseBrake();

            speed = 240 + performanceStats.engine;

            gameState = "running";


            get("gameOverOverlay").hidden = true;

            get("adMessage").textContent = "";


            updateAdButtons();

            updateHUD();

            sdkGameplayStart();


            lastTime = performance.now();

            animationId =
                requestAnimationFrame(gameLoop);

        }


        // Bonus Coins Reward

        if (reward === "coins") {

            coinAdUsed = true;

            coins += 10;

            saveProgress();

            updateGameOver();


            get("adMessage").textContent =
                "10 bonus coins received!";

        }

    }


    try {

        adSDK.ad.requestAd("rewarded", {

            adStarted: function () {

                stopEngineSound();


                if (audioContext) {

                    audioContext.suspend()
                        .catch(() => {});

                }

            },


            adFinished: function () {

                finish(true);

            },


            adError: function () {

                finish(false);

            }

        });

    } catch (error) {

        finish(false);

    }

}


// Reward Advertisement Buttons

get("reviveAd").addEventListener("click", function () {

    requestRewardedAd("revive");

});


get("coinAd").addEventListener("click", function () {

    requestRewardedAd("coins");

});


// Initialize Game

updateTotals();

showScreen(mainMenu);

initializeAds();

