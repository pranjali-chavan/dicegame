/* script.js
   Dice Game for 3 or 4 players.
   - Roll: random 1..6; if 1 -> round lost and next player.
   - Hold: add round to player's total, check win.
*/

"use strict";

// --- AUDIO FILES ---
const rollSound = new Audio("assets/dice-142528.mp3");
const holdSound = new Audio("assets/hold.mp3");
const winSound  = new Audio("assets/winner-game-sound-404167.mp3");

const numPlayersSelect = document.getElementById("numPlayers");
const newGameBtn = document.getElementById("newGameBtn");
const playersBoard = document.getElementById("playersBoard");
const diceEl = document.getElementById("dice");
const rollBtn = document.getElementById("rollBtn");
const holdBtn = document.getElementById("holdBtn");
const currentLabel = document.getElementById("currentLabel");
const roundScoreEl = document.getElementById("roundScore");
const targetScoreInput = document.getElementById("targetScore");

let state = {
  players: [],
  roundScore: 0,
  current: 0,
  playing: false,
  target: 50
};

function createPlayers(n) {
  state.players = Array.from({length:n}, (_,i)=>({
    id: i,
    name: `Player ${i+1}`,
    score: 0
  }));
}

function renderPlayers() {
  playersBoard.innerHTML = "";
  state.players.forEach((p, idx)=>{
    const card = document.createElement("article");
    card.className = "player" + (idx === state.current && state.playing ? " active":"");
    card.id = `player-${p.id}`;
    card.innerHTML = `
      <div class="title">
        <div class="name">${p.name}</div>
        <div class="sub">#${p.id+1}</div>
      </div>
      <div class="score" aria-live="polite" id="score-${p.id}">${p.score}</div>
      <div class="sub">Total Points</div>
    `;
    playersBoard.appendChild(card);
  });
}

function setCurrentUI() {
  currentLabel.textContent = state.players[state.current].name;
  roundScoreEl.textContent = state.roundScore;
  state.players.forEach(p=>{
    const el = document.getElementById(`score-${p.id}`);
    if (el) el.textContent = p.score;
  });
  const activeCard = document.querySelectorAll(".player");
  activeCard.forEach((c, idx)=>{
    c.classList.toggle("active", idx === state.current && state.playing);
  });
}

function initGame() {
  const n = parseInt(numPlayersSelect.value, 10) || 3;
  createPlayers(n);
  state.roundScore = 0;
  state.current = 0;
  state.playing = true;
  state.target = Math.max(10, parseInt(targetScoreInput.value,10) || 50);
  diceEl.textContent = "⚀";
  renderPlayers();
  setCurrentUI();
  rollBtn.disabled = false;
  holdBtn.disabled = false;
}

function nextPlayer() {
  state.roundScore = 0;
  state.current = (state.current + 1) % state.players.length;
  setCurrentUI();
}

function rollDice() {
  if (!state.playing) return;

  // ► SOUND: Roll
  rollSound.currentTime = 0;
  rollSound.play();

  diceEl.classList.remove("roll");
  void diceEl.offsetWidth; 
  diceEl.classList.add("roll");

  const roll = Math.floor(Math.random() * 6) + 1;
  const char = String.fromCodePoint(0x2680 + (roll - 1));

  setTimeout(()=>{
    diceEl.textContent = char;
  }, 80);

  if (roll === 1) {
    state.roundScore = 0;
    setTimeout(()=> {
      flashMessage(`${state.players[state.current].name} rolled a 1 — round lost!`);
      nextPlayer();
    }, 320);
  } else {
    state.roundScore += roll;
    setCurrentUI();
  }
}

function hold() {
  if (!state.playing) return;

  // ► SOUND: Hold
  holdSound.currentTime = 0;
  holdSound.play();

  const player = state.players[state.current];
  player.score += state.roundScore;
  state.roundScore = 0;
  setCurrentUI();

  if (player.score >= state.target) {
    state.playing = false;
    rollBtn.disabled = true;
    holdBtn.disabled = true;
    announceWinner(player);
  } else {
    nextPlayer();
  }
}

function announceWinner(player) {
  // ► SOUND: Win
  winSound.currentTime = 0;
  winSound.play();

  const msg = `${player.name} wins with ${player.score} points! 🎉`;
  flashMessage(msg, true);

  const card = document.getElementById(`player-${player.id}`);
  if (card) {
    card.style.borderColor = "rgba(52,211,153,0.28)";
    card.style.boxShadow = "0 14px 40px rgba(52,211,153,0.12)";
  }
}

function flashMessage(msg, persistent=false) {
  const old = roundScoreEl.parentElement;
  const tmp = document.createElement("div");
  tmp.className = "flash";
  tmp.style.color = "var(--muted)";
  tmp.textContent = msg;
  old.appendChild(tmp);
  if (!persistent) {
    setTimeout(()=> tmp.remove(), 2200);
  }
}

function bindEvents() {
  rollBtn.addEventListener("click", rollDice);
  holdBtn.addEventListener("click", hold);
  newGameBtn.addEventListener("click", initGame);

  document.addEventListener("keydown", (e)=>{
    if (e.key === " " || e.key === "Spacebar") {
      if (document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        rollDice();
      }
    } else if (e.key === "Enter") {
      if (document.activeElement.tagName !== "INPUT") {
        hold();
      }
    }
  });

  numPlayersSelect.addEventListener("change", initGame);
}

function init() {
  bindEvents();
  initGame();
}

document.addEventListener("DOMContentLoaded", init);

