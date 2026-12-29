// ==================================================
// ECOLOGIST CHALLENGE
// PROFESSIONAL QUIZ SYSTEM
// ==================================================


// CATEGORY INFORMATION

const CATEGORY_INFO = {
    Flora: {
        icon: "🌱",
        description: "Identify plants, shrubs and trees."
    },

    Birds: {
        icon: "🦅",
        description: "Discover birds and their diversity."
    },

    Invertebrates: {
        icon: "🦋",
        description: "Explore insects, spiders and more."
    },

    Mammals: {
        icon: "🦊",
        description: "Identify mammals from photographs."
    },

    Reptiles: {
        icon: "🦎",
        description: "Discover reptiles and their characteristics."
    }
};


// DIFFICULTY INFORMATION

const DIFFICULTY_LEVELS = {
    Easy: {
        description: "Start your identification challenge."
    },

    Medium: {
        description: "Test your growing knowledge."
    },

    Hard: {
        description: "Challenge yourself with the remaining species."
    }
};


// GAME VARIABLES

let currentQuestions = [];
let currentQuestion = 0;
let score = 0;

let selectedCategory = "";
let selectedDifficulty = "Medium";

let selectedCategorySpecies = [];
let selectedDifficultySets = {};

let answerLocked = false;


// DATABASE

function getDatabase() {

    if (
        typeof speciesDatabase === "undefined" ||
        !Array.isArray(speciesDatabase)
    ) {
        return [];
    }

    return speciesDatabase.filter(item =>
        item &&
        item.category &&
        item.commonName &&
        item.scientificName &&
        item.image
    );
}


// SAFE TEXT DISPLAY

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];

    });
}


// SHUFFLE

function shuffleArray(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i]
        ];

    }

    return shuffled;
}


// DIFFICULTY COUNTS

function getDifficultyCounts(total) {

    if (total <= 30) {

        const base = Math.floor(total / 3);
        const remainder = total % 3;

        return [
            base + (remainder > 0 ? 1 : 0),
            base + (remainder > 1 ? 1 : 0),
            base
        ];

    }

    return [
        10,
        20,
        total - 30
    ];
}


// SET PAGE STYLE

function setPageMode(mode) {

    const app = document.getElementById("app");

    if (mode === "home") {
        app.className = "home-hero";
    } else {
        app.className = "page-shell";
    }

}


// HOME PAGE

function showHome() {

    setPageMode("home");

    const database = getDatabase();

    const categoryCount = Object.keys(CATEGORY_INFO).filter(category =>
        database.some(item => item.category === category)
    ).length;

    document.getElementById("app").innerHTML = `

        <section class="home-content">

            <span class="tag">
                SAUDI ARABIAN WILDLIFE EDITION
            </span>

            <h1>
                Discover Wildlife.
                <span>Master Ecology.</span>
            </h1>

            <p>
                Explore Saudi Arabia's biodiversity through
                an interactive species identification challenge.

                Test your knowledge of flora, birds, mammals,
                reptiles and invertebrates using photographs
                and scientific names.
            </p>

            <button
                class="start-btn"
                onclick="startGame()">

                START CHALLENGE →
            </button>

            <div class="stats">

                <div class="stat-item">
                    <strong>${database.length}</strong>
                    <span>Species in database</span>
                </div>

                <div class="stat-item">
                    <strong>${categoryCount}</strong>
                    <span>Categories</span>
                </div>

                <div class="stat-item">
                    <strong>3</strong>
                    <span>Difficulty levels</span>
                </div>

            </div>

        </section>

        <aside class="home-visual">

            <div class="image-card">

                <div class="wildlife-symbol">
                    🦅
                </div>

                <h2>Explore Biodiversity</h2>

                <p>
                    Discover the wildlife of Saudi Arabia.
                </p>

            </div>

        </aside>

    `;

}


// CATEGORY SELECTION

function startGame() {

    setPageMode("page");

    const database = getDatabase();

    if (!database.length) {

        document.getElementById("app").innerHTML = `

            <div class="error-message">

                <h2>Database not found</h2>

                <p>
                    Please check that species-database.js
                    is in the same folder as index.html.
                </p>

                <p>
                    Make sure it loads before script.js.
                </p>

                <button
                    class="start-btn"
                    onclick="showHome()">

                    BACK HOME

                </button>

            </div>

        `;

        return;
    }


    const categories = Object.keys(CATEGORY_INFO).map(name => {

        const count = database.filter(
            species => species.category === name
        ).length;

        return {
            name,
            count
        };

    }).filter(category => category.count > 0);


    document.getElementById("app").innerHTML = `

        <section class="page-heading">

            <span class="tag">
                YOUR FIELD GUIDE STARTS HERE
            </span>

            <h1>
                Choose Your <span>Challenge</span>
            </h1>

            <p>
                Select a biodiversity category to begin
                identifying species.
            </p>

        </section>

        <div class="category-grid">

            ${categories.map(category => `

                <button
                    class="category-card"
                    onclick="selectCategory('${category.name}')">

                    <div class="category-icon">
                        ${CATEGORY_INFO[category.name].icon}
                    </div>

                    <h2>
                        ${category.name}
                    </h2>

                    <p>
                        ${CATEGORY_INFO[category.name].description}
                    </p>

                    <span class="species-count">
                        ${category.count} species
                    </span>

                </button>

            `).join("")}

        </div>

        <button
            class="secondary-btn"
            onclick="showHome()">

            ← HOME

        </button>

    `;

}


// PREPARE DIFFICULTY SETS

function selectCategory(category) {

    const species = getDatabase().filter(
        item => item.category === category
    );

    if (species.length < 3) {

        alert("This category needs at least three species.");

        return;
    }

    selectedCategory = category;

    selectedCategorySpecies = shuffleArray(species);

    const counts = getDifficultyCounts(
        selectedCategorySpecies.length
    );

    const easyCount = counts[0];
    const mediumCount = counts[1];

    selectedDifficultySets = {

        Easy: selectedCategorySpecies.slice(
            0,
            easyCount
        ),

        Medium: selectedCategorySpecies.slice(
            easyCount,
            easyCount + mediumCount
        ),

        Hard: selectedCategorySpecies.slice(
            easyCount + mediumCount
        )

    };

    showDifficultySelection();

}


// DIFFICULTY SELECTION

function showDifficultySelection() {

    setPageMode("page");

    document.getElementById("app").innerHTML = `

        <section class="page-heading">

            <span class="tag">
                ${selectedCategory.toUpperCase()}
            </span>

            <h1>
                Choose <span>Difficulty</span>
            </h1>

            <p>
                Select your preferred challenge.
                Each species appears in only one difficulty level.
            </p>

        </section>

        <div class="level-grid">

            ${Object.entries(DIFFICULTY_LEVELS).map(([level, info]) => {

                const number = selectedDifficultySets[level].length;

                return `

                    <button
                        class="level-card"
                        onclick="beginQuiz('${level}')">

                        <span class="level-number">
                            ${number}
                        </span>

                        <h2>${level}</h2>

                        <p>${info.description}</p>

                    </button>

                `;

            }).join("")}

        </div>

        <button
            class="secondary-btn"
            onclick="startGame()">

            ← CATEGORIES

        </button>

    `;

}


// START QUIZ

function beginQuiz(level) {

    selectedDifficulty = level;

    const categorySpecies = selectedDifficultySets[level];

    if (!categorySpecies || categorySpecies.length === 0) {

        alert("No questions available for this difficulty.");

        return;
    }


    currentQuestions = shuffleArray(categorySpecies).map(species => {

        const wrongAnswers = shuffleArray(

            selectedCategorySpecies.filter(item =>
                item.scientificName !== species.scientificName
            )

        ).slice(0, 2);


        const answers = shuffleArray([

            {
                commonName: species.commonName,
                scientificName: species.scientificName,
                isCorrect: true
            },

            ...wrongAnswers.map(item => ({

                commonName: item.commonName,
                scientificName: item.scientificName,
                isCorrect: false

            }))

        ]);


        return {

            image: species.image,

            commonName: species.commonName,

            scientificName: species.scientificName,

            answers,

            correctIndex: answers.findIndex(
                answer => answer.isCorrect
            )

        };

    });


    currentQuestion = 0;
    score = 0;
    answerLocked = false;

    showQuestion();

}


// SHOW QUESTION

function showQuestion() {

    setPageMode("page");

    const q = currentQuestions[currentQuestion];

    const progress = (
        (currentQuestion + 1) /
        currentQuestions.length
    ) * 100;


    answerLocked = false;


    document.getElementById("app").innerHTML = `

        <section class="quiz-wrap">

            <span class="tag">
                ${selectedCategory.toUpperCase()}
                ·
                ${selectedDifficulty.toUpperCase()}
            </span>

            <div class="quiz-info">

                <span>
                    Question ${currentQuestion + 1}
                    /
                    ${currentQuestions.length}
                </span>

                <span id="score-display">
                    Score: ${score}
                </span>

            </div>

            <div
                class="progress-container"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow="${Math.round(progress)}">

                <div
                    class="progress-bar"
                    style="width:${progress}%">
                </div>

            </div>

            <article class="question-card">

                <img
                    class="question-image"
                    src="${escapeHTML(q.image)}"
                    alt="Species photograph: ${escapeHTML(q.commonName)}"
                    onerror="this.style.display='none';"
                >

                <h2>
                    Identify the species shown in this photograph.
                </h2>

                <div class="answer-list">

                    ${q.answers.map((answer, index) => `

                        <button
                            class="answer-btn"
                            id="answer-${index}"
                            onclick="checkAnswer(${index})">

                            <strong>
                                ${String.fromCharCode(65 + index)}.
                            </strong>

                            ${escapeHTML(answer.commonName)}

                            <em>
                                ${escapeHTML(answer.scientificName)}
                            </em>

                        </button>

                    `).join("")}

                </div>

                <p
                    id="feedback"
                    aria-live="polite">
                </p>

                <div class="quiz-actions">

                    <button
                        id="next-btn"
                        class="start-btn"
                        onclick="nextQuestion()"
                        style="display:none">

                        ${currentQuestion === currentQuestions.length - 1
                            ? "SEE RESULTS →"
                            : "NEXT QUESTION →"}

                    </button>

                    <button
                        class="secondary-btn"
                        onclick="startGame()">

                        EXIT QUIZ

                    </button>

                </div>

            </article>

        </section>

    `;

}


// CHECK ANSWER

function checkAnswer(selected) {

    if (answerLocked) return;

    answerLocked = true;

    const q = currentQuestions[currentQuestion];

    const feedback = document.getElementById("feedback");

    const buttons = document.querySelectorAll(".answer-btn");


    buttons.forEach(button => {
        button.disabled = true;
    });


    const correctButton = document.getElementById(
        `answer-${q.correctIndex}`
    );

    correctButton.classList.add("correct");


    if (selected === q.correctIndex) {

        score++;

        feedback.innerHTML = `

            ✓ Correct!

            <strong>
                ${escapeHTML(q.commonName)}
            </strong>

            (<em>
                ${escapeHTML(q.scientificName)}
            </em>)

        `;

        feedback.className = "correct-feedback";


    } else {

        document.getElementById(
            `answer-${selected}`
        ).classList.add("wrong");


        feedback.innerHTML = `

            ✗ Not quite.

            Correct answer:

            <strong>
                ${escapeHTML(q.commonName)}
            </strong>

            (<em>
                ${escapeHTML(q.scientificName)}
            </em>)

        `;

        feedback.className = "wrong-feedback";

    }


    document.getElementById("score-display").textContent =
        `Score: ${score}`;


    document.getElementById("next-btn").style.display =
        "inline-flex";

}


// NEXT QUESTION

function nextQuestion() {

    if (!answerLocked) return;

    currentQuestion++;

    if (currentQuestion < currentQuestions.length) {

        showQuestion();

    } else {

        showResults();

    }

}


// RESULTS

function showResults() {

    setPageMode("page");

    const total = currentQuestions.length;

    const percentage = Math.round(
        (score / total) * 100
    );


    let message =
        "Keep practising. Every question is a learning opportunity.";


    if (percentage >= 90) {

        message =
            "Outstanding work! You have excellent identification skills.";

    } else if (percentage >= 70) {

        message =
            "Great work! Your biodiversity knowledge is growing.";

    } else if (percentage >= 50) {

        message =
            "Good effort! Review the species and try again.";

    }


    document.getElementById("app").innerHTML = `

        <section class="result-panel">

            <div class="result-icon">
                🏆
            </div>

            <span class="tag">
                ${selectedCategory.toUpperCase()}
                ·
                ${selectedDifficulty.toUpperCase()}
            </span>

            <h1>
                Challenge <span>Completed!</span>
            </h1>

            <div class="result-score">

                ${percentage}%

                <small>
                    Your final result
                </small>

            </div>

            <h2>
                Your score: ${score} / ${total}
            </h2>

            <p>
                ${message}
            </p>

            <div class="quiz-actions">

                <button
                    class="start-btn"
                    onclick="beginQuiz('${selectedDifficulty}')">

                    PLAY AGAIN ↻

                </button>

                <button
                    class="secondary-btn"
                    onclick="startGame()">

                    ALL CATEGORIES

                </button>

            </div>

        </section>

    `;

}


// ABOUT PAGE

function showAbout() {

    setPageMode("page");

    const database = getDatabase();

    const total = database.length;

    const categories = Object.keys(CATEGORY_INFO).length;


    document.getElementById("app").innerHTML = `

        <section class="page-heading">

            <span class="tag">
                ABOUT THE PROJECT
            </span>

            <h1>
                Discover <span>Biodiversity</span>
            </h1>

            <p>
                Learn to identify wildlife through an
                interactive educational experience.
            </p>

        </section>

        <div class="about-card">

            <h2>About Ecologist Challenge</h2>

            <p>
                Ecologist Challenge is a species-identification
                quiz designed to improve biodiversity knowledge
                through photographs, common names and scientific names.
            </p>

            <p>
                Explore five biological categories and test
                your knowledge through three difficulty levels.
            </p>

            <div class="about-statistics">

                <div>
                    <strong>${total}</strong>
                    <span>Total species</span>
                </div>

                <div>
                    <strong>${categories}</strong>
                    <span>Categories</span>
                </div>

                <div>
                    <strong>3</strong>
                    <span>Difficulty levels</span>
                </div>

            </div>

            <button
                class="start-btn"
                onclick="startGame()">

                EXPLORE CATEGORIES →

            </button>

        </div>

    `;

}


// INITIALISE WEBSITE

document.addEventListener("DOMContentLoaded", function() {

    showHome();

    if ("serviceWorker" in navigator) {

        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {
                console.log("Ecologist Challenge is ready for installation.");
            })
            .catch(error => {
                console.error("Service worker error:", error);
            });

    }

});