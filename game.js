
// GAME VARIABLES

let points = 0;
let autoClickers = 0;
let upgradeCost = 10;

let clickPower = 1;
let clickUpgradeCost = 25;

let autoClickerPower = 1;
let autoClickerPowerCost = 50;

const SAVE_VERSION = 3;
let saveLoadBlocked = false;

// HTML ELEMENTS

const pointsDisplay = document.querySelector("#points");
const rateDisplay = document.querySelector("#rate");
const clickButton = document.querySelector("#click-button");
const upgradeButton = document.querySelector("#upgrade-button");

const saveButton = document.querySelector("#save-button");
const resetButton = document.querySelector("#reset-button");
const saveStatus = document.querySelector("#save-status");

const clickUpgradeButton = document.querySelector("#click-upgrade-button");

const autoPowerButton =
    document.querySelector("#auto-power-button");

// SAVE GAME

function saveGame() {

    //Don't overwrite saves from a newer game version
    if (saveLoadBlocked) return;

    const saveData = {
    version: SAVE_VERSION,
    points: points,
    autoClickers: autoClickers,
    upgradeCost: upgradeCost,
    clickPower: clickPower,
    clickUpgradeCost: clickUpgradeCost,
    autoClickerPower: autoClickerPower,
    autoClickerPowerCost: autoClickerPowerCost
};
    localStorage.setItem("incrementSave", JSON.stringify(saveData));

    saveStatus.textContent = "Game saved!";

}


// LOAD GAME

function loadGame() {

    const savedGame = localStorage.getItem("incrementSave");

    if (!savedGame) return;

    try {

        let saveData = JSON.parse(savedGame);

        // OLD SAVE DETECTION
        // Saves without a version number are version 0.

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

        // VERSION 0 TO VERSION 1

if (saveData.version === 0) {

    saveData.version = 1;

}

// VERSION 1 TO VERSION 2

if (saveData.version === 1) {

    saveData.clickPower = 1;
    saveData.clickUpgradeCost = 25;

    saveData.version = 2;

}
// VERSION 2 TO VERSION 3

if (saveData.version === 2) {
    saveData.autoClickerPower = 1;
    saveData.autoClickerPowerCost = 50;

    saveData.version = 3;
}
        // CHECK SAVE VERSION

        if (saveData.version !== SAVE_VERSION) {
            throw new Error("Unsupported save version.");
        }

        // LOAD GAME DATA

        points = Number.isFinite(saveData.points)
            ? Math.max(0, saveData.points)
            : 0;

        autoClickers = Number.isInteger(saveData.autoClickers)
            ? Math.max(0, saveData.autoClickers)
            : 0;

        upgradeCost = Number.isFinite(saveData.upgradeCost)
            ? Math.max(1, saveData.upgradeCost)
            : 10;

            clickPower = Number.isInteger(saveData.clickPower)
    ? Math.max(1, saveData.clickPower)
    : 1;

clickUpgradeCost = Number.isFinite(saveData.clickUpgradeCost)
    ? Math.max(1, saveData.clickUpgradeCost)
    : 25;
    autoClickerPower = Number.isInteger(saveData.autoClickerPower)
    ? Math.max(1, saveData.autoClickerPower)
    : 1;

autoClickerPowerCost = Number.isFinite(saveData.autoClickerPowerCost)
    ? Math.max(1, saveData.autoClickerPowerCost)
    : 50;    
    
    // SAVE THE UPDATED FORMAT

        saveGame();

        saveStatus.textContent = "Previous save loaded.";

    } catch (error) {

        console.error("Save loading error:", error);

        saveStatus.textContent = "Save file could not be loaded.";

    }

}


// UPDATE DISPLAY

function updateDisplay() {

    pointsDisplay.textContent = Math.floor(points);
    rateDisplay.textContent =
    (autoClickers * autoClickerPower) + " points per second";

    upgradeButton.textContent = "Buy: " + upgradeCost + " points";
autoPowerButton.textContent =
    "Buy: " + autoClickerPowerCost + " points";
}


// CLICKING THE MAIN BUTTON

clickButton.addEventListener("click", function() {

    points += clickPower;

    updateDisplay();
    saveGame();

});


// BUYING AN UPGRADE

upgradeButton.addEventListener("click", function() {

    if (points >= upgradeCost) {

        points -= upgradeCost;
        autoClickers += 1;

        upgradeCost = Math.ceil(upgradeCost * 1.5);

        updateDisplay();
        saveGame();

    }

});

autoPowerButton.addEventListener("click", function() {
    if (points >= autoClickerPowerCost) {
        points -= autoClickerPowerCost;
        autoClickerPower += 1;
        autoClickerPowerCost =
            Math.ceil(autoClickerPowerCost * 2);

        updateDisplay();
        saveGame();
    }
});

// BUYING CLICK POWER UPGRADE

clickUpgradeButton.addEventListener("click", function() {

    if (points >= clickUpgradeCost) {

        points -= clickUpgradeCost;

        clickPower += 1;

        clickUpgradeCost = Math.ceil(clickUpgradeCost * 1.8);

        updateDisplay();
        saveGame();

    }

});


// AUTOMATIC POINT GENERATION

setInterval(function() {
    points += autoClickers * autoClickerPower;
    updateDisplay();
    saveGame();
}, 1000);


// MANUAL SAVE BUTTON

saveButton.addEventListener("click", function() {

    saveGame();

});


// RESTART BUTTON

resetButton.addEventListener("click", function() {

    const confirmReset = confirm("Are you sure you want to restart? All saved progress will be lost.");

    if (confirmReset) {

        points = 0;
        autoClickers = 0;
        upgradeCost = 10;
clickPower = 1;
clickUpgradeCost = 25;
autoClickerPower = 1;
autoClickerPowerCost = 50;

        saveLoadBlocked = false;

        localStorage.removeItem("incrementSave");

        updateDisplay();

        saveStatus.textContent = "Game restarted. New game started.";

    }

});


// START GAME

loadGame();
updateDisplay();
