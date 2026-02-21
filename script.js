// Получаем элементы
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Параметры игры
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [
    {x: 10, y: 10}
];
let direction = {x: 0, y: 0};
let food = {};
let score = 0;
let gameRunning = true;
let gameSpeed = 100;

// Инициализация еды
function generateFood() {
    const maxAttempts = 1000;
    let attempts = 0;
    let found = false;
    
    while (!found && attempts < maxAttempts) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        found = true;
        for (let segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
                found = false;
                break;
            }
        }
        attempts++;
    }
    
    // Если не удалось найти свободное место (поле почти заполнено)
    if (!found) {
        // Завершаем игру победой
        gameRunning = false;
        alert('Поздравляем! Вы заполнили всё поле! Счёт: ' + score);
    }
}

// Исправленный метод для рисования закруглённых прямоугольников
CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.beginPath();
    this.moveTo(x + r, y);
    this.lineTo(x + w - r, y);
    this.quadraticCurveTo(x + w, y, x + w, y + r);
    this.lineTo(x + w, y + h - r);
    this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.lineTo(x + r, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r);
    this.lineTo(x, y + r);
    this.quadraticCurveTo(x, y, x + r, y);
    this.closePath();
    return this;
};

// Отрисовка игры
function draw() {
    // Очищаем canvas
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем сетку
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Рисуем еду
    ctx.fillStyle = '#f56565';
    ctx.shadowColor = '#f56565';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Рисуем змейку
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        
        const gradient = ctx.createRadialGradient(
            segment.x * gridSize + gridSize / 2,
            segment.y * gridSize + gridSize / 2,
            2,
            segment.x * gridSize + gridSize / 2,
            segment.y * gridSize + gridSize / 2,
            gridSize / 2
        );
        
        if (i === 0) {
            gradient.addColorStop(0, '#48bb78');
            gradient.addColorStop(1, '#38a169');
        } else {
            gradient.addColorStop(0, '#9ae6b4');
            gradient.addColorStop(1, '#68d391');
        }
        
        ctx.fillStyle = gradient;
        ctx.shadowColor = '#48bb78';
        ctx.shadowBlur = 8;
        // Используем исправленный roundRect
        ctx.roundRect(
            segment.x * gridSize + 2,
            segment.y * gridSize + 2,
            gridSize - 4,
            gridSize - 4,
            5
        ).fill();
    }
    ctx.shadowBlur = 0;
    
    // Рисуем глаза на голове
    if (snake.length > 0 && gameRunning) {
        const head = snake[0];
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(
            head.x * gridSize + gridSize / 3,
            head.y * gridSize + gridSize / 3,
            3,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(
            head.x * gridSize + (2 * gridSize / 3),
            head.y * gridSize + gridSize / 3,
            3,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        ctx.fillStyle = '#1a202c';
        ctx.beginPath();
        ctx.arc(
            head.x * gridSize + gridSize / 3,
            head.y * gridSize + gridSize / 3,
            1.5,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(
            head.x * gridSize + (2 * gridSize / 3),
            head.y * gridSize + gridSize / 3,
            1.5,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

// Обновление игры
function update() {
    if (!gameRunning) return;
    
    // Двигаем голову
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
    
    // Телепортация через стены
    if (head.x < 0) head.x = tileCount - 1;
    if (head.x >= tileCount) head.x = 0;
    if (head.y < 0) head.y = tileCount - 1;
    if (head.y >= tileCount) head.y = 0;
    
    // Проверка на столкновение с собой
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameRunning = false;
            alert('Игра окончена! Ваш счет: ' + score);
            return;
        }
    }
    
    // Добавляем новую голову
    snake.unshift(head);
    
    // Проверка на поедание еды
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
    } else {
        // Удаляем хвост
        snake.pop();
    }
}

// Игровой цикл
function gameLoop() {
    update();
    draw();
    setTimeout(gameLoop, gameSpeed);
}

// Управление с клавиатуры
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
            if (direction.y === 0) {
                direction = {x: 0, y: -1};
            }
            break;
        case 'ArrowDown':
            if (direction.y === 0) {
                direction = {x: 0, y: 1};
            }
            break;
        case 'ArrowLeft':
            if (direction.x === 0) {
                direction = {x: -1, y: 0};
            }
            break;
        case 'ArrowRight':
            if (direction.x === 0) {
                direction = {x: 1, y: 0};
            }
            break;
    }
});

// Управление для мобильных устройств
document.getElementById('btnUp').addEventListener('click', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    if (direction.y === 0) {
        direction = {x: 0, y: -1};
    }
});

document.getElementById('btnDown').addEventListener('click', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    if (direction.y === 0) {
        direction = {x: 0, y: 1};
    }
});

document.getElementById('btnLeft').addEventListener('click', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    if (direction.x === 0) {
        direction = {x: -1, y: 0};
    }
});

document.getElementById('btnRight').addEventListener('click', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    if (direction.x === 0) {
        direction = {x: 1, y: 0};
    }
});

// Свайпы для мобильных устройств
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    
    if (Math.abs(dx) > Math.abs(dy)) {
        // Горизонтальный свайп
        if (dx > 30 && direction.x === 0) {
            direction = {x: 1, y: 0}; // Вправо
        } else if (dx < -30 && direction.x === 0) {
            direction = {x: -1, y: 0}; // Влево
        }
    } else {
        // Вертикальный свайп
        if (dy > 30 && direction.y === 0) {
            direction = {x: 0, y: 1}; // Вниз
        } else if (dy < -30 && direction.y === 0) {
            direction = {x: 0, y: -1}; // Вверх
        }
    }
});

// Рестарт игры
document.getElementById('restartBtn').addEventListener('click', (e) => {
    e.preventDefault();
    snake = [{x: 10, y: 10}];
    direction = {x: 0, y: 0};
    score = 0;
    gameRunning = true;
    scoreElement.textContent = score;
    generateFood();
});

// Предотвращаем скролл страницы при свайпах на canvas
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
});

// Инициализация
generateFood();
gameLoop();