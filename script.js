// ECOLOGIST CHALLENGE - CLEAN QUIZ SYSTEM

const CATEGORY_INFO = {
  Flora: { icon: "🌱", description: "Identify plants, shrubs and trees." },
  Birds: { icon: "🦅", description: "Discover birds and their diversity." },
  Invertebrates: { icon: "🦋", description: "Explore insects, spiders and other invertebrates." },
  Mammals: { icon: "🦊", description: "Identify mammals from their photographs." },
  Reptiles: { icon: "🦎", description: "Discover reptiles and their characteristics." }
};

const DIFFICULTY_LEVELS = {
  Easy: { questions: 5, description: "5 questions · A quick warm-up" },
  Medium: { questions: 10, description: "10 questions · Build your knowledge" },
  Hard: { questions: 15, description: "15 questions · Test your expertise" }
};

let currentQuestions = [];
let currentQuestion = 0;
let score = 0;
let selectedCategory = "";
let selectedDifficulty = "Medium";
let answerLocked = false;

function getDatabase() {
  if (typeof speciesDatabase === "undefined" || !Array.isArray(speciesDatabase)) {
    return [];
  }
  return speciesDatabase.filter(item =>
    item && item.category && item.commonName && item.scientificName && item.image
  );
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function showHome() {
  document.getElementById("app").innerHTML = `
    <section class="hero-content">
      <span class="tag">DISCOVER · LEARN · IDENTIFY</span>
      <h1>Test Your <span>Ecology</span><br>Knowledge!</h1>
      <p>Explore biodiversity and identify plants, birds and animals through interactive scientific challenges. Learn the common and scientific names of each species.</p>
      <button class="start-btn" onclick="startGame()">START CHALLENGE →</button>
      <div class="stats">
        <div><h2>${getDatabase().length}</h2><p>Species in database</p></div>
        <div><h2>5</h2><p>Categories</p></div>
        <div><h2>3</h2><p>Answers per question</p></div>
      </div>
    </section>
    <aside class="hero-image"><div class="image-card"><span>🌿</span><h3>Explore Biodiversity</h3><p>Become a better species identifier.</p></div></aside>
  `;
}

function startGame() {
  const database = getDatabase();
  if (!database.length) {
    document.getElementById("app").innerHTML = `
      <section class="category-page"><h1>Database not found</h1>
      <p class="intro">Please check that species-database.js is in the same folder as index.html and that it loads before script.js.</p>
      <button class="start-btn" onclick="showHome()">BACK HOME</button></section>`;
    return;
  }

  const categories = Object.keys(CATEGORY_INFO).map(name => ({
    name,
    count: database.filter(species => species.category === name).length
  })).filter(category => category.count > 0);

  document.getElementById("app").innerHTML = `
    <section class="category-page" id="categories">
      <span class="tag">YOUR FIELD GUIDE STARTS HERE</span>
      <h1>Choose Your <span>Challenge</span></h1>
      <p class="intro">Select one of the five biodiversity categories.</p>
      <div class="category-grid">
        ${categories.map(category => `
          <button class="category-card" onclick="selectCategory('${category.name}')">
            <div class="category-icon">${CATEGORY_INFO[category.name].icon}</div>
            <h2>${category.name}</h2>
            <p>${CATEGORY_INFO[category.name].description}</p>
            <p><strong>${category.count} species</strong></p>
          </button>
        `).join("")}
      </div>
      <button class="secondary-btn" onclick="showHome()">← HOME</button>
    </section>
  `;
}

function selectCategory(category) {
  const count = getDatabase().filter(species => species.category === category).length;
  if (count < 3) {
    alert("This category needs at least three species to create a quiz.");
    return;
  }
  selectedCategory = category;
  showDifficultySelection();
}

function showDifficultySelection() {
  const available = getDatabase().filter(species => species.category === selectedCategory).length;
  document.getElementById("app").innerHTML = `
    <section class="category-page">
      <span class="tag">${selectedCategory.toUpperCase()}</span>
      <h1>Choose <span>Difficulty</span></h1>
      <p class="intro">There are ${available} species in this category. Choose how many questions you want.</p>
      <div class="level-grid">
        ${Object.entries(DIFFICULTY_LEVELS).map(([level, info]) => {
          const n = Math.min(info.questions, available);
          return `<button class="level-card" onclick="beginQuiz('${level}')">
            <span class="level-number">${n}</span><h2>${level}</h2><p>${info.description}</p>
          </button>`;
        }).join("")}
      </div>
      <button class="secondary-btn" onclick="startGame()">← CATEGORIES</button>
    </section>
  `;
}

function beginQuiz(level) {
  selectedDifficulty = level;
  const categorySpecies = getDatabase().filter(species => species.category === selectedCategory);
  const numberOfQuestions = Math.min(DIFFICULTY_LEVELS[level].questions, categorySpecies.length);

  currentQuestions = shuffleArray(categorySpecies).slice(0, numberOfQuestions).map(species => {
    const wrongAnswers = shuffleArray(categorySpecies.filter(item =>
      item.scientificName !== species.scientificName
    )).slice(0, 2);

    const answers = shuffleArray([
      { commonName: species.commonName, arabicName: species.arabicName || "", scientificName: species.scientificName, isCorrect: true },
      ...wrongAnswers.map(item => ({
        commonName: item.commonName,
        arabicName: item.arabicName || "",
        scientificName: item.scientificName,
        isCorrect: false
      }))
    ]);

    return {
      image: species.image,
      commonName: species.commonName,
      arabicName: species.arabicName || "",
      scientificName: species.scientificName,
      answers,
      correctIndex: answers.findIndex(answer => answer.isCorrect)
    };
  });

  currentQuestion = 0;
  score = 0;
  answerLocked = false;
  showQuestion();
}

function showQuestion() {
  const q = currentQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / currentQuestions.length) * 100;
  answerLocked = false;

  document.getElementById("app").innerHTML = `
    <section class="quiz-wrap">
      <span class="tag">${selectedCategory.toUpperCase()} · ${selectedDifficulty.toUpperCase()}</span>
      <div class="quiz-info">
        <span>Question ${currentQuestion + 1} / ${currentQuestions.length}</span>
        <span id="score-display">Score: ${score}</span>
      </div>
      <div class="progress-container" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}">
        <div class="progress-bar" style="width:${progress}%"></div>
      </div>
      <article class="question-card">
        <img class="question-image" src="${q.image}" alt="Species photograph: ${q.commonName}"
          onerror="this.onerror=null; this.alt='Image could not be loaded'; this.style.display='none';">
        <h2>Identify the species shown in this photograph.</h2>
        <div class="answer-list">
          ${q.answers.map((answer, index) => `
            <button class="answer-btn" id="answer-${index}" onclick="checkAnswer(${index})">
              <strong>${String.fromCharCode(65 + index)}.</strong> ${answer.commonName}
              ${answer.arabicName ? `<span class="arabic-name" lang="ar" dir="rtl">${answer.arabicName}</span>` : ""}
              <em>(${answer.scientificName})</em>
            </button>
          `).join("")}
        </div>
        <p id="feedback" aria-live="polite"></p>
        <div class="quiz-actions">
          <button id="next-btn" class="start-btn" onclick="nextQuestion()" style="display:none">
            ${currentQuestion === currentQuestions.length - 1 ? "SEE RESULTS →" : "NEXT QUESTION →"}
          </button>
          <button class="secondary-btn" onclick="startGame()">EXIT QUIZ</button>
        </div>
      </article>
    </section>
  `;
}

function checkAnswer(selected) {
  if (answerLocked) return;
  answerLocked = true;

  const q = currentQuestions[currentQuestion];
  const feedback = document.getElementById("feedback");
  const buttons = document.querySelectorAll(".answer-btn");
  buttons.forEach(button => { button.disabled = true; });

  const correctButton = document.getElementById(`answer-${q.correctIndex}`);
  correctButton.classList.add("correct");

  if (selected === q.correctIndex) {
    score++;
    feedback.innerHTML = `✓ Correct! <strong>${q.commonName}</strong> ${q.arabicName ? `<span class="arabic-name" lang="ar" dir="rtl">${q.arabicName}</span>` : ""} (<em>${q.scientificName}</em>)`;
    feedback.style.color = "#247c4b";
  } else {
    document.getElementById(`answer-${selected}`).classList.add("incorrect");
    feedback.innerHTML = `✗ Not quite. Correct answer: <strong>${q.commonName}</strong> ${q.arabicName ? `<span class="arabic-name" lang="ar" dir="rtl">${q.arabicName}</span>` : ""} (<em>${q.scientificName}</em>)`;
    feedback.style.color = "#b5473c";
  }

  document.getElementById("score-display").textContent = `Score: ${score}`;
  document.getElementById("next-btn").style.display = "inline-flex";
}

function nextQuestion() {
  if (!answerLocked) return;
  currentQuestion++;
  if (currentQuestion < currentQuestions.length) {
    showQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  const total = currentQuestions.length;
  const percentage = Math.round((score / total) * 100);
  let message = "Keep practising — every question is a learning opportunity.";
  if (percentage >= 90) message = "Outstanding work! You have excellent identification skills.";
  else if (percentage >= 70) message = "Great work! Your biodiversity knowledge is growing.";
  else if (percentage >= 50) message = "Good effort! Review the species and try again.";

  document.getElementById("app").innerHTML = `
    <section class="category-page">
      <div class="result-panel">
        <div class="category-icon">🏆</div>
        <span class="tag">${selectedCategory.toUpperCase()} · ${selectedDifficulty.toUpperCase()}</span>
        <h1>Challenge <span>Completed!</span></h1>
        <div class="result-score">${percentage}%</div>
        <h2>Your score: ${score} / ${total}</h2>
        <p class="intro">${message}</p>
        <div class="quiz-actions">
          <button class="start-btn" onclick="beginQuiz('${selectedDifficulty}')">PLAY AGAIN ↻</button>
          <button class="secondary-btn" onclick="startGame()">ALL CATEGORIES</button>
        </div>
      </div>
    </section>
  `;
}

function showAbout() {
  document.getElementById("app").innerHTML = `
    <section class="category-page">
      <span class="tag">ABOUT THE PROJECT</span>
      <h1>Learn <span>Biodiversity</span></h1>
      <p class="intro">Ecologist Challenge is a species-identification quiz using photographs and scientific names. Choose a category and difficulty, answer the questions, and track your score.</p>
      <button class="start-btn" onclick="startGame()">EXPLORE CATEGORIES →</button>
    </section>
  `;
}

// Start on the home screen after both JavaScript files have loaded.
document.addEventListener("DOMContentLoaded", showHome);
