export class Ball {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;

        this.ballRadius = 4;
        this.x = canvas.width / 2;
        this.y = canvas.height - 30;
        this.dx = -1;
        this.dy = -1;
    }

    drawBall() {
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y, this.ballRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.closePath();
    }

    ballMovement(paddleX, paddleWidth, paddleY) {
        if (this.x + this.dx > this.canvas.width - this.ballRadius ||
            this.x + this.dx < this.ballRadius) {
            this.dx = -this.dx;
        }

        if (this.y + this.dy < this.ballRadius) {
            this.dy = -this.dy;
        }

        const hitX = this.x - (paddleX + paddleWidth / 2);
        const relativeHit = hitX / (paddleWidth / 2);

        const touchingPaddle =
            this.y + this.dy > paddleY &&
            this.x > paddleX &&
            this.x < paddleX + paddleWidth;

        if (touchingPaddle) {
            const maxAngle = Math.PI / 3;
            const angle = relativeHit * maxAngle;

            const speed = Math.sqrt(this.dx * this.dx + this.dy * this.dy);

            this.dx = speed * Math.sin(angle);
            this.dy = -Math.abs(speed * Math.cos(angle));
        }

        if (this.y + this.dy > this.canvas.height - this.ballRadius) {
            return true;
        }

        this.x += this.dx;
        this.y += this.dy;
        return false;
    }
}


export class Paddle {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;

        this.paddleHeight = 10;
        this.paddleWidth = 50;
        this.paddleX = (canvas.width - this.paddleWidth) / 2;
        this.paddleY = canvas.height - this.paddleHeight - 10;

        this.rightPressed = false;
        this.leftPressed = false;
        this.PADDLE_SENSITIVITY = 4;
    }

    drawPaddle() {
        this.ctx.fillStyle = 'red';
        this.ctx.fillRect(
            this.paddleX,
            this.paddleY,
            this.paddleWidth,
            this.paddleHeight
        );
    }

    paddleMovement() {
        if (this.rightPressed) {
            this.paddleX = Math.min(
                this.paddleX + this.PADDLE_SENSITIVITY,
                this.canvas.width - this.paddleWidth
            );
        } else if (this.leftPressed) {
            this.paddleX = Math.max(
                this.paddleX - this.PADDLE_SENSITIVITY,
                0
            );
        }
    }

    handleBallCollision(ball) {
        const { x, y, dy, ballRadius } = ball;

        const isBallTouchingPaddle =
            y + ballRadius >= this.paddleY &&
            y + ballRadius <= this.paddleY + this.paddleHeight;

        const isBallSameXAsPaddle =
            x > this.paddleX &&
            x < this.paddleX + this.paddleWidth;

        if (isBallTouchingPaddle && isBallSameXAsPaddle) {

            ball.dy = -Math.abs(dy);

            const paddleCenter = this.paddleX + this.paddleWidth / 2;
            const impact = (x - paddleCenter) / (this.paddleWidth / 2);
            const maxAngle = Math.PI / 4;
            const bounceAngle = impact * maxAngle;

            const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);

            ball.dx = speed * Math.sin(bounceAngle);
            ball.dy = -speed * Math.cos(bounceAngle);
        }
    }

    initEvents() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Right' || e.key === 'ArrowRight') this.rightPressed = true;
            if (e.key === 'Left' || e.key === 'ArrowLeft') this.leftPressed = true;
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'Right' || e.key === 'ArrowRight') this.rightPressed = false;
            if (e.key === 'Left' || e.key === 'ArrowLeft') this.leftPressed = false;
        });
    }
}



export class Bricks {
    constructor(ctx, img) {
        this.ctx = ctx;
        this.$bricks = img;

        this.brickRowCount = 6;
        this.brickColumnCount = 14;
        this.brickWidth = 32;
        this.brickHeigth = 14;
        this.brickPadding = 0;
        this.brickOffsetTop = 80;
        this.brickOfsetLeft = 0;

        this.BRICK_STATUS = {
            ACTIVE: 1,
            DESTROYED: 0
        };

        this.bricks = [];

        this.#initBricks();
    }

    #initBricks() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            this.bricks[c] = [];
            for (let r = 0; r < this.brickRowCount; r++) {

                const brickX = c * (this.brickWidth + this.brickPadding) + this.brickOfsetLeft;
                const brickY = r * (this.brickHeigth + this.brickPadding) + this.brickOffsetTop;

                const random = Math.floor(Math.random() * 8);

                this.bricks[c][r] = {
                    x: brickX,
                    y: brickY,
                    status: this.BRICK_STATUS.ACTIVE,
                    color: random
                };
            }
        }
    }

    drawBricks() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                const brick = this.bricks[c][r];
                if (brick.status === this.BRICK_STATUS.DESTROYED) continue;

                const clipX = brick.color * 16;

                this.ctx.drawImage(
                    this.$bricks,
                    clipX,
                    0,
                    14,
                    7,
                    brick.x,
                    brick.y,
                    this.brickWidth,
                    this.brickHeigth
                );
            }
        }
    }

    allDestroyed() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                if (this.bricks[c][r].status === this.BRICK_STATUS.ACTIVE) {
                    return false;
                }
            }
        }
        return true;
    }

    resetBricks() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                this.bricks[c][r].status = this.BRICK_STATUS.ACTIVE;
            }
        }
    }

    collisionDetection(ball) {
        const { x, y, ballRadius, dx, dy } = ball;

        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {

                const brick = this.bricks[c][r];
                if (brick.status === this.BRICK_STATUS.DESTROYED) continue;

                const brickCenterX = brick.x + this.brickWidth / 2;
                const brickCenterY = brick.y + this.brickHeigth / 2;

                const distX = Math.abs(x - brickCenterX);
                const distY = Math.abs(y - brickCenterY);

                if (distX > this.brickWidth / 2 + ballRadius) continue;
                if (distY > this.brickHeigth / 2 + ballRadius) continue;

                brick.status = this.BRICK_STATUS.DESTROYED;

                const overlapX = this.brickWidth / 2 + ballRadius - distX;
                const overlapY = this.brickHeigth / 2 + ballRadius - distY;

                if (overlapX < overlapY) {
                    ball.dx = -dx;
                } else {
                    ball.dy = -dy;
                }

                return 10;
            }
        }

        return 0;
    }
}



export class Game {
    constructor(canvas, ctx, ball, paddle, bricks) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.ball = ball;
        this.paddle = paddle;
        this.bricks = bricks;
        this.level = 1;
        this.maxLevels = 5;
        this.score = 0;
        this.lives = 3;
        this.levelSpeeds = [
            { dx: 1.5, dy: -1.5 },
            { dx: 2,   dy: -2   },
            { dx: 2.5, dy: -2.5 },
            { dx: 3,   dy: -3   },
            { dx: 3.5, dy: -3.5 }
        ];

        // Aplicar velocidad inicial para nivel 1
        this.setBallSpeedForLevel();
    }

    drawHUD() {
        this.ctx.font = "16px Arial";
        this.ctx.fillStyle = "#fff";
        this.ctx.fillText("Score: " + this.score, 8, 20);
        this.ctx.fillText("Vidas: " + this.lives, this.canvas.width - 80, 20);
    }

    drawLevel() {
        this.ctx.font = "16px Arial";
        this.ctx.fillStyle = "#fff";
        this.ctx.fillText("Nivel: " + this.level, this.canvas.width / 2 - 30, 20);
    }

    cleanCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    setBallSpeedForLevel() {
        const idx = Math.max(0, Math.min(this.level - 1, this.levelSpeeds.length - 1));
        const speed = this.levelSpeeds[idx];
        // dx aleatorio positivo/negativo para variar la dirección al iniciar nivel
        this.ball.dx = speed.dx * (Math.random() > 0.5 ? 1 : -1);
        this.ball.dy = speed.dy;
    }

    loseLife() {
        this.lives--;

        if (this.lives === 0) {
            // Guarda la partida antes de terminar
            this.saveScore();
            this.endGame("GAME OVER");
            return;
        }

        // reset de posición (NO tocar velocidad)
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height - 30;
        this.paddle.paddleX = (this.canvas.width - this.paddle.paddleWidth) / 2;
    }

    endGame(message) {
        if (this.onGameEnd) {
            this.onGameEnd(message);
        }
    }

    draw() {
        this.cleanCanvas();

        this.drawHUD();
        this.drawLevel();

        this.ball.drawBall();
        this.paddle.drawPaddle();
        this.bricks.drawBricks();

        const destroyed = this.bricks.collisionDetection(this.ball);
        this.score += destroyed;

        if (this.bricks.allDestroyed()) {
            this.level++;

            if (this.level > this.maxLevels) {
                // salvar y terminar con mensaje de victoria
                this.saveScore();
                this.endGame("¡GANASTE!");
                return;
            }

            // Aplicar velocidad del nuevo nivel
            this.setBallSpeedForLevel();

            // Regenerar ladrillos y reset posiciones (velocidad se mantiene)
            this.bricks.resetBricks();

            this.ball.x = this.canvas.width / 2;
            this.ball.y = this.canvas.height - 30;
            this.paddle.paddleX = (this.canvas.width - this.paddle.paddleWidth) / 2;

            // notificar nivel (puedes cambiar por overlay si quieres)
            alert(`Nivel ${this.level}`);
        }

        const lostBall = this.ball.ballMovement(
            this.paddle.paddleX,
            this.paddle.paddleWidth,
            this.paddle.paddleY
        );

        if (lostBall) this.loseLife();

        this.paddle.paddleMovement();
        this.paddle.handleBallCollision(this.ball);

        window.requestAnimationFrame(() => this.draw());
    }

    saveScore() {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const email = localStorage.getItem("usuarioActual");

    const user = users.find(u => u.email === email);
    if (!user) return;

    // Nivel alcanzado = el nivel actual MENOS 1 si perdiste el nivel
    const nivelAlcanzado = this.bricks.allDestroyed() ? this.level : this.level - 1;

    const partida = {
        fecha: new Date().toLocaleString(),
        puntuacion: this.score,
        nivel: nivelAlcanzado < 1 ? 1 : nivelAlcanzado // Nunca guardar 0 o negativo
    };

    user.partidas.push(partida);

    user.totalPartidas++;
    if (this.score > user.mejorPuntaje) {
        user.mejorPuntaje = this.score;
    }

    localStorage.setItem("users", JSON.stringify(users));
}
}
