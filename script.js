const cardsData = [
    { id: 1, content: 'Phishing', match: 'Correos falsos que suplantan entidades para robar datos.', type: 'concept', desc: "Phishing: Correos falsos que suplantan entidades legítimas para robar credenciales." },
    { id: 2, content: 'Correos falsos que suplantan entidades para robar datos.', match: 'Phishing', type: 'desc', desc: "" },
    
    { id: 3, content: 'Vishing', match: 'Estafas telefónicas usando voz para engañar a la víctima.', type: 'concept', desc: "Vishing: Llamadas telefónicas donde el atacante usa la voz para engañar y obtener datos." },
    { id: 4, content: 'Estafas telefónicas usando voz para engañar a la víctima.', match: 'Vishing', type: 'desc', desc: "" },
    
    { id: 5, content: 'Smishing', match: 'Mensajes de texto (SMS) maliciosos con enlaces trampa.', type: 'concept', desc: "Smishing: Mensajes de texto SMS diseñados para que pinches en enlaces maliciosos." },
    { id: 6, content: 'Mensajes de texto (SMS) maliciosos con enlaces trampa.', match: 'Smishing', type: 'desc', desc: "" },
    
    { id: 7, content: 'Ingeniería Social', match: 'Manipulación psicológica para que cedas información confidelcial.', type: 'concept', desc: "Ingeniería Social: El arte de manipular psicológicamente a las personas para que infrinjan la seguridad." },
    { id: 8, content: 'Manipulación psicológica para que cedas información confidelcial.', match: 'Ingeniería Social', type: 'desc', desc: "" },
    
    { id: 9, content: 'Baiting', match: 'Dejar un anzuelo físico o digital (como un USB infectado).', type: 'concept', desc: "Baiting: Ofrecer un gancho o anzuelo, como un pendrive infectado abandonado, para tentar a la víctima." },
    { id: 10, content: 'Dejar un anzuelo físico o digital (como un USB infectado).', match: 'Baiting', type: 'desc', desc: "" },
    
    { id: 11, content: 'Shoulder Surfing', match: 'Mirar físicamente por encima del hombro para espiar pantallas.', type: 'concept', desc: "Shoulder Surfing: Fisgar físicamente por encima del hombro para ver contraseñas o PINes." },
    { id: 12, content: 'Mirar físicamente por encima del hombro para espiar pantallas.', match: 'Shoulder Surfing', type: 'desc', desc: "" },
    
    { id: 13, content: 'Ataques a Cookies', match: 'Robo de tokens de sesión para suplantar la identidad web.', type: 'concept', desc: "Ataques a Cookies: Secuestro de identificadores de sesión para entrar en cuentas sin contraseña." },
    { id: 14, content: 'Robo de tokens de sesión para suplantar la identidad web.', match: 'Ataques a Cookies', type: 'desc', desc: "" },
    
    { id: 15, content: 'Man in the middle', match: 'Interceptar secretamente la comunicación entre dos partes.', type: 'concept', desc: "Man in the middle: Interceptación y posible alteración de los datos que viajan por la red." },
    { id: 16, content: 'Interceptar secretamente la comunicación entre dos partes.', match: 'Man in the middle', type: 'desc', desc: "" },
    
    { id: 17, content: 'Stealers', match: 'Malware especializado en robar contraseñas guardadas.', type: 'concept', desc: "Stealers: Software malicioso que extrae credenciales y tarjetas guardadas en el navegador." },
    { id: 18, content: 'Malware especializado en robar contraseñas guardadas.', match: 'Stealers', type: 'desc', desc: "" },
    
    { id: 19, content: 'Keyloggers', match: 'Software que registra de forma oculta cada tecla pulsada.', type: 'concept', desc: "Keyloggers: Malware que graba las pulsaciones del teclado para capturar contraseñas." },
    { id: 20, content: 'Software que registra de forma oculta cada tecla pulsada.', match: 'Keyloggers', type: 'desc', desc: "" }
].sort(() => Math.random() - 0.5);

function escapeHTML(str) {
    return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

let teams = [
    { id: 0, name: "Equipo Rojo", score: 0, jokers: 3, color: "#ff4d4d" },
    { id: 1, name: "Equipo Azul", score: 0, jokers: 3, color: "#007acc" },
    { id: 2, name: "Equipo Verde", score: 0, jokers: 3, color: "#4caf50" }
];

let turn = 0;
let flippedCards = [];
let matchedIds = [];
let lockBoard = false;

function initGame() {
    renderTeams();
    renderBoard();
    updateTurnUI();
}

function renderTeams() {
    const container = document.getElementById('teams-container');
    container.innerHTML = teams.map(team => `
        <div class="team-box ${turn === team.id ? 'active' : ''}">
            <h3>${team.name}</h3>
            <p class="score">${team.score} pts</p>
            <p class="jokers">${"🃏".repeat(team.jokers)}</p>
            ${turn !== team.id ? `
                <button class="attack-btn" onclick="attack(${team.id})" ${teams[turn].jokers === 0 ? 'disabled' : ''}>
                    Atacar (-10)
                </button>` : ''}
        </div>
    `).join('');
}

function renderBoard() {
    const board = document.getElementById('game-board');
    board.innerHTML = cardsData.map((card, index) => `
        <div class="card" id="card-${index}" onclick="flipCard(${index})">
            <div class="card-front">?</div>
            <div class="card-back ${card.type}">${escapeHTML(card.content)}</div>
        </div>
    `).join('');
}

function updateTurnUI() {
    const indicator = document.getElementById('turn-indicator');
    const team = teams[turn];
    indicator.innerText = `Turno de: ${team.name}`;
    indicator.style.backgroundColor = team.color;
    indicator.style.boxShadow = `0 0 25px ${team.color}66`;
    indicator.style.transform = "scale(1.1)";
    setTimeout(() => indicator.style.transform = "scale(1)", 200);
}

window.flipCard = function(index) {
    if (lockBoard || flippedCards.includes(index) || matchedIds.includes(cardsData[index].id)) return;

    document.getElementById(`card-${index}`).classList.add('flipped');
    flippedCards.push(index);

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    lockBoard = true;
    const [idx1, idx2] = flippedCards;
    const c1 = cardsData[idx1];
    const c2 = cardsData[idx2];

    const isMatch = (c1.match === c2.content || c2.match === c1.content);

    if (isMatch) {
        setTimeout(() => {
            matchedIds.push(c1.id, c2.id);
            document.getElementById(`card-${idx1}`).classList.add('matched');
            document.getElementById(`card-${idx2}`).classList.add('matched');
            teams[turn].score += 15;

            if (matchedIds.length === cardsData.length) {
                handleVictory();
            } else {
                // Locución explicativa del concepto emparejado
                speak(c1.desc || c2.desc);
            }
            
            finalizeTurn(false);
        }, 800);
    } else {
        playErrorSound();
        setTimeout(() => {
            document.getElementById(`card-${idx1}`).classList.remove('flipped');
            document.getElementById(`card-${idx2}`).classList.remove('flipped');
            turn = (turn + 1) % 3;
            finalizeTurn(true);
        }, 1500);
    }
}

function finalizeTurn(shouldUpdateUI) {
    flippedCards = [];
    lockBoard = false;
    renderTeams();
    updateTurnUI();
}

window.attack = function(targetId) {
    if (teams[turn].jokers > 0) {
        teams[turn].jokers--;
        teams[targetId].score = Math.max(0, teams[targetId].score - 10);
        renderTeams();
    }
}

function handleVictory() {
    const winner = [...teams].sort((a, b) => b.score - a.score)[0];
    playWinSound();
    setTimeout(() => {
        speak(`¡Felicidades! El juego ha terminado. La victoria es para el ${winner.name} con ${winner.score} puntos. ¡Gran trabajo protegiendo la red!`);
        const indicator = document.getElementById('turn-indicator');
        indicator.innerText = `¡GANADOR: ${winner.name.toUpperCase()}!`;
        indicator.style.backgroundColor = winner.color;
        indicator.style.boxShadow = `0 0 50px ${winner.color}`;
    }, 500);
}

function playErrorSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
}

function playWinSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    [261, 329, 392, 523].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.setValueAtTime(f, audioCtx.currentTime + (i * 0.1));
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime + (i * 0.1));
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + (i * 0.1));
        osc.stop(audioCtx.currentTime + (i * 0.1) + 0.3);
    });
}

function speak(text) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
}

initGame();