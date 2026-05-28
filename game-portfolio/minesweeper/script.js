const boardEl = document.getElementById('mines-board');
const minesCountEl = document.getElementById('mines-count');
const timerEl = document.getElementById('timer');
const resetBtn = document.getElementById('reset-btn');
const difficultySelect = document.getElementById('difficulty');
const resultModal = document.getElementById('result-modal');
const resultTitle = document.getElementById('result-title');
const resultMsg = document.getElementById('result-msg');
const playAgainBtn = document.getElementById('play-again-btn');

let rows = 9;
let cols = 9;
let totalMines = 10;
let minesLeft = 10;

let board = [];
let isGameOver = false;
let isFirstClick = true;
let timer = null;
let seconds = 0;
let cellsRevealed = 0;

const DIFFICULTIES = {
    easy: { r: 9, c: 9, m: 10 },
    medium: { r: 16, c: 16, m: 40 },
    hard: { r: 16, c: 30, m: 99 }
};

function initGame() {
    const diff = DIFFICULTIES[difficultySelect.value];
    rows = diff.r;
    cols = diff.c;
    totalMines = diff.m;
    minesLeft = totalMines;
    
    boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    minesCountEl.innerText = minesLeft;
    resetTimer();
    
    isGameOver = false;
    isFirstClick = true;
    cellsRevealed = 0;
    board = [];
    boardEl.innerHTML = '';
    resetBtn.innerText = '😎';
    resultModal.classList.add('hidden');
    
    // Create logical board
    for (let r = 0; r < rows; r++) {
        let row = [];
        for (let c = 0; c < cols; c++) {
            row.push({
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0,
                r: r,
                c: c
            });
            
            // Create DOM cell
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.r = r;
            cell.dataset.c = c;
            
            // Event listeners
            cell.addEventListener('mousedown', (e) => handleCellClick(e, r, c));
            cell.addEventListener('contextmenu', (e) => { e.preventDefault(); handleCellClick({button: 2}, r, c); });
            
            boardEl.appendChild(cell);
        }
        board.push(row);
    }
}

function placeMines(firstR, firstC) {
    let minesPlaced = 0;
    while(minesPlaced < totalMines) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);
        
        // Don't place mine on first click or if already a mine
        if (!board[r][c].isMine && !(r === firstR && c === firstC)) {
            // Optional: prevent mines in immediate 3x3 surrounding first click for better start
            if (Math.abs(r - firstR) > 1 || Math.abs(c - firstC) > 1) {
                board[r][c].isMine = true;
                minesPlaced++;
            }
        }
    }
    calculateNeighbors();
}

function calculateNeighbors() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (board[r][c].isMine) continue;
            let count = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    let nr = r + i, nc = c + j;
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                        if (board[nr][nc].isMine) count++;
                    }
                }
            }
            board[r][c].neighborMines = count;
        }
    }
}

function handleCellClick(e, r, c) {
    if (isGameOver) return;
    const cellData = board[r][c];
    if (cellData.isRevealed) return;

    // Right click (Flag)
    if (e.button === 2) {
        if (!cellData.isRevealed) {
            cellData.isFlagged = !cellData.isFlagged;
            const domCell = getDOMCell(r, c);
            if (cellData.isFlagged) {
                domCell.innerText = '🚩';
                minesLeft--;
            } else {
                domCell.innerText = '';
                minesLeft++;
            }
            minesCountEl.innerText = minesLeft;
        }
        return;
    }

    // Left click
    if (e.button === 0 && !cellData.isFlagged) {
        if (isFirstClick) {
            placeMines(r, c);
            isFirstClick = false;
            startTimer();
        }
        
        if (cellData.isMine) {
            gameOver(false, r, c);
        } else {
            revealCell(r, c);
            checkWin();
        }
    }
}

function revealCell(r, c) {
    const cellData = board[r][c];
    if (cellData.isRevealed || cellData.isFlagged) return;

    cellData.isRevealed = true;
    cellsRevealed++;
    
    const domCell = getDOMCell(r, c);
    domCell.classList.add('revealed');
    
    if (cellData.neighborMines > 0) {
        domCell.innerText = cellData.neighborMines;
        domCell.setAttribute('data-val', cellData.neighborMines);
    } else {
        // Flood fill empty cells
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                let nr = r + i, nc = c + j;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                    revealCell(nr, nc);
                }
            }
        }
    }
}

function getDOMCell(r, c) {
    return boardEl.children[r * cols + c];
}

function gameOver(isWin, clickedR = -1, clickedC = -1) {
    isGameOver = true;
    clearInterval(timer);
    
    if (isWin) {
        resetBtn.innerText = '🤩';
        resultTitle.innerText = "Mission Accomplished!";
        resultTitle.style.color = "#00ff64";
        resultTitle.style.textShadow = "0 0 15px rgba(0, 255, 100, 0.8)";
        resultMsg.innerText = `You cleared the sector in ${seconds} seconds!`;
        
        // Flag all remaining mines
        minesLeft = 0;
        minesCountEl.innerText = minesLeft;
        for(let r=0; r<rows; r++) {
            for(let c=0; c<cols; c++) {
                if(board[r][c].isMine && !board[r][c].isFlagged) {
                    getDOMCell(r,c).innerText = '🚩';
                }
            }
        }
    } else {
        resetBtn.innerText = '😵';
        resultTitle.innerText = "Mission Failed";
        resultTitle.style.color = "#ff3333";
        resultTitle.style.textShadow = "0 0 15px rgba(255, 51, 51, 0.8)";
        resultMsg.innerText = "You hit a space mine!";
        
        // Reveal all mines
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let cellData = board[r][c];
                let domCell = getDOMCell(r, c);
                if (cellData.isMine && !cellData.isFlagged) {
                    domCell.classList.add('revealed', 'mine');
                    domCell.innerText = '💣';
                    if (r === clickedR && c === clickedC) {
                        domCell.style.background = '#ffaa00'; // highlight the clicked mine
                    }
                } else if (!cellData.isMine && cellData.isFlagged) {
                    domCell.innerText = '❌'; // False flag
                }
            }
        }
    }
    
    setTimeout(() => {
        resultModal.classList.remove('hidden');
    }, 1000);
}

function checkWin() {
    if (cellsRevealed === (rows * cols) - totalMines) {
        gameOver(true);
    }
}

function startTimer() {
    timer = setInterval(() => {
        seconds++;
        timerEl.innerText = seconds.toString().padStart(3, '0');
    }, 1000);
}

function resetTimer() {
    clearInterval(timer);
    seconds = 0;
    timerEl.innerText = "000";
}

// Prevent default context menu on the board
boardEl.addEventListener('contextmenu', e => e.preventDefault());

resetBtn.addEventListener('click', initGame);
difficultySelect.addEventListener('change', initGame);
playAgainBtn.addEventListener('click', initGame);

document.addEventListener('DOMContentLoaded', initGame);
