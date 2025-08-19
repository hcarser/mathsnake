document.addEventListener('DOMContentLoaded', () => {
            const canvas = document.getElementById('game-board');
            const ctx = canvas.getContext('2d');
            const scoreElement = document.getElementById('score');
            const finalScoreElement = document.getElementById('final-score');
            const mathProblemElement = document.getElementById('math-problem');
            const gameOverElement = document.getElementById('game-over');
            const restartBtn = document.getElementById('restart-btn');
            const startBtn = document.getElementById('start-btn');
            const mathModal = document.getElementById('math-modal');
            const modalProblem = document.getElementById('modal-problem');
            const modalAnswerInput = document.getElementById('modal-answer-input');
            const modalSubmitBtn = document.getElementById('modal-submit-btn');
            const upBtn = document.getElementById('up-btn');
            const leftBtn = document.getElementById('left-btn');
            const rightBtn = document.getElementById('right-btn');
            const downBtn = document.getElementById('down-btn');
            
            const blockSize = 20;
            const width = canvas.width / blockSize;
            const height = canvas.height / blockSize;
            let snake = [];
            let food = {};
            let direction = 'right';
            let nextDirection = 'right';
            let gameInterval;
            let score = 0;
            let gameStarted = false;
            let currentProblem = {};
            let waitingForAnswer = false;
            
            // Colores del juego desde las variables CSS
            const snakeHeadColor = '#2a9d8f';
            const snakeBodyColor = '#83c5be';
            const foodColor = '#e76f51';
            const foodStalkColor = '#8f4a38';

            function initGame() {
                snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}];
                score = 0;
                scoreElement.textContent = score;
                direction = 'right';
                nextDirection = 'right';
                gameStarted = true;
                waitingForAnswer = false;
                generateFood();
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, 120);
                mathProblemElement.textContent = 'Busca la manzana para resolver un ejercicio';
                gameOverElement.style.display = 'none';
                mathModal.style.display = 'none';
                startBtn.textContent = 'Reiniciar Juego';
                modalAnswerInput.value = '';
            }
            
            function gameLoop() {
                if (!gameStarted) return;
                direction = nextDirection;
                const head = {x: snake[0].x, y: snake[0].y};
                switch(direction) {
                    case 'up': head.y -= 1; break;
                    case 'down': head.y += 1; break;
                    case 'left': head.x -= 1; break;
                    case 'right': head.x += 1; break;
                }
                if (checkCollision(head)) {
                    gameOver();
                    return;
                }
                snake.unshift(head);
                if (head.x === food.x && head.y === food.y) {
                    waitingForAnswer = true;
                    generateMathProblem();
                    clearInterval(gameInterval);
                } else {
                    snake.pop();
                }
                drawGame();
            }
            
            function checkCollision(head) {
                if (head.x < 0 || head.x >= width || head.y < 0 || head.y >= height) return true;
                for (let i = 1; i < snake.length; i++) {
                    if (head.x === snake[i].x && head.y === snake[i].y) return true;
                }
                return false;
            }
            
            function generateFood() {
                food = {
                    x: Math.floor(Math.random() * width),
                    y: Math.floor(Math.random() * height)
                };
                for (const segment of snake) {
                    if (food.x === segment.x && food.y === segment.y) {
                        generateFood();
                        return;
                    }
                }
            }
            
            function generateMathProblem() {
                const operations = ['suma', 'resta', 'multiplicacion', 'division'];
                const operation = operations[Math.floor(Math.random() * operations.length)];
                let problem, answer, num1, num2;
                switch(operation) {
                    case 'suma':
                        num1 = Math.floor(Math.random() * 90) + 10;
                        num2 = Math.floor(Math.random() * 90) + 10;
                        problem = `${num1} + ${num2} = ?`;
                        answer = num1 + num2;
                        break;
                    case 'resta':
                        num1 = Math.floor(Math.random() * 80) + 20;
                        num2 = Math.floor(Math.random() * (num1 - 10)) + 10;
                        problem = `${num1} - ${num2} = ?`;
                        answer = num1 - num2;
                        break;
                    case 'multiplicacion':
                        num1 = Math.floor(Math.random() * 12) + 2;
                        num2 = Math.floor(Math.random() * 9) + 2;
                        problem = `${num1} × ${num2} = ?`;
                        answer = num1 * num2;
                        break;
                    case 'division':
                        num2 = Math.floor(Math.random() * 9) + 2;
                        answer = Math.floor(Math.random() * 10) + 2;
                        num1 = num2 * answer;
                        problem = `${num1} ÷ ${num2} = ?`;
                        break;
                }
                currentProblem = { problem, answer };
                modalProblem.textContent = problem;
                mathModal.style.display = 'flex';
                modalAnswerInput.value = '';
                setTimeout(() => modalAnswerInput.focus(), 100);
            }
            
            function checkAnswer() {
                if (!waitingForAnswer) return;
                const userAnswer = parseInt(modalAnswerInput.value);
                if (userAnswer === currentProblem.answer) {
                    waitingForAnswer = false;
                    score += 10;
                    scoreElement.textContent = score;
                    generateFood();
                    mathModal.style.display = 'none';
                    mathProblemElement.textContent = '¡Correcto! Busca la siguiente manzana.';
                    gameInterval = setInterval(gameLoop, 120);
                    setTimeout(() => {
                        if (gameStarted) mathProblemElement.textContent = 'Busca la manzana para resolver un ejercicio';
                    }, 1500);
                } else if (!isNaN(userAnswer)) {
                    modalProblem.textContent = `Incorrecto. Intenta de nuevo: ${currentProblem.problem}`;
                    modalAnswerInput.value = '';
                    modalAnswerInput.focus();
                }
            }
            
            function drawGame() {
                ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-medium').trim();
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                ctx.fillStyle = foodColor;
                ctx.beginPath();
                const centerX = food.x * blockSize + blockSize / 2;
                const centerY = food.y * blockSize + blockSize / 2;
                ctx.arc(centerX, centerY, blockSize / 2.2, 0, 2 * Math.PI);
                ctx.fill();
                
                ctx.fillStyle = foodStalkColor;
                ctx.fillRect(centerX - 1.5, centerY - (blockSize / 2) - 3, 3, 5);
                
                for (let i = 0; i < snake.length; i++) {
                    ctx.fillStyle = i === 0 ? snakeHeadColor : snakeBodyColor;
                    ctx.beginPath();
                    ctx.roundRect(snake[i].x * blockSize + 2, snake[i].y * blockSize + 2, blockSize - 4, blockSize - 4, 5);
                    ctx.fill();
                }
            }
            
            function gameOver() {
                clearInterval(gameInterval);
                gameStarted = false;
                finalScoreElement.textContent = score;
                gameOverElement.style.display = 'flex';
                mathModal.style.display = 'none';
                mathProblemElement.textContent = '¡Juego terminado! Presiona "Jugar de Nuevo" para reiniciar.';
            }
            
            document.addEventListener('keydown', (e) => {
                switch(e.key) {
                    case 'ArrowUp': if (direction !== 'down') nextDirection = 'up'; e.preventDefault(); break;
                    case 'ArrowDown': if (direction !== 'up') nextDirection = 'down'; e.preventDefault(); break;
                    case 'ArrowLeft': if (direction !== 'right') nextDirection = 'left'; e.preventDefault(); break;
                    case 'ArrowRight': if (direction !== 'left') nextDirection = 'right'; e.preventDefault(); break;
                    case 'Enter': if (waitingForAnswer) checkAnswer(); e.preventDefault(); break;
                }
            });
            
            upBtn.addEventListener('click', () => { if (direction !== 'down') nextDirection = 'up'; });
            downBtn.addEventListener('click', () => { if (direction !== 'up') nextDirection = 'down'; });
            leftBtn.addEventListener('click', () => { if (direction !== 'right') nextDirection = 'left'; });
            rightBtn.addEventListener('click', () => { if (direction !== 'left') nextDirection = 'right'; });
            
            modalSubmitBtn.addEventListener('click', checkAnswer);
            modalAnswerInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkAnswer(); });
            
            restartBtn.addEventListener('click', initGame);
            startBtn.addEventListener('click', initGame);
            
            drawGame();
        });