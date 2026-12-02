
// GAME VARIABLES

let points = 0;
let autoClickers = 0;
let upgradeCost = 10;


// HTML ELEMENTS

const pointsDisplay = document.querySelector("#points");
const rateDisplay = document.querySelector("#rate");
const clickButton = document.querySelector("#click-button");
const upgradeButton = document.querySelector("#upgrade-button");

const saveButton = document.querySelector("#save-button");
const resetButton = document.querySelector("#reset-button");
const saveStatus = document.querySelector("#save-status");


// SAVE GAME

function saveGame() {

    const saveData = {
        points: points,
        autoClickers: autoClickers,
        upgradeCost: upgradeCost
    };

    localStorage.setItem("incrementSave", JSON.stringify(saveData));

    saveStatus.textContent = "Game saved!";

}


// LOAD GAME

function loadGame() {

    const savedGame = localStorage.getItem("incrementSave");

    if (savedGame) {

        const saveData = JSON.parse(savedGame);

        points = saveData.points;
        autoClickers = saveData.autoClickers;
        upgradeCost = saveData.upgradeCost;

        saveStatus.textContent = "Previous save loaded.";

    }

}


// UPDATE DISPLAY

function updateDisplay() {

    pointsDisplay.textContent = Math.floor(points);
    rateDisplay.textContent = autoClickers + " points per second";

    upgradeButton.textContent = "Buy: " + upgradeCost + " points";

}


// CLICKING THE MAIN BUTTON

clickButton.addEventListener("click", function() {

    points += 1;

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


// AUTOMATIC POINT GENERATION

setInterval(function() {

    points += autoClickers;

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

        localStorage.removeItem("incrementSave");

        updateDisplay();

        saveStatus.textContent = "Game restarted. New game started.";

    }

});


// START GAME

loadGame();
updateDisplay();
