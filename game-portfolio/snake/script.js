document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('snake-board');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const gameOverModal = document.getElementById('game-over-modal');
    const finalScoreElement = document.getElementById('final-score');
    const restartBtn = document.getElementById('restart-btn');

    const GRID_SIZE = 20;
    const TILE_COUNT = canvas.width / GRID_SIZE; // 400/20 = 20
    
    let snake = [];
    let food = { x: 15, y: 15 };
    let dx = 0;
    let dy = 0;
    let score = 0;
    let gameLoop;
    let isGameOver = false;
    let gameSpeed = 150; // ms per frame

    function initGame() {
        snake = [
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 }
        ];
        dx = 0;
        dy = -1; // Moving up initially
        score = 0;
        gameSpeed = 150;
        isGameOver = false;
        
        scoreElement.textContent = score;
        gameOverModal.classList.add('hidden');
        
        placeFood();
        
        if (gameLoop) clearTimeout(gameLoop);
        draw();
    }

    function placeFood() {
        let valid = false;
        while (!valid) {
            food.x = Math.floor(Math.random() * TILE_COUNT);
            food.y = Math.floor(Math.random() * TILE_COUNT);
            
            // Make sure food is not on snake
            valid = true;
            for (let segment of snake) {
                if (segment.x === food.x && segment.y === food.y) {
                    valid = false;
                    break;
                }
            }
        }
    }

    function draw() {
        if (isGameOver) return;

        setTimeout(() => {
            requestAnimationFrame(draw);
        }, gameSpeed);

        moveSnake();
        checkCollision();
        
        if (isGameOver) return;

        clearCanvas();
        drawFood();
        drawSnake();
    }

    function clearCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function moveSnake() {
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };
        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            // Ate food
            score += 10;
            scoreElement.textContent = score;
            // Increase speed slightly
            if (gameSpeed > 50) {
                gameSpeed -= 2;
            }
            placeFood();
        } else {
            // Remove tail if didn't eat
            snake.pop();
        }
    }

    function checkCollision() {
        const head = snake[0];

        // Wall collision
        if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
            handleGameOver();
        }

        // Self collision
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                handleGameOver();
            }
        }
    }

    function handleGameOver() {
        isGameOver = true;
        finalScoreElement.textContent = score;
        gameOverModal.classList.remove('hidden');
    }

    function drawSnake() {
        snake.forEach((segment, index) => {
            ctx.fillStyle = index === 0 ? '#aaff00' : '#00ff64'; // Head is lighter green
            ctx.shadowBlur = index === 0 ? 15 : 10;
            ctx.shadowColor = '#00ff64';
            
            // Draw slightly smaller than grid size to show gaps
            ctx.fillRect(segment.x * GRID_SIZE + 1, segment.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
        });
        ctx.shadowBlur = 0;
    }

    function drawFood() {
        ctx.fillStyle = '#ff0055'; // Pinkish red for food to contrast with green
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff0055';
        
        // Draw food as a circle
        ctx.beginPath();
        ctx.arc(
            food.x * GRID_SIZE + GRID_SIZE/2, 
            food.y * GRID_SIZE + GRID_SIZE/2, 
            GRID_SIZE/2 - 2, 
            0, 
            Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // Controls
    function setDirection(newDx, newDy) {
        // Prevent 180 degree turns
        if (dx !== 0 && newDx === -dx) return;
        if (dy !== 0 && newDy === -dy) return;
        
        dx = newDx;
        dy = newDy;
    }

    window.addEventListener('keydown', (e) => {
        // Prevent default scrolling for arrow keys
        if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code) > -1) {
            e.preventDefault();
        }

        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                setDirection(0, -1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                setDirection(0, 1);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                setDirection(-1, 0);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                setDirection(1, 0);
                break;
        }
    });

    // Mobile buttons
    document.getElementById('btn-up').addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(0, -1); });
    document.getElementById('btn-down').addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(0, 1); });
    document.getElementById('btn-left').addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(-1, 0); });
    document.getElementById('btn-right').addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(1, 0); });
    
    // Also add click events for mouse testing
    document.getElementById('btn-up').addEventListener('click', () => setDirection(0, -1));
    document.getElementById('btn-down').addEventListener('click', () => setDirection(0, 1));
    document.getElementById('btn-left').addEventListener('click', () => setDirection(-1, 0));
    document.getElementById('btn-right').addEventListener('click', () => setDirection(1, 0));

    restartBtn.addEventListener('click', initGame);

    // Start game
    initGame();
});
