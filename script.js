// Stores the five buildings and their locations.
const locations = [
    {
        name: "Santa Susana Hall—D2",
        north: 34.2387,
        south: 34.2384,
        east: -118.5290,
        west: -118.5294
    },
    {
        name: "University Library—D4",
        north: 34.2406,
        south: 34.2398,
        east: -118.5285,
        west: -118.5295
    },
    {
        name: "Sierra Hall—C3",
        north: 34.2393,
        south: 34.2389,
        east: -118.5300,
        west: -118.5309
    },
    {
        name: "Cypress Hall—D1",
        north: 34.2375,
        south: 34.2371,
        east: -118.5290,
        west: -118.5296
    },
    {
        name: "Bookstein Hall—C5",
        north: 34.2422,
        south: 34.2417,
        east: -118.5302,
        west: -118.5309
    }
];

// Variables for the quiz.
let map;
let currentQuestion = 0;
let correctAnswers = 0;
let incorrectAnswers = 0;
let rectangles = [];
let quizStarted = false;

// Variables for the timer.
let seconds = 0;
let timerInterval;

// Connects JavaScript to HTML.
let timer = document.getElementById("timer");
let question = document.getElementById("question");
let results = document.getElementById("results");
let summary = document.getElementById("summary");
let latitudeDisplay = document.getElementById("latitude");
let longitudeDisplay = document.getElementById("longitude");
let startButton = document.getElementById("start");
let restartButton = document.getElementById("restart");

// Randomizes the order of the buildings.
function randomizeLocations() {
    for (let i = locations.length - 1; i > 0; i--) {
        let randomIndex = Math.floor(Math.random() * (i + 1));

        // Switches two buildings.
        let temporary = locations[i];
        locations[i] = locations[randomIndex];
        locations[randomIndex] = temporary;
    }
}

// Creates the map.
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        zoom: 16,
        center: {
            lat: 34.2403,
            lng: -118.5290
        },

        // Stops the user from moving or zooming the map.
        disableDefaultUI: true,
        gestureHandling: "none",
        disableDoubleClickZoom: true,
        keyboardShortcuts: false,
        clickableIcons: false,

        // Hides the building names.
        styles: [
            {
                featureType: "all",
                elementType: "labels",
                stylers: [{visibility: "off"}]
            }
        ]
    });

    // Checks the answer when the user double-clicks.
    map.addListener("dblclick", checkAnswer);

    // Gets the coordinates when the mouse moves.
    map.addListener("mousemove", showCoordinates);

    restartQuiz();
}

// Shows the current question.
function showQuestion() {
    question.textContent = "Where is " + locations[currentQuestion].name + "?";

    document.getElementById("progress").textContent =
        "Question: " + (currentQuestion + 1) + "/" + locations.length;
}

// Creates gray boxes around the buildings.
// Based on the Google Maps rectangle example.
function showChoices() {
    for (let i = 0; i < locations.length; i++) {
        let location = locations[i];

        let rectangle = new google.maps.Rectangle({
            strokeColor: "#808080",
            strokeOpacity: 0.8,
            strokeWeight: 2,
            fillColor: "#808080",
            fillOpacity: 0.35,
            map: map,
            clickable: false,
            bounds: {
                north: location.north,
                south: location.south,
                east: location.east,
                west: location.west
            }
        });

        // Saves the rectangle in the array.
        rectangles.push(rectangle);
    }
}





// 1 - Adding a timer

function startTimer() {
    // Makes sure the quiz is ready to start.
    if (!map || quizStarted || currentQuestion >= locations.length) {
        return;
    }

    // Starts the quiz and disables the start button.
    quizStarted = true;
    startButton.disabled = true;
    showQuestion();

    // setInterval runs the function every second.
    // 1000 milliseconds equals one second.
    timerInterval = setInterval(function() {

        // Adds one second to the timer.
        seconds++;

        // Divides seconds by 60 to find the minutes.
        // Math.floor rounds the number down.
        let minutes = Math.floor(seconds / 60);

        // The % gives us the leftover seconds.
        let remainingSeconds = seconds % 60;

        // Adds a zero in front of single-digit minutes.
        if (minutes < 10) {
            minutes = "0" + minutes;
        }

        // Adds a zero in front of single-digit seconds.
        if (remainingSeconds < 10) {
            remainingSeconds = "0" + remainingSeconds;
        }

        // Updates the timer on the website.
        timer.textContent = "Time: " + minutes + ":" + remainingSeconds;

    }, 1000);
}




// 2 - Scoring and final results

function checkAnswer(event) {
    // Only checks answers if the quiz has started.
    if (!quizStarted || !event.latLng) {
        return;
    }

    // Gets the building the user needs to find.
    let location = locations[currentQuestion];

    // Gets the coordinates where the user clicked.
    let latitude = event.latLng.lat();
    let longitude = event.latLng.lng();

    let color;

    // Creates a paragraph to show the answer.
    let result = document.createElement("p");

    // Checks if the user clicked inside the correct box.
    // Latitude is checked using north and south.
    // Longitude is checked using east and west.
    // && means all conditions must be true.
    if (latitude >= location.south &&
        latitude <= location.north &&
        longitude >= location.west &&
        longitude <= location.east) {

        // Adds one to the correct score.
        correctAnswers++;

        // Makes the box green.
        color = "#008000";

        // Uses the correct class from CSS.
        result.className = "correct";
        result.textContent = location.name + ": Correct!";

    } else {

        // Adds one to the incorrect score.
        incorrectAnswers++;

        // Makes the box red.
        color = "#FF0000";

        // Uses the incorrect class from CSS.
        result.className = "incorrect";
        result.textContent = location.name + ": Incorrect!";
    }

    // Changes the correct building's box to green or red.
    rectangles[currentQuestion].setOptions({
        strokeColor: color,
        fillColor: color
    });

    // Adds the paragraph to the website.
    results.appendChild(result);

    // Updates the scores.
    updateScore();

    // Moves to the next question.
    currentQuestion++;

    // Checks if all five questions have been answered.
    if (currentQuestion === locations.length) {
        showResults();
    } else {
        showQuestion();
    }
}

// Updates the scores after each answer.
function updateScore() {

    // getElementById finds the HTML element.
    // textContent changes the text inside it.
    document.getElementById("correct").textContent =
        "Correct: " + correctAnswers;

    document.getElementById("incorrect").textContent =
        "Incorrect: " + incorrectAnswers;
}

// Shows the results when the quiz is finished.
function showResults() {

    // clearInterval stops the timer.
    clearInterval(timerInterval);

    // Stops the user from answering more questions.
    quizStarted = false;

    question.textContent = "Quiz Complete!";

    // Combines the correct and incorrect scores.
    // Example: 3 Correct, 2 Incorrect.
    summary.textContent =
        correctAnswers + " Correct, " + incorrectAnswers + " Incorrect";

    // Displays the total time.
    document.getElementById("final-time").textContent =
        "Total " + timer.textContent;
}




//EXTRA - Displaying latitude and longitude

function showCoordinates(event) {

    // Checks if Google Maps has a location for the mouse.
    if (!event.latLng) {
        return;
    }

    // Gets the latitude of the mouse.
    // Latitude tells us how far north or south we are.
    let latitude = event.latLng.lat();

    // Gets the longitude of the mouse.
    // Longitude tells us how far east or west we are.
    let longitude = event.latLng.lng();

    // toFixed() shows decimal places.
    // textContent updates the numbers on the website.
    latitudeDisplay.textContent = "Latitude: " + latitude.toFixed(4);
    longitudeDisplay.textContent = "Longitude: " + longitude.toFixed(4);

    // The mousemove listener runs this function when the mouse moves.
    // CSS keeps the coordinate box in the bottom-right corner.
}




// Restarts the quiz.
function restartQuiz() {
    if (!map) {
        return;
    }

    // Stops and resets the timer.
    clearInterval(timerInterval);
    seconds = 0;
    timer.textContent = "Time: 00:00";

    // Resets the questions and scores.
    currentQuestion = 0;
    correctAnswers = 0;
    incorrectAnswers = 0;
    quizStarted = false;
    startButton.disabled = false;

    // Removes the old rectangles.
    for (let i = 0; i < rectangles.length; i++) {
        rectangles[i].setMap(null);
    }

    rectangles = [];

    // Clears the old results.
    results.textContent = "";
    summary.textContent = "";
    document.getElementById("final-time").textContent = "";

    // Resets the coordinates.
    latitudeDisplay.textContent = "Latitude: --";
    longitudeDisplay.textContent = "Longitude: --";

    // Randomizes the buildings and shows the gray boxes.
    randomizeLocations();
    showChoices();
    updateScore();

    // Resets the question.
    document.getElementById("progress").textContent =
        "Question: 1/" + locations.length;

    question.textContent = "Click Start Quiz to begin!";
}

// Starts the quiz.
startButton.addEventListener("click", startTimer);

// Restarts the quiz.
restartButton.addEventListener("click", restartQuiz);

// Allows Google Maps to load.
window.initMap = initMap;

// Shows a message if the API key does not work.
window.gm_authFailure = function() {
    clearInterval(timerInterval);
    quizStarted = false;
    startButton.disabled = true;
    map = null;
    question.textContent = "Check your Google Maps API key.";
};
