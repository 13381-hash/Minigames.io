const pages = document.querySelectorAll('.page');
const navButtons = document.querySelectorAll('.nav-button');
const cards = document.querySelectorAll('.card[data-game]');

const gameState = {
  reaction: {
    timer: null,
    startTime: 0,
    best: null,
    status: 'idle'
  },
  color: {
    score: 0,
    streak: 0,
    target: null
  },
  math: {
    correct: 0,
    remaining: 10
  }
};

const colors = [
  { name: 'RED', value: '#ef4444' },
  { name: 'BLUE', value: '#3b82f6' },
  { name: 'GREEN', value: '#22c55e' },
  { name: 'YELLOW', value: '#eab308' },
  { name: 'PURPLE', value: '#8b5cf6' },
  { name: 'CYAN', value: '#06b6d4' }
];

function showPage(pageId) {
  pages.forEach((page) => page.classList.toggle('active', page.id === pageId));
  navButtons.forEach((button) => button.classList.toggle('active', button.dataset.game === pageId));
  document.activeElement.blur();
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => showPage(button.dataset.game));
});

cards.forEach((card) => {
  card.addEventListener('click', () => showPage(card.dataset.game));
});

// Reaction Time Game
const reactionDisplay = document.getElementById('reaction-display');
const reactionResult = document.getElementById('reaction-result');
const reactionBest = document.getElementById('reaction-best');
const reactionReset = document.getElementById('reaction-reset');

function resetReaction() {
  gameState.reaction.status = 'idle';
  reactionDisplay.textContent = 'Click to start';
  reactionDisplay.className = 'reaction-box';
  reactionResult.textContent = '--';
  if (gameState.reaction.timer) {
    clearTimeout(gameState.reaction.timer);
    gameState.reaction.timer = null;
  }
}

function startReaction() {
  if (gameState.reaction.status !== 'idle') return;

  reactionDisplay.textContent = 'Wait...';
  reactionDisplay.className = 'reaction-box ready';
  gameState.reaction.status = 'waiting';

  gameState.reaction.timer = setTimeout(() => {
    gameState.reaction.startTime = performance.now();
    gameState.reaction.status = 'go';
    reactionDisplay.textContent = 'GO!';
    reactionDisplay.className = 'reaction-box go';
  }, 1000 + Math.random() * 1800);
}

function recordReaction() {
  if (gameState.reaction.status === 'idle') {
    startReaction();
    return;
  }

  if (gameState.reaction.status === 'waiting') {
    clearTimeout(gameState.reaction.timer);
    gameState.reaction.timer = null;
    reactionDisplay.textContent = 'Too soon! Click to try again';
    reactionDisplay.className = 'reaction-box';
    gameState.reaction.status = 'idle';
    return;
  }

  if (gameState.reaction.status === 'go') {
    const elapsed = performance.now() - gameState.reaction.startTime;
    const formatted = `${elapsed.toFixed(0)} ms`;
    reactionResult.textContent = formatted;
    if (gameState.reaction.best === null || elapsed < gameState.reaction.best) {
      gameState.reaction.best = elapsed;
      reactionBest.textContent = `${elapsed.toFixed(0)} ms`;
    }
    reactionDisplay.textContent = 'Click to play again';
    reactionDisplay.className = 'reaction-box';
    gameState.reaction.status = 'idle';
  }
}

reactionDisplay.addEventListener('click', recordReaction);
reactionReset.addEventListener('click', () => {
  gameState.reaction.best = null;
  reactionBest.textContent = '--';
  resetReaction();
});
resetReaction();

// Color Match Game
const colorButtonsContainer = document.getElementById('color-buttons');
const colorPrompt = document.getElementById('color-prompt');
const colorScore = document.getElementById('color-score');
const colorStreak = document.getElementById('color-streak');

function createColorButtons() {
  colorButtonsContainer.innerHTML = '';
  colors.forEach((color) => {
    const button = document.createElement('button');
    button.className = 'color-button';
    button.textContent = color.name;
    button.style.backgroundColor = color.value;
    button.dataset.colorName = color.name;
    button.addEventListener('click', () => checkColor(color.name));
    colorButtonsContainer.appendChild(button);
  });
}

function setColorChallenge() {
  const challenge = colors[Math.floor(Math.random() * colors.length)];
  const wrong = colors.filter((color) => color.name !== challenge.name);
  const decoy = wrong[Math.floor(Math.random() * wrong.length)];
  const showWrongName = Math.random() > 0.5;

  gameState.color.target = challenge.name;
  colorPrompt.textContent = `Select the color for: ${showWrongName ? decoy.name : challenge.name}`;
  colorPrompt.style.color = challenge.value;
  colorPrompt.dataset.answer = challenge.name;
}

function checkColor(answer) {
  const correctLabel = colorPrompt.dataset.answer;
  const correct = answer === correctLabel;
  if (correct) {
    gameState.color.score += 1;
    gameState.color.streak += 1;
    colorPrompt.textContent = 'Correct! Next one...';
  } else {
    gameState.color.score = Math.max(0, gameState.color.score - 1);
    gameState.color.streak = 0;
    colorPrompt.textContent = `Wrong! It was ${correctLabel}. Try again.`;
  }
  updateColorStats();
  setTimeout(setColorChallenge, 650);
}

function updateColorStats() {
  colorScore.textContent = gameState.color.score;
  colorStreak.textContent = gameState.color.streak;
}

createColorButtons();
setColorChallenge();
updateColorStats();

// Quick Math Game
const mathQuestion = document.getElementById('math-question');
const mathAnswer = document.getElementById('math-answer');
const mathSubmit = document.getElementById('math-submit');
const mathCorrect = document.getElementById('math-correct');
const mathLeft = document.getElementById('math-left');

function getMathProblem() {
  const a = Math.floor(Math.random() * 12) + 1;
  const b = Math.floor(Math.random() * 12) + 1;
  const operator = ['+', '-', '*'][Math.floor(Math.random() * 3)];
  const question = `${a} ${operator} ${b}`;
  const answer = eval(question);
  return { question, answer };
}

function nextMath() {
  if (gameState.math.remaining <= 0) {
    mathQuestion.textContent = 'Done! Refresh page to play again.';
    mathAnswer.disabled = true;
    mathSubmit.disabled = true;
    return;
  }

  const problem = getMathProblem();
  gameState.math.currentAnswer = problem.answer;
  mathQuestion.textContent = problem.question;
  mathAnswer.value = '';
  mathAnswer.focus();
}

mathSubmit.addEventListener('click', () => {
  const answer = Number(mathAnswer.value);
  if (Number.isNaN(answer)) return;
  if (answer === gameState.math.currentAnswer) {
    gameState.math.correct += 1;
  }
  gameState.math.remaining -= 1;
  updateMathStats();
  nextMath();
});

function updateMathStats() {
  mathCorrect.textContent = gameState.math.correct;
  mathLeft.textContent = gameState.math.remaining;
}

updateMathStats();
nextMath();

// Page state on load
showPage('home');
