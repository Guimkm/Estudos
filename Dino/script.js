const awa = document.getElementById("awa");
const dino = document.getElementById("dino");
const obst = document.querySelector(".obstaculos");
const pontos = document.querySelector(".pontos");

const pilha = document.querySelector(".lixo1");
const sacos = document.querySelector(".lixo2");
const aves = document.querySelector(".aves");

let pts = 0;
let ptsMax = localStorage.getItem("pontosMax"); // pega os pontos maximos do banco de dados do navegador 

const GRAVIDADE = 0.4;   // quanto acelera pra baixo por frame
const FORCA_PULO = -13;  // velocidade inicial (negativo = sobe)
const CHAO = 30;         // posição Y do chão


// ---------------- HitBox -------------------------

function contato(elementoA, elementoB){
    const a = elementoA.getBoundingClientRect();
    const b = elementoB.getBoundingClientRect();

    return !(
        a.right < b.left ||
        a.left > b.right ||
        a.bottom < b.top ||
        a.top > b.bottom
    );
}


// ------------- Aletatorização da quantidade e local de cada obstaculo. -------------------------

function GNA(min, max) { // gera um valor aleatório interiro
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function obstaculos() {
    obst.innerHTML = ''; // restarta
    let qtdObst = GNA(25, 30);
    let posicoesUsadas = []; // guarda os X já colocados
    const DISTANCIA_MINIMA =8900; // px entre obstáculos

    for (let i = 0; i < qtdObst; i++) {
        let x;
        let tentativas = 0;

        // fica tentando achar um X válido
        do {
            x = GNA(2280, 29860);
            tentativas++;
        } while (muitoPerto(x, posicoesUsadas, DISTANCIA_MINIMA) && tentativas < 50);

        posicoesUsadas.push(x); // registra o X escolhido

        let tpObst = GNA(1, 3);
        switch (tpObst) {
            case 1:
                obst.innerHTML += `<div class="lixo1" style="position:absolute; left:${x}px">
                    <img src="_imagens/obstaculos/pilha de lixo (2).png" alt="">
                    <div class="hitboxl1"></div>
                </div>`;
                break;
            case 2:
                obst.innerHTML += `<div class="lixo2" style="position:absolute; left:${x}px">
                    <img src="_imagens/obstaculos/sacos de lixo.png" alt="">
                    <div class="hitboxl2"></div>
                </div>`;
                break;
            case 3:
                obst.innerHTML += `<div class="aves" style="position:absolute; left:${x}px">
                    <img src="_imagens/obstaculos/gaivota100.gif" alt="">
                    <div class="hitboxAv"></div>
                </div>`;
                break;
        }
    }
}

function muitoPerto(x, posicoesUsadas, distanciaMinima) {
    for (const pos of posicoesUsadas) {
        if (Math.abs(x - pos) < distanciaMinima) return true;
    }
    return false;
}

obstaculos(); 

setInterval(() => {
    obstaculos()
}, 32000);


// ------------ PULO ----------------------

let posY = CHAO;
let velY = 0;
let noChao = true;

// — dispara o pulo —
function pular() {
    if (noChao) {         // só pula se estiver no chão
        velY = FORCA_PULO;
        noChao = false;
    }
}

// ----------------- Loop para Verificação de estado e funcionamento do jogo --------------


function algumContato(hitboxDino, seletorObst) {
    const obstaculos = document.querySelectorAll(seletorObst);
    for (const obst of obstaculos) {
        if (contato(hitboxDino, obst)) return true;
    }
    return false;
}

function gameLoop() {
    velY += GRAVIDADE;
    posY += velY;

    if (posY >= CHAO) {
        posY = CHAO;
        velY = 0;
        noChao = true;
    }

    dino.style.bottom = (300 - posY) + 'px'; // define a posição do dino para representar o dino

    const hitD = document.querySelector(".hitboxD");

    if ( // verfica se o player perdeu pelo contato da hitbox
        algumContato(hitD, ".hitboxl1") ||
        algumContato(hitD, ".hitboxl2") ||
        algumContato(hitD, ".hitboxAv")
    ) {
        console.log("Você perdeu");
        document.location = "index.html"; // renicia a partida
        return;
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();

// — tecla de pulo —
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') pular(); // descobri essa forma de usar o if agora kkkk
});

setInterval((e) => {
    pts++;
    pontos.innerHTML = `
    <p><b>Pontos:</b> ${pts}</p>
    <p><b>Pontuação Maxima:</b> ${ptsMax}</p>
    `
    if(ptsMax < pts){
    ptsMax = pts;
    localStorage.clear(); // impede q acabe criando varios items no banco de dados do localStorage
    localStorage.setItem("pontosMax", ptsMax); // armazena o valor no banco de dados do navegador e impede que ele desapareça quando o jogo resetar. 
}
}, 1);

/* -------------------- Aceleração com o tempo de jogo -----------------------

let intervaloObstaculos;
let velocidade = 32000; // em ms, igual à animação

function iniciarCiclo() {
    clearInterval(intervaloObstaculos); // cancela o intervalo anterior

    intervaloObstaculos = setInterval(() => {
        obstaculos();
    }, velocidade);
}

// no lugar do seu setInterval de acelerar:
function acelerar() {
    if (velocidade > 16000) {
        velocidade -= 500;
        awa.style.animationDuration = (velocidade / 1000) + 's';
        iniciarCiclo(); // reinicia o intervalo com a nova velocidade
    }
}

obstaculos();       // primeira geração
iniciarCiclo();     // inicia o ciclo
setInterval(acelerar, 2000); // acelera a cada 2s */