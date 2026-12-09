/**
 * Quiz Battle — script.js
 * Two-player local quiz game.
 */

const ALL_QUESTIONS = [
  { category: "Science", question: "What is the chemical symbol for gold?", options: ["Go", "Gd", "Au", "Ag"], answer: 2 },
  { category: "Geography", question: "Which country has the largest land area in the world?", options: ["Canada", "China", "United States", "Russia"], answer: 3 },
  { category: "History", question: "In which year did World War II end?", options: ["1943", "1944", "1945", "1946"], answer: 2 },
  { category: "Science", question: "How many bones are in the adult human body?", options: ["196", "206", "216", "226"], answer: 1 },
  { category: "Pop Culture", question: "Who painted the Mona Lisa?", options: ["Michelangelo", "Raphael", "Leonardo da Vinci", "Caravaggio"], answer: 2 },
  { category: "Mathematics", question: "What is the value of pi rounded to two decimal places?", options: ["3.12", "3.14", "3.16", "3.18"], answer: 1 },
  { category: "Geography", question: "What is the capital city of Australia?", options: ["Sydney", "Melbourne", "Brisbane", "Canberra"], answer: 3 },
  { category: "Literature", question: "Who wrote the novel '1984'?", options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "H.G. Wells"], answer: 1 },
  { category: "Science", question: "What planet is known as the Red Planet?", options: ["Venus", "Saturn", "Mars", "Jupiter"], answer: 2 },
  { category: "History", question: "Which ancient wonder was located in Alexandria?", options: ["The Colossus of Rhodes", "The Lighthouse of Alexandria", "The Hanging Gardens", "The Statue of Zeus"], answer: 1 },
  { category: "Pop Culture", question: "In which sport would you perform a 'slam dunk'?", options: ["Volleyball", "Football", "Basketball", "Tennis"], answer: 2 },
  { category: "Mathematics", question: "What is the square root of 144?", options: ["10", "11", "12", "13"], answer: 2 },
  { category: "Literature", question: "What is the name of Sherlock Holmes's address?", options: ["10 Downing Street", "221B Baker Street", "4 Privet Drive", "1 Scotland Yard"], answer: 1 },
  { category: "Science", question: "What gas do plants absorb from the atmosphere during photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], answer: 2 },
  { category: "Geography", question: "Which ocean is the largest in the world?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3 }
];

const p1ScoreEl      = document.getElementById("p1Score");
const p2ScoreEl      = document.getElementById("p2Score");
const p1Card         = document.getElementById("p1Card");
const p2Card         = document.getElementById("p2Card");
const turnIndicator  = document.getElementById("turnIndicator");
const progressBar    = document.getElementById("progressBar");
const questionCounter= document.getElementById("questionCounter");
const categoryBadge  = document.getElementById("categoryBadge");
const questionText   = document.getElementById("questionText");
const answerButtons  = [document.getElementById("btn0"), document.getElementById("btn1"), document.getElementById("btn2"), document.getElementById("btn3")];
const feedbackBanner = document.getElementById("feedbackBanner");
const feedbackIcon   = document.getElementById("feedbackIcon");
const feedbackText   = document.getElementById("feedbackText");
const nextBtn        = document.getElementById("nextBtn");
const gameArea       = document.getElementById("gameArea");
const endScreen      = document.getElementById("endScreen");
const winnerText     = document.getElementById("winnerText");
const finalP1Score   = document.getElementById("finalP1Score");
const finalP2Score   = document.getElementById("finalP2Score");
const playAgainBtn   = document.getElementById("playAgainBtn");

let questions = [], currentQ = 0, scores = [0, 0], currentPlayer = 0, answered = false;
const QUESTIONS_PER_GAME = 10;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function initGame() {
  questions = shuffle([...ALL_QUESTIONS]).slice(0, QUESTIONS_PER_GAME);
  currentQ = 0; scores = [0, 0]; currentPlayer = 0; answered = false;
  updateScoreDisplay(false);
  updateTurnDisplay();
  endScreen.hidden = true;
  gameArea.hidden = false;
  loadQuestion();
}

function loadQuestion() {
  answered = false;
  const q = questions[currentQ];
  const card = document.getElementById("questionCard");
  card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  categoryBadge.textContent = q.category;
  questionText.textContent = q.question;
  const indices = shuffle([0, 1, 2, 3]);
  answerButtons.forEach((btn, displayPos) => {
    const originalIndex = indices[displayPos];
    btn.textContent = q.options[originalIndex];
    btn.dataset.originalIndex = originalIndex;
    btn.disabled = false;
    btn.className = "answer-btn";
    btn.setAttribute("aria-pressed", "false");
  });
  feedbackBanner.hidden = true;
  nextBtn.hidden = true;
  feedbackBanner.className = "feedback-banner";
  const pct = (currentQ / QUESTIONS_PER_GAME) * 100;
  progressBar.style.width = pct + "%";
  progressBar.setAttribute("aria-valuenow", pct);
  questionCounter.textContent = `Question ${currentQ + 1} / ${QUESTIONS_PER_GAME}`;
}

function handleAnswer(clickedBtn) {
  if (answered) return;
  answered = true;
  answerButtons.forEach(btn => { btn.disabled = true; });
  const q = questions[currentQ];
  const chosenIndex = parseInt(clickedBtn.dataset.originalIndex, 10);
  const isCorrect = chosenIndex === q.answer;
  clickedBtn.setAttribute("aria-pressed", "true");
  answerButtons.forEach(btn => {
    if (parseInt(btn.dataset.originalIndex, 10) === q.answer) {
      btn.classList.add(isCorrect ? "correct" : "reveal-correct");
    }
  });
  if (isCorrect) {
    clickedBtn.classList.add("correct");
    awardPoint(currentPlayer);
    showFeedback(true, currentPlayer);
  } else {
    clickedBtn.classList.add("incorrect");
    awardPoint(1 - currentPlayer);
    showFeedback(false, currentPlayer);
  }
  nextBtn.hidden = false;
  nextBtn.focus();
}

function awardPoint(playerIndex) {
  scores[playerIndex]++;
  updateScoreDisplay(true, playerIndex);
}

function updateScoreDisplay(animate, changedPlayer) {
  p1ScoreEl.textContent = scores[0];
  p2ScoreEl.textContent = scores[1];
  if (animate) {
    const el = changedPlayer === 0 ? p1ScoreEl : p2ScoreEl;
    el.classList.remove("score-pulse"); void el.offsetWidth; el.classList.add("score-pulse");
  }
}

function showFeedback(isCorrect, playerIndex) {
  const name = `Player ${playerIndex + 1}`;
  const other = `Player ${(1 - playerIndex) + 1}`;
  feedbackBanner.hidden = false;
  if (isCorrect) {
    feedbackBanner.className = "feedback-banner correct-fb";
    feedbackIcon.textContent = "\u2705";
    feedbackText.textContent = `${name} got it right! +1 point.`;
  } else {
    feedbackBanner.className = "feedback-banner incorrect-fb";
    feedbackIcon.textContent = "\u274C";
    feedbackText.textContent = `Wrong! ${other} gets the point.`;
  }
}

function updateTurnDisplay() {
  const name = `Player ${currentPlayer + 1}`;
  turnIndicator.textContent = `${name}'s Turn`;
  if (currentPlayer === 0) {
    turnIndicator.className = "turn-indicator p1-turn";
    p1Card.classList.add("active"); p2Card.classList.remove("active");
  } else {
    turnIndicator.className = "turn-indicator p2-turn";
    p2Card.classList.add("active"); p1Card.classList.remove("active");
  }
}

function advanceToNext() {
  currentQ++;
  if (currentQ >= QUESTIONS_PER_GAME) { showEndScreen(); return; }
  currentPlayer = 1 - currentPlayer;
  updateTurnDisplay();
  loadQuestion();
}

function showEndScreen() {
  gameArea.hidden = true; endScreen.hidden = false;
  finalP1Score.textContent = scores[0]; finalP2Score.textContent = scores[1];
  progressBar.style.width = "100%"; progressBar.setAttribute("aria-valuenow", 100);
  questionCounter.textContent = `All ${QUESTIONS_PER_GAME} questions answered!`;
  if (scores[0] > scores[1]) winnerText.textContent = "Player 1 Wins! \uD83C\uDF89";
  else if (scores[1] > scores[0]) winnerText.textContent = "Player 2 Wins! \uD83C\uDF89";
  else winnerText.textContent = "It's a Tie! \uD83E\uDD1D";
  p1Card.classList.remove("active"); p2Card.classList.remove("active");
  turnIndicator.className = "turn-indicator";
  turnIndicator.textContent = "Game Over";
  playAgainBtn.focus();
}

document.addEventListener("keydown", function(e) {
  if (answered || gameArea.hidden) return;
  const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3 };
  if (keyMap[e.key] !== undefined) { const btn = answerButtons[keyMap[e.key]]; if (!btn.disabled) handleAnswer(btn); }
  if ((e.key === "Enter" || e.key === " ") && !nextBtn.hidden && document.activeElement === nextBtn) advanceToNext();
});

answerButtons.forEach(btn => { btn.addEventListener("click", function() { handleAnswer(this); }); });
nextBtn.addEventListener("click", advanceToNext);
playAgainBtn.addEventListener("click", initGame);

initGame();