class Game2048 {
    constructor() {
        this.gridSize = 4;
        this.board = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
        this.score = 0;
        this.bestScore = localStorage.getItem('2048-best-score') || 0;
        this.isGameOver = false;
        
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.tileContainer = document.getElementById('tile-container');
        this.gridContainer = document.getElementById('grid');
        this.gameOverScreen = document.getElementById('game-over');
        
        this.init();
    }

    init() {
        // Build empty grid cells
        this.gridContainer.innerHTML = '';
        for (let i = 0; i < this.gridSize * this.gridSize; i++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            this.gridContainer.appendChild(cell);
        }

        this.bestScoreElement.innerText = this.bestScore;

        document.getElementById('new-game-btn').addEventListener('click', () => this.restart());
        document.getElementById('retry-btn').addEventListener('click', () => this.restart());
        
        window.addEventListener('keydown', this.handleInput.bind(this));
        
        // Touch events for mobile
        this.touchStartX = 0;
        this.touchStartY = 0;
        document.addEventListener('touchstart', (e) => {
            this.touchStartX = e.changedTouches[0].screenX;
            this.touchStartY = e.changedTouches[0].screenY;
        }, {passive: false});
        
        document.addEventListener('touchend', (e) => {
            if(this.isGameOver) return;
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            this.handleSwipe(this.touchStartX, this.touchStartY, touchEndX, touchEndY);
        }, {passive: false});

        this.restart();
    }

    restart() {
        this.board = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
        this.score = 0;
        this.isGameOver = false;
        this.updateScore(0);
        this.gameOverScreen.classList.add('hidden');
        this.tileContainer.innerHTML = '';
        
        this.addRandomTile();
        this.addRandomTile();
        this.renderBoard();
    }

    addRandomTile() {
        const emptyCells = [];
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.board[r][c] === 0) {
                    emptyCells.push({r, c});
                }
            }
        }
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            const value = Math.random() < 0.9 ? 2 : 4;
            this.board[randomCell.r][randomCell.c] = { value: value, isNew: true };
        }
    }

    handleInput(e) {
        if (this.isGameOver) return;
        
        let moved = false;
        switch(e.key) {
            case 'ArrowUp':
            case 'w':
                moved = this.moveUp();
                break;
            case 'ArrowDown':
            case 's':
                moved = this.moveDown();
                break;
            case 'ArrowLeft':
            case 'a':
                moved = this.moveLeft();
                break;
            case 'ArrowRight':
            case 'd':
                moved = this.moveRight();
                break;
        }

        if (moved) {
            e.preventDefault();
            setTimeout(() => {
                this.addRandomTile();
                this.renderBoard();
                this.checkGameOver();
            }, 100); // slight delay for animation
        }
    }

    handleSwipe(startX, startY, endX, endY) {
        const dx = endX - startX;
        const dy = endY - startY;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) > 30) {
            let moved = false;
            if (absDx > absDy) {
                moved = dx > 0 ? this.moveRight() : this.moveLeft();
            } else {
                moved = dy > 0 ? this.moveDown() : this.moveUp();
            }

            if (moved) {
                setTimeout(() => {
                    this.addRandomTile();
                    this.renderBoard();
                    this.checkGameOver();
                }, 100);
            }
        }
    }

    // Logic for sliding and merging
    slide(row) {
        let arr = row.filter(val => val !== 0); // remove zeros
        let missing = this.gridSize - arr.length;
        let zeros = Array(missing).fill(0);
        return arr.concat(zeros);
    }

    merge(row) {
        let scoreToAdd = 0;
        for (let i = 0; i < this.gridSize - 1; i++) {
            if (row[i] !== 0 && row[i].value === row[i + 1].value) {
                row[i] = { value: row[i].value * 2, isMerged: true };
                row[i + 1] = 0;
                scoreToAdd += row[i].value;
            }
        }
        this.updateScore(scoreToAdd);
        return row;
    }

    updateScore(added) {
        this.score += added;
        this.scoreElement.innerText = this.score;
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.bestScoreElement.innerText = this.bestScore;
            localStorage.setItem('2048-best-score', this.bestScore);
        }
    }

    operate(row) {
        row = this.slide(row);
        row = this.merge(row);
        row = this.slide(row);
        return row;
    }

    moveLeft() {
        let moved = false;
        for (let r = 0; r < this.gridSize; r++) {
            let row = this.board[r];
            let newRow = this.operate(row);
            if (JSON.stringify(row) !== JSON.stringify(newRow)) moved = true;
            this.board[r] = newRow;
        }
        if(moved) this.renderBoard(true);
        return moved;
    }

    moveRight() {
        let moved = false;
        for (let r = 0; r < this.gridSize; r++) {
            let row = this.board[r].slice().reverse();
            let newRow = this.operate(row);
            newRow.reverse();
            if (JSON.stringify(this.board[r]) !== JSON.stringify(newRow)) moved = true;
            this.board[r] = newRow;
        }
        if(moved) this.renderBoard(true);
        return moved;
    }

    moveUp() {
        let moved = false;
        for (let c = 0; c < this.gridSize; c++) {
            let col = [this.board[0][c], this.board[1][c], this.board[2][c], this.board[3][c]];
            let newCol = this.operate(col);
            for (let r = 0; r < this.gridSize; r++) {
                if (this.board[r][c] !== newCol[r]) moved = true;
                this.board[r][c] = newCol[r];
            }
        }
        if(moved) this.renderBoard(true);
        return moved;
    }

    moveDown() {
        let moved = false;
        for (let c = 0; c < this.gridSize; c++) {
            let col = [this.board[3][c], this.board[2][c], this.board[1][c], this.board[0][c]];
            let newCol = this.operate(col);
            newCol.reverse();
            for (let r = 0; r < this.gridSize; r++) {
                if (this.board[r][c] !== newCol[r]) moved = true;
                this.board[r][c] = newCol[r];
            }
        }
        if(moved) this.renderBoard(true);
        return moved;
    }

    renderBoard(isMoving = false) {
        // Clear previous tiles
        this.tileContainer.innerHTML = '';
        
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                let cell = this.board[r][c];
                if (cell !== 0) {
                    let tile = document.createElement('div');
                    tile.classList.add('tile');
                    tile.innerText = cell.value;
                    tile.setAttribute('data-value', cell.value);
                    
                    // Set CSS variables for positioning
                    tile.style.setProperty('--x', c);
                    tile.style.setProperty('--y', r);

                    if (cell.isNew && !isMoving) {
                        tile.classList.add('tile-new');
                        delete cell.isNew;
                    }
                    if (cell.isMerged && !isMoving) {
                        tile.classList.add('tile-merged');
                        delete cell.isMerged;
                    }

                    this.tileContainer.appendChild(tile);
                }
            }
        }
    }

    checkGameOver() {
        // Check for empty cells
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.board[r][c] === 0) return;
            }
        }
        // Check for possible merges
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                let val = this.board[r][c].value;
                if (c < this.gridSize - 1 && this.board[r][c + 1].value === val) return;
                if (r < this.gridSize - 1 && this.board[r + 1][c].value === val) return;
            }
        }
        
        this.isGameOver = true;
        this.gameOverScreen.classList.remove('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
