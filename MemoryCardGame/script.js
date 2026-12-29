let logos = [
    "images/bmw.png",
    "images/audi.png",
    "images/vw.png",
    "images/ford.png",
    "images/fiat.png",
    "images/toyota.png",
    "images/honda.png",
    "images/kia.png",
    "images/nissan.png",
    "images/mazda.png",
    "images/volvo.png",
    "images/tesla.png",
    "images/hyundai.png",
    "images/mini.png",
    "images/opel.png",
    "images/renault.png",
    "images/peugeot.png",
    "images/skoda.png"
];

let boardRules = {
    3: { shuffleLimit: 4, wrongLimit: 12 },
    4: { shuffleLimit: 7, wrongLimit: 20 },
    5: { shuffleLimit: 9, wrongLimit: 35 },
    6: { shuffleLimit: 12, wrongLimit: 70 }
};

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let gameOver = false;
let moves = 0;
let matchedCount = 0;
let wrongMoves = 0;
let repeatedWrong = 0;
let seconds = 0;
let timer = null;
let confettiAnimation = null;
let confettiTimeout = null;
let pendingTimeouts = [];
let boardSize = 4;

let gameBoard = document.getElementById("gameBoard");
let movesText = document.getElementById("moves");
let wrongMovesText = document.getElementById("wrongMoves");
let timeText = document.getElementById("time");
let sizeText = document.getElementById("sizeText");
let message = document.getElementById("message");
let restartBtn = document.getElementById("restartBtn");
let startGameBtn = document.getElementById("startGameBtn");
let backSettingsBtn = document.getElementById("backSettingsBtn");
let authScreen = document.getElementById("authScreen");
let settingsScreen = document.getElementById("settingsScreen");
let gameScreen = document.getElementById("gameScreen");

let boardSizeInput = document.getElementById("boardSize");
let shuffleRuleText = document.getElementById("shuffleRuleText");
let wrongRuleText = document.getElementById("wrongRuleText");
let jokerInfo = document.getElementById("jokerInfo");

let loginPanel = document.getElementById("loginPanel");
let registerPanel = document.getElementById("registerPanel");
let loginUsernameInput = document.getElementById("loginUsernameInput");
let loginPasswordInput = document.getElementById("loginPasswordInput");
let registerUsernameInput = document.getElementById("registerUsernameInput");
let registerPasswordInput = document.getElementById("registerPasswordInput");
let registerPasswordAgainInput = document.getElementById("registerPasswordAgainInput");
let registerBtn = document.getElementById("registerBtn");
let loginBtn = document.getElementById("loginBtn");
let showRegisterBtn = document.getElementById("showRegisterBtn");
let showLoginBtn = document.getElementById("showLoginBtn");
let logoutBtn = document.getElementById("logoutBtn");
let authMessage = document.getElementById("authMessage");
let registerMessage = document.getElementById("registerMessage");
let userBox = document.getElementById("userBox");
let activeUserText = document.getElementById("activeUser");

let leaderboardSize = document.getElementById("leaderboardSize");
let leaderboardList = document.getElementById("leaderboardList");

function getUsers() {
    return JSON.parse(localStorage.getItem("mcgUsers")) || [];
}

function saveUsers(users) {
    localStorage.setItem("mcgUsers", JSON.stringify(users));
}

function getCurrentUser() {
    return localStorage.getItem("mcgCurrentUser");
}

function setAuthMessage(text) {
    authMessage.textContent = text;
}

function setRegisterMessage(text) {
    registerMessage.textContent = text;
}

function showLoginForm(messageText = "") {
    loginPanel.classList.remove("hidden");
    registerPanel.classList.add("hidden");
    setAuthMessage(messageText);
    setRegisterMessage("");
}

function showRegisterForm() {
    registerPanel.classList.remove("hidden");
    loginPanel.classList.add("hidden");
    setAuthMessage("");
    setRegisterMessage("");
}

function registerUser() {
    let username = registerUsernameInput.value.trim();
    let password = registerPasswordInput.value.trim();
    let passwordAgain = registerPasswordAgainInput.value.trim();

    if (username.length < 3 || password.length < 3) {
        setRegisterMessage("Kullanıcı adı ve şifre en az 3 karakter olmalı.");
        return;
    }

    if (password !== passwordAgain) {
        setRegisterMessage("Şifreler aynı olmalı.");
        return;
    }

    let users = getUsers();
    let exists = users.some(function (user) {
        return user.username.toLowerCase() === username.toLowerCase();
    });

    if (exists) {
        setRegisterMessage("Bu kullanıcı adı zaten kayıtlı.");
        return;
    }

    users.push({ username: username, password: password });
    saveUsers(users);

    registerUsernameInput.value = "";
    registerPasswordInput.value = "";
    registerPasswordAgainInput.value = "";
    loginUsernameInput.value = username;
    loginPasswordInput.value = "";
    showLoginForm("Kayıt başarılı. Şimdi şifrenle giriş yapabilirsin.");
}

function loginUser() {
    let username = loginUsernameInput.value.trim();
    let password = loginPasswordInput.value.trim();
    let users = getUsers();

    if (username === "" || password === "") {
        setAuthMessage("Kullanıcı adı ve şifre giriniz.");
        return;
    }

    let foundUser = users.find(function (user) {
        return user.username === username && user.password === password;
    });

    if (!foundUser) {
        setAuthMessage("Kullanıcı adı veya şifre hatalı. Üye değilsen Kayıt Ol butonunu kullan.");
        return;
    }

    localStorage.setItem("mcgCurrentUser", foundUser.username);
    loginUsernameInput.value = "";
    loginPasswordInput.value = "";
    updateAuthUI();
    setAuthMessage("Giriş başarılı.");
}

function logoutUser() {
    clearInterval(timer);
    cancelPending();
    stopConfetti();
    localStorage.removeItem("mcgCurrentUser");
    updateAuthUI();
    setAuthMessage("Çıkış yapıldı.");
}

function updateAuthUI() {
    let currentUser = getCurrentUser();

    if (currentUser) {
        activeUserText.textContent = currentUser;
        showScreen("settings");
    } else {
        activeUserText.textContent = "-";
        showScreen("auth");
        showLoginForm();
    }
}


let defaultLeaderboards = {
    3: [
        { username: "BlazeFangX", moves: 8, seconds: 24, date: "31.05.2026" },
        { username: "NovaRaptor", moves: 9, seconds: 27, date: "31.05.2026" },
        { username: "PixelWarden", moves: 10, seconds: 31, date: "31.05.2026" },
        { username: "GhostDrift", moves: 11, seconds: 34, date: "31.05.2026" },
        { username: "CyberKoala", moves: 12, seconds: 38, date: "31.05.2026" },
        { username: "FrostByte99", moves: 13, seconds: 41, date: "31.05.2026" },
        { username: "TurboMantis", moves: 14, seconds: 46, date: "31.05.2026" },
        { username: "ShadowPanda", moves: 15, seconds: 50, date: "31.05.2026" },
        { username: "NeonBadger", moves: 16, seconds: 55, date: "31.05.2026" },
        { username: "LaserOtter", moves: 17, seconds: 59, date: "31.05.2026" }
    ],
    4: [
        { username: "VortexKnight", moves: 18, seconds: 48, date: "31.05.2026" },
        { username: "StormLynx", moves: 20, seconds: 53, date: "31.05.2026" },
        { username: "RogueFalcon", moves: 22, seconds: 61, date: "31.05.2026" },
        { username: "ByteDragon", moves: 24, seconds: 68, date: "31.05.2026" },
        { username: "TurboWolf", moves: 26, seconds: 73, date: "31.05.2026" },
        { username: "NightCobra", moves: 28, seconds: 81, date: "31.05.2026" },
        { username: "QuantumYak", moves: 30, seconds: 89, date: "31.05.2026" },
        { username: "ArcadeViper", moves: 32, seconds: 96, date: "31.05.2026" },
        { username: "FlameGecko", moves: 34, seconds: 104, date: "31.05.2026" },
        { username: "MegaFerret", moves: 36, seconds: 112, date: "31.05.2026" }
    ],
    5: [
        { username: "CosmicRhino", moves: 34, seconds: 92, date: "31.05.2026" },
        { username: "IronSloth", moves: 36, seconds: 99, date: "31.05.2026" },
        { username: "PhantomRex", moves: 38, seconds: 108, date: "31.05.2026" },
        { username: "GlitchTiger", moves: 40, seconds: 116, date: "31.05.2026" },
        { username: "RocketMoose", moves: 42, seconds: 125, date: "31.05.2026" },
        { username: "ZeroNarwhal", moves: 44, seconds: 133, date: "31.05.2026" },
        { username: "SolarBandit", moves: 46, seconds: 142, date: "31.05.2026" },
        { username: "HyperToad", moves: 48, seconds: 151, date: "31.05.2026" },
        { username: "ChromeEagle", moves: 50, seconds: 160, date: "31.05.2026" },
        { username: "VenomMuffin", moves: 52, seconds: 171, date: "31.05.2026" }
    ],
    6: [
        { username: "TitanPenguin", moves: 54, seconds: 155, date: "31.05.2026" },
        { username: "MysticGorilla", moves: 58, seconds: 166, date: "31.05.2026" },
        { username: "RapidKraken", moves: 62, seconds: 178, date: "31.05.2026" },
        { username: "PixelHydra", moves: 66, seconds: 191, date: "31.05.2026" },
        { username: "NinjaWalrus", moves: 70, seconds: 205, date: "31.05.2026" },
        { username: "CrimsonLlama", moves: 74, seconds: 219, date: "31.05.2026" },
        { username: "OmegaPossum", moves: 78, seconds: 234, date: "31.05.2026" },
        { username: "PlasmaKoala", moves: 82, seconds: 249, date: "31.05.2026" },
        { username: "JadeWombat", moves: 86, seconds: 265, date: "31.05.2026" },
        { username: "EchoBuffalo", moves: 90, seconds: 282, date: "31.05.2026" }
    ]
};

function seedLeaderboards() {
    Object.keys(defaultLeaderboards).forEach(function (size) {
        if (!localStorage.getItem("leaderboard_" + size)) {
            localStorage.setItem("leaderboard_" + size, JSON.stringify(defaultLeaderboards[size]));
        }
    });
}

function showScreen(screenName) {
    authScreen.classList.toggle("hidden", screenName !== "auth");
    settingsScreen.classList.toggle("hidden", screenName !== "settings");
    gameScreen.classList.toggle("hidden", screenName !== "game");
}

function openSettingsScreen() {
    clearInterval(timer);
    cancelPending();
    stopConfetti();
    message.textContent = "";
    showScreen("settings");
}

function getLeaderboard(size) {
    return JSON.parse(localStorage.getItem("leaderboard_" + size)) || [];
}

function saveLeaderboard(size, records) {
    localStorage.setItem("leaderboard_" + size, JSON.stringify(records));
}

function addLeaderboardRecord() {
    let currentUser = getCurrentUser();

    if (!currentUser) {
        return;
    }

    let records = getLeaderboard(boardSize);
    records.push({
        username: currentUser,
        moves: moves,
        seconds: seconds,
        date: new Date().toLocaleDateString("tr-TR")
    });

    records.sort(function (a, b) {
        if (a.moves === b.moves) {
            return a.seconds - b.seconds;
        }
        return a.moves - b.moves;
    });

    records = records.slice(0, 10);
    saveLeaderboard(boardSize, records);
    leaderboardSize.value = String(boardSize);
    renderLeaderboard();
}

function renderLeaderboard() {
    let size = Number(leaderboardSize.value);
    let records = getLeaderboard(size);
    leaderboardList.innerHTML = "";

    if (records.length === 0) {
        let emptyItem = document.createElement("li");
        emptyItem.textContent = "Bu boyut için henüz skor yok.";
        leaderboardList.appendChild(emptyItem);
        return;
    }

    records.forEach(function (record, index) {
        let item = document.createElement("li");
        let medal = "";
        let rankClass = "";

        if (index === 0) {
            medal = "🏆";
            rankClass = "gold";
        } else if (index === 1) {
            medal = "🥈";
            rankClass = "silver";
        } else if (index === 2) {
            medal = "🥉";
            rankClass = "bronze";
        }

        if (rankClass !== "") {
            item.classList.add(rankClass);
        }

        item.innerHTML = `
            <span class="rank-name"></span>
            <span>${record.moves} hamle | ${record.seconds} sn</span>
        `;

        // Kullanıcı adı HTML olarak yorumlanmasın diye metin olarak yazılır.
        item.querySelector(".rank-name").textContent = `${index + 1}. ${medal} ${record.username}`;

        leaderboardList.appendChild(item);
    });
}

function updateRuleTexts() {
    let selectedSize = Number(boardSizeInput.value);
    let selectedRule = boardRules[selectedSize];

    shuffleRuleText.textContent = selectedRule.shuffleLimit;
    wrongRuleText.textContent = selectedRule.wrongLimit;
    jokerInfo.classList.toggle("hidden", selectedSize !== 3);
}

// Kart kapatma, karıştırma ve kaybetme gecikmeli çalışır. Oyun yeniden başlarsa
// bekleyenler iptal edilir, yoksa eski oyunun işi yeni oyuna karışır.
function runLater(action, delay) {
    pendingTimeouts.push(setTimeout(action, delay));
}

function cancelPending() {
    pendingTimeouts.forEach(clearTimeout);
    pendingTimeouts = [];
}

function shuffleArray(items) {
    for (let i = items.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
}

function prepareCards() {
    cards = [];

    let totalCards = boardSize * boardSize;
    let pairCount = Math.floor(totalCards / 2);
    let selectedLogos = logos.slice(0, pairCount);

    selectedLogos.forEach(function (logo, index) {
        cards.push({ id: index + "-a", value: logo, type: "normal" });
        cards.push({ id: index + "-b", value: logo, type: "normal" });
    });

    if (totalCards % 2 === 1) {
        cards.push({ id: "joker", value: "joker", type: "joker" });
    }
}

function createBoard() {
    if (!getCurrentUser()) {
        setAuthMessage("Oyuna başlamak için önce giriş yapmalısınız.");
        showScreen("auth");
        return;
    }

    showScreen("game");
    boardSize = Number(boardSizeInput.value);
    let rules = boardRules[boardSize];

    gameBoard.innerHTML = "";
    message.textContent = "";

    moves = 0;
    matchedCount = 0;
    wrongMoves = 0;
    repeatedWrong = 0;
    seconds = 0;
    gameOver = false;
    firstCard = null;
    secondCard = null;
    lockBoard = false;

    movesText.textContent = moves;
    wrongMovesText.textContent = wrongMoves;
    timeText.textContent = seconds;
    sizeText.textContent = boardSize + "x" + boardSize;

    clearInterval(timer);
    cancelPending();
    stopConfetti();
    updateRuleTexts();

    prepareCards();
    shuffleArray(cards);

    gameBoard.style.gridTemplateColumns = "repeat(" + boardSize + ", var(--card-size))";

    timer = setInterval(function () {
        seconds++;
        timeText.textContent = seconds;
    }, 1000);

    cards.forEach(function (cardData) {
        let card = document.createElement("div");
        card.classList.add("card");
        card.dataset.value = cardData.value;
        card.dataset.type = cardData.type;

        let backContent = cardData.type === "joker"
            ? `<span class="joker">⭐</span>`
            : `<img src="${cardData.value}" alt="Car Logo">`;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">?</div>
                <div class="card-back">${backContent}</div>
            </div>
        `;

        card.addEventListener("click", function () {
            flipCard(card);
        });

        gameBoard.appendChild(card);
    });
}

function flipCard(card) {
    if (lockBoard || gameOver) return;
    if (card === firstCard) return;
    if (card.classList.contains("matched")) return;

    card.classList.add("open");

    if (card.dataset.type === "joker") {
        card.classList.add("matched");
        matchedCount++;
        checkWin();
        return;
    }

    if (firstCard === null) {
        firstCard = card;
        return;
    }

    secondCard = card;
    moves++;
    movesText.textContent = moves;

    checkMatch();
}

function checkMatch() {
    if (firstCard.dataset.value === secondCard.dataset.value) {
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        matchedCount += 2;
        repeatedWrong = 0;
        resetCards();
        checkWin();
    } else {
        lockBoard = true;
        wrongMoves++;
        repeatedWrong++;
        wrongMovesText.textContent = wrongMoves;

        if (wrongMoves >= boardRules[boardSize].wrongLimit) {
            runLater(endGameAsLost, 650);
            return;
        }

        runLater(function () {
            firstCard.classList.remove("open");
            secondCard.classList.remove("open");
            resetCards();

            if (repeatedWrong >= boardRules[boardSize].shuffleLimit && !gameOver) {
                shuffleBoard();
            }
        }, 800);
    }
}

function checkWin() {
    if (matchedCount === cards.length) {
        gameOver = true;
        lockBoard = true;
        clearInterval(timer);
        addLeaderboardRecord();
        message.textContent = "Tebrikler! Oyunu " + moves + " hamlede kazandınız. Süre: " + seconds + " sn";
        startConfetti();
    }
}

function endGameAsLost() {
    gameOver = true;
    lockBoard = true;
    clearInterval(timer);

    if (firstCard) firstCard.classList.remove("open");
    if (secondCard) secondCard.classList.remove("open");

    message.textContent = "Oyunu kaybettiniz! " + boardRules[boardSize].wrongLimit + " yanlış hamle sınırına ulaştınız.";
}

function shuffleBoard() {
    lockBoard = true;
    repeatedWrong = 0;
    message.textContent = "Kartlar karıştırıldı!";

    let unmatchedCards = Array.from(document.querySelectorAll(".card:not(.matched)"));

    unmatchedCards.forEach(function (card) {
        card.style.transition = "transform 0.6s ease, opacity 0.6s ease";
        card.style.transform = "scale(0.72) rotate(360deg)";
        card.style.opacity = "0";
    });

    runLater(function () {
        let remainingData = unmatchedCards.map(function (card) {
            return {
                value: card.dataset.value,
                type: card.dataset.type,
                html: card.querySelector(".card-back").innerHTML
            };
        });

        shuffleArray(remainingData);

        unmatchedCards.forEach(function (card, index) {
            card.dataset.value = remainingData[index].value;
            card.dataset.type = remainingData[index].type;
            card.querySelector(".card-back").innerHTML = remainingData[index].html;
            card.classList.remove("open");
            card.style.transform = "scale(1)";
            card.style.opacity = "1";
        });

        message.textContent = "";
        lockBoard = false;
    }, 700);
}

function resetCards() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

function startConfetti() {
    let canvas = document.getElementById("confettiCanvas");
    let ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let colors = ["#00f5ff", "#ff00d4", "#ffeb7a", "#23ffb6", "#ffffff"];
    let confetti = [];

    for (let i = 0; i < 180; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 8 + 4,
            speed: Math.random() * 4 + 2,
            angle: Math.random() * 360,
            rotation: Math.random() * 0.2
        });
    }

    function drawConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confetti.forEach(function (piece) {
            ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
            ctx.save();
            ctx.translate(piece.x, piece.y);
            ctx.rotate(piece.angle);
            ctx.fillRect(0, 0, piece.size, piece.size);
            ctx.restore();

            piece.y += piece.speed;
            piece.angle += piece.rotation;

            if (piece.y > canvas.height) {
                piece.y = -20;
                piece.x = Math.random() * canvas.width;
            }
        });

        confettiAnimation = requestAnimationFrame(drawConfetti);
    }

    drawConfetti();

    confettiTimeout = setTimeout(stopConfetti, 4000);
}

function stopConfetti() {
    let canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;

    let ctx = canvas.getContext("2d");
    clearTimeout(confettiTimeout);
    cancelAnimationFrame(confettiAnimation);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

registerBtn.addEventListener("click", registerUser);
loginBtn.addEventListener("click", loginUser);
showRegisterBtn.addEventListener("click", showRegisterForm);
showLoginBtn.addEventListener("click", function () {
    showLoginForm();
});
logoutBtn.addEventListener("click", logoutUser);
restartBtn.addEventListener("click", createBoard);
startGameBtn.addEventListener("click", createBoard);
backSettingsBtn.addEventListener("click", openSettingsScreen);
boardSizeInput.addEventListener("change", updateRuleTexts);
leaderboardSize.addEventListener("change", renderLeaderboard);

seedLeaderboards();
updateAuthUI();
updateRuleTexts();
renderLeaderboard();

