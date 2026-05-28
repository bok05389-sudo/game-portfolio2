const dictionary = [
    "galaxy", "nebula", "hyperdrive", "asteroid", "orbit",
    "protocol", "override", "encryption", "firewall", "cyber",
    "mainframe", "network", "system", "satellite", "gravity",
    "quantum", "laser", "plasma", "reactor", "shield",
    "terminal", "access", "breach", "download", "upload",
    "matrix", "velocity", "starlight", "supernova", "eclipse",
    "teleport", "hologram", "cyborg", "android", "module",
    "parameter", "syntax", "malware", "virus", "defense"
];

const startBtn = document.getElementById('start-btn');
const wordDisplay = document.getElementById('word-display');
const wordCountEl = document.getElementById('word-count');
const timeLeftEl = document.getElementById('time-left');
const hpBar = document.getElementById('hp-bar');
const hpText = document.getElementById('hp-text');
const monster = document.getElementById('monster');
const modal = document.getElementById('game-over-modal');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const finalWordsEl = document.getElementById('final-words');
const restartBtn = document.getElementById('restart-btn');
const hiddenInput = document.getElementById('hidden-input');

let currentWord = "";
let typedPortion = "";
let untypedPortion = "";
let wordsTyped = 0;
let maxHp = 30; // Number of words needed to defeat the monster
let currentHp = maxHp;
let timeLimit = 60;
let timeLeft = timeLimit;
let timer;
let isPlaying = false;

function initGame() {
    isPlaying = true;
    wordsTyped = 0;
    currentHp = maxHp;
    timeLeft = timeLimit;
    
    wordCountEl.innerText = wordsTyped;
    timeLeftEl.innerText = timeLeft;
    
    updateHpBar();
    generateWord();
    
    startBtn.style.display = 'none';
    modal.classList.add('hidden');
    
    hiddenInput.focus(); // for mobile
    
    timer = setInterval(() => {
        timeLeft--;
        timeLeftEl.innerText = timeLeft;
        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);
}

function generateWord() {
    const idx = Math.floor(Math.random() * dictionary.length);
    currentWord = dictionary[idx].toUpperCase();
    typedPortion = "";
    untypedPortion = currentWord;
    renderWord();
}

function renderWord() {
    wordDisplay.innerHTML = `<span class="typed">${typedPortion}</span><span class="untyped">${untypedPortion}</span>`;
}

function handleInput(char) {
    if (!isPlaying) return;
    
    const expectedChar = untypedPortion[0];
    
    if (char === expectedChar) {
        // Correct typing
        typedPortion += expectedChar;
        untypedPortion = untypedPortion.substring(1);
        renderWord();
        
        if (untypedPortion.length === 0) {
            // Word completed
            wordCompleted();
        }
    } else {
        // Wrong typing
        const untypedSpan = wordDisplay.querySelector('.untyped');
        if (untypedSpan) {
            untypedSpan.classList.remove('error-flash');
            void untypedSpan.offsetWidth; // trigger reflow
            untypedSpan.classList.add('error-flash');
        }
    }
}

function wordCompleted() {
    wordsTyped++;
    wordCountEl.innerText = wordsTyped;
    
    // Deal Damage
    currentHp--;
    updateHpBar();
    triggerDamageAnim();
    
    if (currentHp <= 0) {
        endGame(true);
    } else {
        generateWord();
    }
}

function updateHpBar() {
    const percentage = (currentHp / maxHp) * 100;
    hpBar.style.width = `${percentage}%`;
    hpText.innerText = `${Math.ceil(percentage)}%`;
    
    hpBar.classList.remove('low', 'critical');
    if (percentage <= 20) hpBar.classList.add('critical');
    else if (percentage <= 50) hpBar.classList.add('low');
}

function triggerDamageAnim() {
    monster.classList.remove('damage');
    void monster.offsetWidth;
    monster.classList.add('damage');
    
    // Shoot laser effect could go here (DOM flash)
    const flash = document.createElement('div');
    flash.style.position = 'absolute';
    flash.style.top = '0'; flash.style.left = '0';
    flash.style.width = '100%'; flash.style.height = '100%';
    flash.style.background = 'rgba(0, 255, 0, 0.2)';
    flash.style.zIndex = '50';
    flash.style.pointerEvents = 'none';
    document.querySelector('.battle-arena').appendChild(flash);
    setTimeout(() => flash.remove(), 100);
}

function endGame(win) {
    isPlaying = false;
    clearInterval(timer);
    
    finalWordsEl.innerText = wordsTyped;
    
    if (win) {
        modalTitle.innerText = "HACK SUCCESSFUL";
        modalTitle.style.color = "#00ff00";
        modalTitle.style.textShadow = "0 0 15px #00ff00";
        modalDesc.innerText = "The beast's core was shattered.";
    } else {
        modalTitle.innerText = "CONNECTION LOST";
        modalTitle.style.color = "#ff0000";
        modalTitle.style.textShadow = "0 0 15px #ff0000";
        modalDesc.innerText = "You ran out of time.";
    }
    
    modal.classList.remove('hidden');
}

// Event Listeners
document.addEventListener('keydown', (e) => {
    // Ignore special keys
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length > 1) return;
    
    // If not playing, start on enter
    if (!isPlaying && e.key === 'Enter' && modal.classList.contains('hidden')) {
        initGame();
        return;
    }
    
    if (isPlaying) {
        handleInput(e.key.toUpperCase());
    }
});

// Mobile virtual keyboard support
hiddenInput.addEventListener('input', (e) => {
    if (!isPlaying) return;
    const val = hiddenInput.value;
    if (val.length > 0) {
        const char = val[val.length - 1].toUpperCase();
        handleInput(char);
        hiddenInput.value = ""; // clear
    }
});

document.querySelector('.battle-arena').addEventListener('click', () => {
    if(isPlaying) hiddenInput.focus();
});

startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);

// Initial state
generateWord(); // Show a word before start
wordDisplay.innerHTML = `<span class="untyped">WAITING FOR OVERRIDE...</span>`;
