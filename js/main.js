import { Ball, Paddle, Bricks, Game } from './game.js';

const canvas = document.querySelector('#gameCanvas');
const ctx = canvas.getContext('2d');
const $bricks = document.querySelector('#bricks');

canvas.width = 448;
canvas.height = 500;

const ball = new Ball(canvas, ctx);
const paddle = new Paddle(canvas, ctx);
const bricks = new Bricks(ctx, $bricks);

const game = new Game(canvas, ctx, ball, paddle, bricks);

// Eventos del paddle
paddle.initEvents();

// Botones del overlay
const screen = document.querySelector("#gameOverScreen");
const btnRestart = document.querySelector("#btnRestart");
const btnPerfil = document.querySelector("#btnPerfil");

// Reiniciar juego
btnRestart.addEventListener("click", () => {
    screen.classList.add("hidden");
    document.location.reload();
});

// Ir al perfil
btnPerfil.addEventListener("click", () => {
    window.location.href = "perfil.html";
});

// Modificación al método endGame
game.onGameEnd = function (message) {
    const finalScore = game.score;

    screen.classList.remove("hidden");
    document.querySelector("#finalTitle").innerText = message;
    document.querySelector("#finalScoreText").innerText = "Puntuación final: " + finalScore;

    // Guardar historial en localStorage
    const user = JSON.parse(localStorage.getItem("loggedUser"));
    if (user) {
        const partida = {
            fecha: new Date().toLocaleString(),
            puntaje: finalScore
        };

        user.partidas.push(partida);

        // Actualizar mejor puntaje
        if (finalScore > user.mejorPuntaje) {
            user.mejorPuntaje = finalScore;
        }

        const usuarios = JSON.parse(localStorage.getItem("usuarios"));
        const index = usuarios.findIndex(u => u.correo === user.correo);
        usuarios[index] = user;

        localStorage.setItem("usuarios", JSON.stringify(usuarios));
        localStorage.setItem("loggedUser", JSON.stringify(user));
    }
};

game.draw();
