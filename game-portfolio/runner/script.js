const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const hiScoreEl = document.getElementById("hi-score");
const startBtn = document.getElementById("start-btn");
const modal = document.getElementById("game-over-modal");
const finalScoreEl = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

// Game Settings
let score = 0;
let hiScore = localStorage.getItem('runner-hi') || 0;
hiScoreEl.innerText = hiScore;
let isPlaying = false;
let animationId;
let gameSpeed = 5;
let gravity = 0.6;

// Player (Sci-fi buggy / rover)
const player = {
    x: 50,
    y: 0,
    w: 40,
    h: 30,
    dy: 0,
    jumpForce: -12,
    originalHeight: 30,
    grounded: false
};

// Ground
const groundHeight = 40;
player.y = canvas.height - groundHeight - player.h;

// Obstacles
let obstacles = [];
let spawnTimer = 200;

// Stars/Dust parallax
let dust = [];

function spawnObstacle() {
    let type = Math.random();
    let w = 20 + Math.random() * 20;
    let h = 30 + Math.random() * 40;
    let y = canvas.height - groundHeight - h;
    
    // Sometimes flying obstacles
    if (type > 0.8) {
        y -= player.originalHeight + 10;
        h = 20;
    }

    obstacles.push({
        x: canvas.width,
        y: y,
        w: w,
        h: h
    });
}

function initDust() {
    dust = [];
    for(let i=0; i<30; i++) {
        dust.push({
            x: Math.random() * canvas.width,
            y: Math.random() * (canvas.height - groundHeight),
            size: Math.random() * 2,
            speed: Math.random() * 2 + 1
        });
    }
}

// Controls
function jump() {
    if (player.grounded) {
        player.dy = player.jumpForce;
        player.grounded = false;
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (!isPlaying && modal.classList.contains('hidden')) startGame();
        else jump();
    }
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!isPlaying && modal.classList.contains('hidden')) startGame();
    else jump();
}, {passive: false});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// Draw
function drawPlayer() {
    // Cyber-rover body
    ctx.fillStyle = "#ffaa00";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ffaa00";
    
    // Body
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(player.x, player.y, player.w, player.h, 5) : ctx.rect(player.x, player.y, player.w, player.h);
    ctx.fill();
    
    // Wheels / Hover pads
    ctx.fillStyle = "#00ffff";
    ctx.shadowColor = "#00ffff";
    ctx.beginPath();
    ctx.arc(player.x + 10, player.y + player.h, 6, 0, Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + player.w - 10, player.y + player.h, 6, 0, Math.PI*2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
}

function drawObstacles() {
    ctx.fillStyle = "#ff3333";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff3333";
    
    obstacles.forEach(obs => {
        // Laser barrier look
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        
        // Inner core
        ctx.fillStyle = "#fff";
        ctx.shadowBlur = 0;
        ctx.fillRect(obs.x + obs.w/2 - 2, obs.y, 4, obs.h);
        ctx.fillStyle = "#ff3333";
        ctx.shadowBlur = 15;
    });
    
    ctx.shadowBlur = 0;
}

function drawEnvironment() {
    // Ground
    ctx.fillStyle = "#221005";
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, groundHeight);
    
    // Glowing ground line
    ctx.strokeStyle = "#ff6600";
    ctx.lineWidth = 2;
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ff6600";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - groundHeight);
    ctx.lineTo(canvas.width, canvas.height - groundHeight);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Parallax dust
    ctx.fillStyle = "#ffaa00";
    dust.forEach(d => {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI*2);
        ctx.fill();
    });
}

// Logic
function update() {
    // Player physics
    player.y += player.dy;
    
    if (player.y + player.h < canvas.height - groundHeight) {
        player.dy += gravity;
        player.grounded = false;
    } else {
        player.dy = 0;
        player.y = canvas.height - groundHeight - player.h;
        player.grounded = true;
    }
    
    // Environment
    dust.forEach(d => {
        d.x -= d.speed;
        if (d.x < 0) {
            d.x = canvas.width;
            d.y = Math.random() * (canvas.height - groundHeight);
        }
    });
    
    // Spawn Obstacles
    spawnTimer--;
    if (spawnTimer <= 0) {
        spawnObstacle();
        spawnTimer = 120 + Math.random() * 80 - (gameSpeed * 5); // gets faster
        if (spawnTimer < 40) spawnTimer = 40;
    }
    
    // Move Obstacles & Collision
    for (let i = 0; i < obstacles.length; i++) {
        let obs = obstacles[i];
        obs.x -= gameSpeed;
        
        // Collision Detection
        if (
            player.x < obs.x + obs.w &&
            player.x + player.w > obs.x &&
            player.y < obs.y + obs.h &&
            player.y + player.h > obs.y
        ) {
            gameOver();
        }
        
        // Remove offscreen
        if (obs.x + obs.w < 0) {
            obstacles.splice(i, 1);
            i--;
        }
    }
    
    // Score & Speed
    score++;
    if (score % 5 === 0) scoreEl.innerText = Math.floor(score / 5);
    gameSpeed += 0.002;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawEnvironment();
    drawPlayer();
    drawObstacles();
    
    if (isPlaying) {
        update();
        animationId = requestAnimationFrame(draw);
    }
}

function startGame() {
    obstacles = [];
    score = 0;
    gameSpeed = 2.5;
    player.y = canvas.height - groundHeight - player.h;
    player.dy = 0;
    spawnTimer = 150;
    initDust();
    
    scoreEl.innerText = 0;
    startBtn.style.display = 'none';
    modal.classList.add('hidden');
    isPlaying = true;
    draw();
}

function gameOver() {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    let finalVal = Math.floor(score / 5);
    finalScoreEl.innerText = finalVal;
    
    if (finalVal > hiScore) {
        hiScore = finalVal;
        localStorage.setItem('runner-hi', hiScore);
        hiScoreEl.innerText = hiScore;
    }
    
    modal.classList.remove('hidden');
}

// Initial draw static
initDust();
drawEnvironment();
drawPlayer();
