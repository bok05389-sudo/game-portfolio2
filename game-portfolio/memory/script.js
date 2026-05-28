const emojis = ['👽', '🚀', '🛸', '🌍', '🌙', '⭐', '☄️', '🌌'];
let cards = [...emojis, ...emojis];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let isLocked = false;

const board = document.getElementById('memory-board');
const movesEl = document.getElementById('moves');
const matchesEl = document.getElementById('matches');
const winScreen = document.getElementById('win-screen');
const finalMovesEl = document.getElementById('final-moves');

function initGame() {
    board.innerHTML = '';
    matchedPairs = 0;
    moves = 0;
    flippedCards = [];
    isLocked = false;
    
    updateStats();
    winScreen.classList.add('hidden');
    
    // Shuffle cards
    cards.sort(() => Math.random() - 0.5);
    
    // Create DOM elements
    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.emoji = emoji;
        card.dataset.index = index;
        
        const cardFront = document.createElement('div');
        cardFront.classList.add('card-face', 'card-front');
        cardFront.innerText = emoji;
        
        const cardBack = document.createElement('div');
        cardBack.classList.add('card-face', 'card-back');
        
        card.appendChild(cardFront);
        card.appendChild(cardBack);
        
        card.addEventListener('click', () => flipCard(card));
        board.appendChild(card);
    });
}

function flipCard(card) {
    if (isLocked) return;
    if (card === flippedCards[0]) return;
    if (card.classList.contains('matched')) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        updateStats();
        checkForMatch();
    }
}

function checkForMatch() {
    isLocked = true;
    const [card1, card2] = flippedCards;
    
    if (card1.dataset.emoji === card2.dataset.emoji) {
        // Match found
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            updateStats();
            
            if (matchedPairs === emojis.length) {
                setTimeout(showWinScreen, 500);
            }
            resetBoard();
        }, 500);
    } else {
        // No match
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            resetBoard();
        }, 1000);
    }
}

function resetBoard() {
    flippedCards = [];
    isLocked = false;
}

function updateStats() {
    movesEl.innerText = moves;
    matchesEl.innerText = `${matchedPairs}/${emojis.length}`;
}

function showWinScreen() {
    finalMovesEl.innerText = moves;
    winScreen.classList.remove('hidden');
}

document.getElementById('restart-btn').addEventListener('click', initGame);
document.getElementById('play-again-btn').addEventListener('click', initGame);

document.addEventListener('DOMContentLoaded', initGame);
