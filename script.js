// SpinTimer - Dark Neon Interval Timer
// Configurable values (matches your workout)
const WORK_SECONDS = 40;
const REST_SECONDS = 20;
const ROUNDS = 3;
const EXERCISES = [
  "Goblet Squat",
  "Push-Ups",
  "Bent-Over Row",
  "Hip Hinge / Deadlift",
  "Plank / Dead Bug"
];

// DOM elements
const statusLabel = document.getElementById("statusLabel");
const exerciseName = document.getElementById("exerciseName");
const timeDisplay = document.getElementById("timeDisplay");
const roundInfo = document.getElementById("roundInfo");
const exerciseInfo = document.getElementById("exerciseInfo");
const phaseInfo = document.getElementById("phaseInfo");
const progressBar = document.getElementById("progressBar");
const timerPanel = document.querySelector(".timer-panel");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

let timerId = null;
let isRunning = false;

let currentRound = 1;
let currentExerciseIndex = 0;
let phase = "work"; // 'work' | 'rest'
let remainingSeconds = WORK_SECONDS;

// Compute total intervals for progress
const totalIntervals = ROUNDS * EXERCISES.length * 2 - (ROUNDS * EXERCISES.length); 
// Explanation: there is work and rest for each exercise except you may choose to skip rest after last exercise.
// For simplicity here, we include rest after each work interval except the very last one.
const totalPhases = ROUNDS * EXERCISES.length * 2 - 1;

// Track global phase count (for progress bar)
let phaseCount = 0;

function formatTime(sec) {
  return sec.toString().padStart(2, "0");
}

function updateUI() {
  timeDisplay.textContent = formatTime(remainingSeconds);
  roundInfo.textContent = currentRound + " / " + ROUNDS;
  exerciseInfo.textContent = (currentExerciseIndex + 1) + " / " + EXERCISES.length;
  phaseInfo.textContent = phase === "work" ? "Work" : "Rest";
  exerciseName.textContent = phase === "work"
    ? EXERCISES[currentExerciseIndex]
    : "Rest";

  // Update status label & styling
  if (!isRunning && phaseCount === 0) {
    statusLabel.textContent = "Ready";
  } else if (!isRunning && phaseCount > 0) {
    statusLabel.textContent = "Paused";
  } else {
    statusLabel.textContent = phase === "work" ? "Work Interval" : "Rest Interval";
  }

  // Timer panel state classes
  timerPanel.classList.remove("work-phase", "rest-phase", "finished");
  if (phase === "work" && phaseCount < totalPhases) {
    timerPanel.classList.add("work-phase");
  } else if (phase === "rest" && phaseCount < totalPhases) {
    timerPanel.classList.add("rest-phase");
  }

  // Color cues for last 10 seconds
  timeDisplay.classList.remove("warning", "final");
  if (remainingSeconds <= 10 && remainingSeconds > 5) {
    timeDisplay.classList.add("warning");
  } else if (remainingSeconds <= 5) {
    timeDisplay.classList.add("final");
  }

  // Progress bar
  const progressPercent = Math.min((phaseCount / totalPhases) * 100, 100);
  progressBar.style.width = progressPercent + "%";
}

function tick() {
  if (!isRunning) return;

  remainingSeconds--;

  if (remainingSeconds <= 0) {
    // Move to next phase or finish
    advancePhase();
  }

  updateUI();
}

function advancePhase() {
  // Increase global phase count when a phase completes
  phaseCount++;

  // Check if all phases are done
  if (phaseCount > totalPhases) {
    finishTimer();
    return;
  }

  // Switch between work/rest or move to next exercise/round
  if (phase === "work") {
    // After work, normally go to rest unless it's the final work of the final round
    const isLastExerciseOfRound = currentExerciseIndex === EXERCISES.length - 1;
    const isLastRound = currentRound === ROUNDS;

    if (isLastExerciseOfRound && isLastRound) {
      finishTimer();
      return;
    }

    // Otherwise, go to rest
    phase = "rest";
    remainingSeconds = REST_SECONDS;
  } else if (phase === "rest") {
    // After rest, go to the next exercise or next round
    currentExerciseIndex++;
    if (currentExerciseIndex >= EXERCISES.length) {
      currentExerciseIndex = 0;
      currentRound++;
    }
    phase = "work";
    remainingSeconds = WORK_SECONDS;
  }
}

function finishTimer() {
  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  timerPanel.classList.remove("work-phase", "rest-phase");
  timerPanel.classList.add("finished");
  statusLabel.textContent = "Done";
  exerciseName.textContent = "Workout Complete";
  phaseInfo.textContent = "Finished";
  timeDisplay.textContent = "00";
  progressBar.style.width = "100%";
}

function startTimer() {
  if (!timerId) {
    isRunning = true;
    if (phaseCount === 0) {
      // Initialize from fresh state
      currentRound = 1;
      currentExerciseIndex = 0;
      phase = "work";
      remainingSeconds = WORK_SECONDS;
    }
    updateUI();
    timerId = setInterval(tick, 1000);
  } else {
    isRunning = true;
  }
  updateUI();
}

function pauseTimer() {
  isRunning = false;
  updateUI();
}

function resetTimer() {
  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  currentRound = 1;
  currentExerciseIndex = 0;
  phase = "work";
  remainingSeconds = WORK_SECONDS;
  phaseCount = 0;
  timerPanel.classList.remove("work-phase", "rest-phase", "finished");
  statusLabel.textContent = "Ready";
  exerciseName.textContent = "Press Start";
  phaseInfo.textContent = "—";
  progressBar.style.width = "0%";
  timeDisplay.classList.remove("warning", "final");
  updateUI();
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

// Initialize UI on load
resetTimer();
