document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gomoku-board');
    const ctx = canvas.getContext('2d');
    const turnSpan = document.querySelector('.current-player');
    const gameOverModal = document.getElementById('game-over-modal');
    const winnerText = document.getElementById('winner-text');
    const restartBtn = document.getElementById('restart-btn');
    const undoBtn = document.getElementById('undo-btn');

    const BOARD_SIZE = 15;
    const MARGIN = 30;
    const CELL_SIZE = (canvas.width - MARGIN * 2) / (BOARD_SIZE - 1);
    const STONE_RADIUS = CELL_SIZE * 0.4;

    let board = [];
    let history = []; // [ {r, c, player} ]
    let currentPlayer = 1; // 1 for Black, 2 for White
    let isGameOver = false;

    function initBoard() {
        board = [];
        for (let r = 0; r < BOARD_SIZE; r++) {
            let row = [];
            for (let c = 0; c < BOARD_SIZE; c++) {
                row.push(0);
            }
            board.push(row);
        }
        history = [];
        currentPlayer = 1;
        isGameOver = false;
        gameOverModal.classList.add('hidden');
        updateTurnUI();
        drawBoard();
    }

    function drawBoard() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw grid lines (neon pinkish glow)
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 5;
        ctx.shadowColor = 'rgba(255, 0, 255, 0.8)';

        ctx.beginPath();
        for (let i = 0; i < BOARD_SIZE; i++) {
            // Horizontal
            ctx.moveTo(MARGIN, MARGIN + i * CELL_SIZE);
            ctx.lineTo(canvas.width - MARGIN, MARGIN + i * CELL_SIZE);
            // Vertical
            ctx.moveTo(MARGIN + i * CELL_SIZE, MARGIN);
            ctx.lineTo(MARGIN + i * CELL_SIZE, canvas.height - MARGIN);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw center dot and star points
        ctx.fillStyle = 'rgba(255, 0, 255, 0.8)';
        const starPoints = [[3,3], [11,3], [3,11], [11,11], [7,7]];
        starPoints.forEach(([r, c]) => {
            ctx.beginPath();
            ctx.arc(MARGIN + c * CELL_SIZE, MARGIN + r * CELL_SIZE, 4, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw stones
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                if (board[r][c] !== 0) {
                    drawStone(r, c, board[r][c]);
                }
            }
        }

        // Highlight last move
        if (history.length > 0) {
            const lastMove = history[history.length - 1];
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(MARGIN + lastMove.c * CELL_SIZE, MARGIN + lastMove.r * CELL_SIZE, STONE_RADIUS * 0.5, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    function drawStone(r, c, player) {
        const x = MARGIN + c * CELL_SIZE;
        const y = MARGIN + r * CELL_SIZE;

        ctx.beginPath();
        ctx.arc(x, y, STONE_RADIUS, 0, Math.PI * 2);
        
        if (player === 1) {
            // Black stone
            const grad = ctx.createRadialGradient(x - STONE_RADIUS/3, y - STONE_RADIUS/3, 2, x, y, STONE_RADIUS);
            grad.addColorStop(0, '#666');
            grad.addColorStop(1, '#000');
            ctx.fillStyle = grad;
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
        } else {
            // White stone
            const grad = ctx.createRadialGradient(x - STONE_RADIUS/3, y - STONE_RADIUS/3, 2, x, y, STONE_RADIUS);
            grad.addColorStop(0, '#fff');
            grad.addColorStop(1, '#ccc');
            ctx.fillStyle = grad;
            ctx.shadowBlur = 15;
            ctx.shadowColor = 'rgba(255,255,255,0.8)';
        }
        
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    function updateTurnUI() {
        if (currentPlayer === 1) {
            turnSpan.textContent = '黑子';
            turnSpan.className = 'current-player black-turn';
        } else {
            turnSpan.textContent = '白子';
            turnSpan.className = 'current-player white-turn';
        }
    }

    canvas.addEventListener('click', (e) => {
        if (isGameOver) return;

        const rect = canvas.getBoundingClientRect();
        // Scale for responsive canvas
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        // Find nearest grid intersection
        let c = Math.round((x - MARGIN) / CELL_SIZE);
        let r = Math.round((y - MARGIN) / CELL_SIZE);

        if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
            if (board[r][c] === 0) {
                // Place stone
                board[r][c] = currentPlayer;
                history.push({r, c, player: currentPlayer});
                
                drawBoard();

                if (checkWin(r, c, currentPlayer)) {
                    isGameOver = true;
                    winnerText.textContent = currentPlayer === 1 ? '黑子胜!' : '白子胜!';
                    // Use theme color for text
                    winnerText.style.textShadow = currentPlayer === 1 ? '0 0 20px rgba(255, 0, 255, 0.8)' : '0 0 20px rgba(0, 240, 255, 0.8)';
                    setTimeout(() => gameOverModal.classList.remove('hidden'), 500);
                } else {
                    currentPlayer = currentPlayer === 1 ? 2 : 1;
                    updateTurnUI();
                }
            }
        }
    });

    function checkWin(r, c, player) {
        const dirs = [
            [0, 1], // horizontal
            [1, 0], // vertical
            [1, 1], // diagonal \
            [1, -1] // diagonal /
        ];

        for (let [dr, dc] of dirs) {
            let count = 1;
            
            // Forward direction
            let i = 1;
            while (r + i * dr >= 0 && r + i * dr < BOARD_SIZE && c + i * dc >= 0 && c + i * dc < BOARD_SIZE && board[r + i * dr][c + i * dc] === player) {
                count++;
                i++;
            }

            // Backward direction
            i = 1;
            while (r - i * dr >= 0 && r - i * dr < BOARD_SIZE && c - i * dc >= 0 && c - i * dc < BOARD_SIZE && board[r - i * dr][c - i * dc] === player) {
                count++;
                i++;
            }

            if (count >= 5) return true;
        }
        return false;
    }

    undoBtn.addEventListener('click', () => {
        if (history.length > 0 && !isGameOver) {
            const lastMove = history.pop();
            board[lastMove.r][lastMove.c] = 0;
            currentPlayer = lastMove.player;
            updateTurnUI();
            drawBoard();
        }
    });

    restartBtn.addEventListener('click', initBoard);

    // Initial draw
    initBoard();
});
