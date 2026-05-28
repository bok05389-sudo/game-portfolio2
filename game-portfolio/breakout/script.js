const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const startBtn = document.getElementById("start-btn");
const modal = document.getElementById("game-over-modal");
const modalTitle = document.getElementById("modal-title");
const finalScoreEl = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

// Game Settings
let ballRadius = 6;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 3;
let dy = -3;
let paddleHeight = 10;
let paddleWidth = 90;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;

// Bricks settings
let brickRowCount = 5;
let brickColumnCount = 8;
let brickWidth = 60;
let brickHeight = 20;
let brickPadding = 10;
let brickOffsetTop = 40;
let brickOffsetLeft = 25;

let score = 0;
let lives = 3;
let bricks = [];
let isPlaying = false;
let animationId;

// Initialize Bricks
function initBricks() {
    bricks = [];
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            // Give different health/color to bricks based on row
            let status = 1; // 1 health
            if (r === 0) status = 3;
            else if (r === 1) status = 2;
            
            bricks[c][r] = { x: 0, y: 0, status: status };
        }
    }
}

// Event Listeners
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);
// Touch events for mobile
canvas.addEventListener("touchmove", touchMoveHandler, {passive: false});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", resetGame);

function keyDownHandler(e) {
    if (e.key == "Right" || e.key == "ArrowRight") rightPressed = true;
    else if (e.key == "Left" || e.key == "ArrowLeft") leftPressed = true;
}

function keyUpHandler(e) {
    if (e.key == "Right" || e.key == "ArrowRight") rightPressed = false;
    else if (e.key == "Left" || e.key == "ArrowLeft") leftPressed = false;
}

function mouseMoveHandler(e) {
    if (!isPlaying) return;
    let relativeX = e.clientX - canvas.getBoundingClientRect().left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
    }
}

function touchMoveHandler(e) {
    if (!isPlaying) return;
    e.preventDefault();
    let relativeX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
    }
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    // Glowing effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00ffcc";
    ctx.closePath();
    ctx.shadowBlur = 0; // reset
}

function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(paddleX, canvas.height - paddleHeight - 10, paddleWidth, paddleHeight, 5) : ctx.rect(paddleX, canvas.height - paddleHeight - 10, paddleWidth, paddleHeight);
    
    // Laser gradient paddle
    let gradient = ctx.createLinearGradient(paddleX, 0, paddleX + paddleWidth, 0);
    gradient.addColorStop(0, "rgba(0, 255, 204, 0.2)");
    gradient.addColorStop(0.5, "rgba(0, 255, 204, 1)");
    gradient.addColorStop(1, "rgba(0, 255, 204, 0.2)");
    
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#00ffcc";
    ctx.closePath();
    ctx.shadowBlur = 0;
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];
            if (b.status > 0) {
                let brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                let brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                b.x = brickX;
                b.y = brickY;
                
                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                
                // Color based on status (health)
                if (b.status === 3) {
                    ctx.fillStyle = "rgba(255, 50, 100, 0.8)";
                    ctx.shadowColor = "#ff3264";
                } else if (b.status === 2) {
                    ctx.fillStyle = "rgba(255, 200, 50, 0.8)";
                    ctx.shadowColor = "#ffc832";
                } else {
                    ctx.fillStyle = "rgba(50, 150, 255, 0.8)";
                    ctx.shadowColor = "#3296ff";
                }
                
                ctx.fill();
                ctx.strokeStyle = "rgba(255,255,255,0.3)";
                ctx.stroke();
                
                ctx.shadowBlur = 10;
                ctx.closePath();
                ctx.shadowBlur = 0;
            }
        }
    }
}

function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];
            if (b.status > 0) {
                if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
                    dy = -dy;
                    b.status--;
                    score += 10;
                    scoreEl.innerText = score;
                    
                    // Increase speed slightly
                    dx = dx > 0 ? dx + 0.15 : dx - 0.15;
                    dy = dy > 0 ? dy + 0.15 : dy - 0.15;
                    
                    if (checkWin()) {
                        gameOver(true);
                    }
                }
            }
        }
    }
}

function checkWin() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status > 0) return false;
        }
    }
    return true;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!isPlaying) return;

    drawBricks();
    drawBall();
    drawPaddle();
    collisionDetection();

    // Wall collision (left/right)
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }
    // Ceiling collision
    if (y + dy < ballRadius) {
        dy = -dy;
    } 
    // Floor/Paddle collision
    else if (y + dy > canvas.height - ballRadius - paddleHeight - 10) {
        if (x > paddleX && x < paddleX + paddleWidth && y + dy < canvas.height - 10) {
            dy = -dy;
            // Add a little angle variation depending on where it hits the paddle
            dx = 4 * ((x - (paddleX + paddleWidth / 2)) / paddleWidth);
        } else if (y + dy > canvas.height - ballRadius) {
            lives--;
            livesEl.innerText = lives;
            if (!lives) {
                gameOver(false);
            } else {
                x = canvas.width / 2;
                y = canvas.height - 30;
                dx = 3;
                dy = -3;
                paddleX = (canvas.width - paddleWidth) / 2;
            }
        }
    }

    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 7;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= 7;
    }

    x += dx;
    y += dy;
    
    if (isPlaying) {
        animationId = requestAnimationFrame(draw);
    }
}

function startGame() {
    if (isPlaying) return;
    initBricks();
    score = 0;
    lives = 3;
    scoreEl.innerText = score;
    livesEl.innerText = lives;
    x = canvas.width / 2;
    y = canvas.height - 30;
    dx = 2.5;
    dy = -2.5;
    paddleX = (canvas.width - paddleWidth) / 2;
    
    startBtn.style.display = 'none';
    modal.classList.add('hidden');
    isPlaying = true;
    draw();
}

function resetGame() {
    modal.classList.add('hidden');
    startBtn.style.display = 'block';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function gameOver(win) {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    modal.classList.remove('hidden');
    finalScoreEl.innerText = score;
    
    if (win) {
        modalTitle.innerText = "SECTOR CLEARED!";
        modalTitle.style.color = "#00ffcc";
        modalTitle.style.textShadow = "0 0 15px #00ffcc";
    } else {
        modalTitle.innerText = "MISSION FAILED";
        modalTitle.style.color = "#ff3333";
        modalTitle.style.textShadow = "0 0 15px #ff3333";
    }
}

// Initial draw static
initBricks();
drawBricks();
drawPaddle();
