// ==========================================
// GAME CONFIGURATION
// ==========================================

const SAVE_VERSION = 5;

const GAME_CONFIG = {
    saveKey: "incrementDevSave",

    factoryOutput: 25,

    
upgrades: {
    autoClicker: {
        name: "Auto Clicker",
        startingCost: 10,
        costMultiplier: 1.5,
        description: "Generates points automatically."
    },

    factory: {
        name: "Factory",
        startingCost: 500,
        costMultiplier: 1.5,
        description: "Generates 25 points per second.",
        unlockRequirement: 5
    },

    clickPower: {
        name: "Click Power",
        startingCost: 25,
        costMultiplier: 1.8,
        description: "Increases points earned per click."
    },

    autoClickerPower: {
        name: "Auto Clicker Power",
        startingCost: 50,
        costMultiplier: 2,
        description: "Increases Auto Clicker production."
    }
}

};
let saveLoadBlocked = false;
// ==========================================
// GAME STATE
// ==========================================

const gameState = {
    points: 0,

    clickPower: 1,
    clickUpgradeCost: GAME_CONFIG.upgrades.clickPower.startingCost,

    autoClickerPower: 1,
    autoClickerPowerCost: GAME_CONFIG.upgrades.autoClickerPower.startingCost,

  upgrades: {
    autoClicker: {
        owned: 0,
        cost: GAME_CONFIG.upgrades.autoClicker.startingCost,
        configKey: "autoClicker"
    },

    factory: {
        owned: 0,
        cost: GAME_CONFIG.upgrades.factory.startingCost,
        configKey: "factory"
    }
}
};



// ==========================================
// HTML ELEMENTS
// ==========================================

const pointsDisplay = document.querySelector("#points");
const rateDisplay = document.querySelector("#rate");

const clickButton = document.querySelector("#click-button");

const upgradeButton = document.querySelector("#upgrade-button");
const clickUpgradeButton = document.querySelector("#click-upgrade-button");
const autoPowerButton = document.querySelector("#auto-power-button");
const factoryButton = document.querySelector("#factory-button");

const saveButton = document.querySelector("#save-button");
const resetButton = document.querySelector("#reset-button");
const saveStatus = document.querySelector("#save-status");

const clickInfo = document.querySelector("#click-info");
const autoInfo = document.querySelector("#auto-info");

const autoOwned = document.querySelector("#auto-owned");
const clickLevel = document.querySelector("#click-level");
const powerLevel = document.querySelector("#power-level");
const factoryOwned = document.querySelector("#factory-owned");

const factoryInfo = document.querySelector("#factory-info");


// ==========================================
// SAVE GAME
// ==========================================

function saveGame() {

    // Don't overwrite saves from a newer game version
    if (saveLoadBlocked) return;

    const saveData = {
        version: SAVE_VERSION,

        points: gameState.points,

        clickPower: gameState.clickPower,
        clickUpgradeCost: gameState.clickUpgradeCost,

        autoClickerPower: gameState.autoClickerPower,
        autoClickerPowerCost: gameState.autoClickerPowerCost,

        upgrades: {
            autoClicker: {
                owned: gameState.upgrades.autoClicker.owned,
                cost: gameState.upgrades.autoClicker.cost
            },

            factory: {
                owned: gameState.upgrades.factory.owned,
                cost: gameState.upgrades.factory.cost
            }
        }
    };

    localStorage.setItem(
        GAME_CONFIG.saveKey,
        JSON.stringify(saveData)
    );

    saveStatus.textContent = "Game saved!";
}


// ==========================================
// LOAD GAME
// ==========================================

function loadGame() {

    const savedGame = localStorage.getItem(GAME_CONFIG.saveKey);

    if (!savedGame) return;

    try {

        let saveData = JSON.parse(savedGame);

        if (saveData.version === undefined) {
            saveData.version = 0;
        }

        // FUTURE SAVE PROTECTION

        if (saveData.version > SAVE_VERSION) {

            saveLoadBlocked = true;

            saveStatus.textContent =
                "This save requires a newer version of Increment.";

            return;
        }


        // SAVE MIGRATIONS

        if (saveData.version === 0) {
            saveData.version = 1;
        }

        if (saveData.version === 1) {

            saveData.clickPower = 1;
            saveData.clickUpgradeCost = 25;

            saveData.version = 2;
        }

        if (saveData.version === 2) {

            saveData.autoClickerPower = 1;
            saveData.autoClickerPowerCost = 50;

            saveData.version = 3;
        }

        if (saveData.version === 3) {

            saveData.factories = 0;
            saveData.factoryCost = 500;

            saveData.version = 4;
        }

        if (saveData.version === 4) {

    const existingUpgrades = saveData.upgrades || {};

    saveData.upgrades = {
        autoClicker: {
            owned:
                existingUpgrades.autoClicker?.owned ??
                saveData.autoClickers ??
                0,

            cost:
                existingUpgrades.autoClicker?.cost ??
                saveData.upgradeCost ??
                GAME_CONFIG.upgrades.autoClicker.startingCost
        },

        factory: {
            owned:
                existingUpgrades.factory?.owned ??
                saveData.factories ??
                0,

            cost:
                existingUpgrades.factory?.cost ??
                saveData.factoryCost ??
                GAME_CONFIG.upgrades.factory.startingCost
        }
    };

    saveData.version = 5;
}


        // CHECK SAVE VERSION

        if (saveData.version !== SAVE_VERSION) {
            throw new Error("Unsupported save version.");
        }


        // LOAD BASIC GAME DATA

        gameState.points = Number.isFinite(saveData.points)
            ? Math.max(0, saveData.points)
            : 0;

        gameState.clickPower = Number.isInteger(saveData.clickPower)
            ? Math.max(1, saveData.clickPower)
            : 1;

        gameState.clickUpgradeCost = Number.isFinite(saveData.clickUpgradeCost)
            ? Math.max(1, saveData.clickUpgradeCost)
            : 25;

        gameState.autoClickerPower = Number.isInteger(saveData.autoClickerPower)
            ? Math.max(1, saveData.autoClickerPower)
            : 1;

        gameState.autoClickerPowerCost = Number.isFinite(saveData.autoClickerPowerCost)
            ? Math.max(1, saveData.autoClickerPowerCost)
            : 50;


        // SUPPORT OLD AND NEW UPGRADE FORMATS

        const oldUpgrades = saveData.upgrades || {};

        gameState.upgrades.autoClicker.owned =
            Number.isInteger(oldUpgrades.autoClicker?.owned)
                ? Math.max(0, oldUpgrades.autoClicker.owned)
                : Number.isInteger(saveData.autoClickers)
                    ? Math.max(0, saveData.autoClickers)
                    : 0;

        gameState.upgrades.autoClicker.cost =
            Number.isFinite(oldUpgrades.autoClicker?.cost)
                ? Math.max(1, oldUpgrades.autoClicker.cost)
                : Number.isFinite(saveData.upgradeCost)
                    ? Math.max(1, saveData.upgradeCost)
                    : 10;

        gameState.upgrades.factory.owned =
            Number.isInteger(oldUpgrades.factory?.owned)
                ? Math.max(0, oldUpgrades.factory.owned)
                : Number.isInteger(saveData.factories)
                    ? Math.max(0, saveData.factories)
                    : 0;

        gameState.upgrades.factory.cost =
            Number.isFinite(oldUpgrades.factory?.cost)
                ? Math.max(1, oldUpgrades.factory.cost)
                : Number.isFinite(saveData.factoryCost)
                    ? Math.max(1, saveData.factoryCost)
                    : 500;


        // SAVE IN NEW FORMAT

        saveGame();

        saveStatus.textContent = "Game loaded successfully.";

    } catch (error) {

        console.error("Save loading error:", error);

        saveStatus.textContent = "Save file could not be loaded.";
    }
}


// ==========================================
// NUMBER FORMATTING
// ==========================================

function formatNumber(number) {
    return Math.floor(number).toLocaleString();
}


// ==========================================
// POINT GENERATION
// ==========================================

function getPointsPerSecond() {

    const autoClicker = gameState.upgrades.autoClicker;
    const factory = gameState.upgrades.factory;

    const autoProduction =
        autoClicker.owned * gameState.autoClickerPower;

    const factoryProduction =
        factory.owned * GAME_CONFIG.factoryOutput;

    return autoProduction + factoryProduction;
}


// ==========================================
// UPDATE DISPLAY
// ==========================================

function updateDisplay() {

    updateScoreDisplay();
    updateClickDisplay();
    updateUpgradeDisplay();
}


// SCORE DISPLAY

function updateScoreDisplay() {

    const rate = getPointsPerSecond();

    pointsDisplay.textContent =
        formatNumber(gameState.points);

    rateDisplay.textContent =
        formatNumber(rate) + " points per second";
}


// CLICK DISPLAY

function updateClickDisplay() {

    clickInfo.textContent =
        "Every click generates " +
        formatNumber(gameState.clickPower) +
        (gameState.clickPower === 1
            ? " point."
            : " points.");
}


// UPGRADE DISPLAY

function updateUpgradeDisplay() {

    const autoClicker = gameState.upgrades.autoClicker;
    const factory = gameState.upgrades.factory;

    const powerLocked = autoClicker.owned === 0;

    // DESCRIPTIONS

    autoInfo.textContent =
        "Generates " +
        formatNumber(gameState.autoClickerPower) +
        (gameState.autoClickerPower === 1
            ? " point"
            : " points") +
        " per second.";


    // OWNED COUNTS

    autoOwned.textContent =
        "Owned: " + formatNumber(autoClicker.owned);

    clickLevel.textContent =
        "Level: " + formatNumber(gameState.clickPower);

    powerLevel.textContent =
        "Level: " + formatNumber(gameState.autoClickerPower);

    factoryOwned.textContent =
        "Owned: " + formatNumber(factory.owned);


    // BUTTON TEXT

    upgradeButton.textContent =
        "Buy: " + formatNumber(autoClicker.cost) + " points";

    clickUpgradeButton.textContent =
        "Buy: " + formatNumber(gameState.clickUpgradeCost) + " points";

    autoPowerButton.textContent = powerLocked
        ? "Locked: buy an Auto Clicker"
        : "Buy: " +
            formatNumber(gameState.autoClickerPowerCost) +
            " points";

    const factoryLocked =
    factory.owned === 0 &&
    autoClicker.owned < GAME_CONFIG.upgrades.factory.unlockRequirement;

    const factoryUnlockRequirement =
    GAME_CONFIG.upgrades.factory.unlockRequirement;

    factoryButton.textContent = factoryLocked
    ? `Locked: own ${factoryUnlockRequirement} Auto Clickers`
    : `Buy: ${formatNumber(factory.cost)} points`;


    // DISABLED STATES

    upgradeButton.disabled =
        gameState.points < autoClicker.cost;

    clickUpgradeButton.disabled =
        gameState.points < gameState.clickUpgradeCost;

    autoPowerButton.disabled =
        powerLocked ||
        gameState.points < gameState.autoClickerPowerCost;

    factoryButton.disabled =
        factoryLocked ||
        gameState.points < factory.cost;
}


// ==========================================
// GENERIC UPGRADE PURCHASING
// ==========================================

function purchaseUpgrade(upgrade) {

    if (gameState.points < upgrade.cost) {
        return;
    }

    gameState.points -= upgrade.cost;

    upgrade.owned++;

    upgrade.cost = Math.ceil(
    upgrade.cost *
    GAME_CONFIG.upgrades[upgrade.configKey].costMultiplier
);

    updateDisplay();
    saveGame();
}


function purchaseStatUpgrade(costProperty, configKey, applyUpgrade) {

    const cost = gameState[costProperty];

    if (gameState.points < cost) {
        return;
    }

    gameState.points -= cost;

    applyUpgrade();

    gameState[costProperty] = Math.ceil(
        cost * GAME_CONFIG.upgrades[configKey].costMultiplier
    );

    updateDisplay();
    saveGame();
}



// ==========================================
// MAIN CLICK BUTTON
// ==========================================

clickButton.addEventListener("click", function(event) {

    gameState.points += gameState.clickPower;

    showFloatingText(event);

    updateDisplay();
    saveGame();
});


// ==========================================
// BUYING AUTO CLICKERS
// ==========================================

upgradeButton.addEventListener("click", function() {

    purchaseUpgrade(
        gameState.upgrades.autoClicker
    );
});


// ==========================================
// BUYING CLICK POWER
// ==========================================


clickUpgradeButton.addEventListener("click", function() {

    purchaseStatUpgrade(
    "clickUpgradeCost",
    "clickPower",
    function() {
        gameState.clickPower++;
    }
);

});



// ==========================================
// BUYING AUTO CLICKER POWER
// ==========================================


autoPowerButton.addEventListener("click", function() {

    if (gameState.upgrades.autoClicker.owned === 0) {
        return;
    }

    purchaseStatUpgrade(
    "autoClickerPowerCost",
    "autoClickerPower",
    function() {
        gameState.autoClickerPower++;
    }
);

});



// ==========================================
// BUYING FACTORIES
// ==========================================

factoryButton.addEventListener("click", function() {

    const autoClicker = gameState.upgrades.autoClicker;
    const factory = gameState.upgrades.factory;

   if (
    autoClicker.owned <
        GAME_CONFIG.upgrades.factory.unlockRequirement &&
    factory.owned === 0
) {
    return;
}

    purchaseUpgrade(factory);
});


// ==========================================
// AUTOMATIC POINT GENERATION
// ==========================================

setInterval(function() {

    const production = getPointsPerSecond();

    if (production > 0) {
        gameState.points += production;

        updateDisplay();
        saveGame();
    }

}, 1000);


// ==========================================
// MANUAL SAVE BUTTON
// ==========================================

saveButton.addEventListener("click", function() {

    saveGame();
});


// ==========================================
// RESTART BUTTON
// ==========================================


resetButton.addEventListener("click", function() {

    const confirmReset = confirm(
        "Are you sure you want to restart? All saved progress will be lost."
    );

    if (confirmReset) {

        // RESET BASIC GAME STATE

        gameState.points = 0;

        // RESET STAT UPGRADES

        gameState.clickPower = 1;
        gameState.clickUpgradeCost =
            GAME_CONFIG.upgrades.clickPower.startingCost;

        gameState.autoClickerPower = 1;
        gameState.autoClickerPowerCost =
            GAME_CONFIG.upgrades.autoClickerPower.startingCost;


        // RESET GENERATOR UPGRADES

        gameState.upgrades.autoClicker.owned = 0;
        gameState.upgrades.autoClicker.cost =
            GAME_CONFIG.upgrades.autoClicker.startingCost;

        gameState.upgrades.factory.owned = 0;
        gameState.upgrades.factory.cost =
            GAME_CONFIG.upgrades.factory.startingCost;


        // RESET SAVE PROTECTION

        saveLoadBlocked = false;

        localStorage.removeItem(GAME_CONFIG.saveKey);


        // UPDATE GAME

        updateDisplay();

        saveStatus.textContent =
            "Game restarted. New game started.";
    }
});



// ==========================================
// FLOATING CLICK TEXT
// ==========================================

function showFloatingText(event) {

    const text = document.createElement("span");

    text.className = "floating-text";

    text.textContent =
        "+" + formatNumber(gameState.clickPower);

    let x = event.clientX;
    let y = event.clientY;


    // Keyboard clicks have no mouse position.
    // Use the button's center instead.

    if (event.detail === 0) {

        const box = clickButton.getBoundingClientRect();

        x = box.left + box.width / 2;
        y = box.top + box.height / 2;
    }


    text.style.left = x + "px";
    text.style.top = y + "px";

    document.body.appendChild(text);


    // Remove after animation finishes

    text.addEventListener("animationend", function() {

        text.remove();
    });
}


// ==========================================
// START GAME
// ==========================================

loadGame();
updateDisplay();
