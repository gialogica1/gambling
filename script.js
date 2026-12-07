// ==========================================
// STUDENT NIGHT MARKET
// JavaScript - hlavní logika aplikace
// ==========================================


// 1. PRVKY HTML

const studentForm = document.getElementById("studentForm");
const studentInput = document.getElementById("studentInput");
const studentList = document.getElementById("studentList");

const studentCount = document.getElementById("studentCount");
const historyList = document.getElementById("historyList");

const drawButton = document.getElementById("drawBtn");
const drawInfo = document.getElementById("drawInfo");

const winnerName = document.getElementById("winnerName");
const winnerSubtitle = document.getElementById("winnerSubtitle");

const removeWinnerButton =
    document.getElementById("removeWinnerBtn");

const marketSection =
    document.querySelector(".market-section");

const cards =
    document.querySelectorAll(".market-card");

const openedCount =
    document.getElementById("openedCount");

const toast =
    document.getElementById("toast");


// 2. PROMĚNNÉ

// Seznam studentů.
let students = loadData("nightMarket_students", []);

// Historie losování.
let history = loadData("nightMarket_history", []);

// Výsledky jednotlivých karet.
let cardResults = loadData(
    "nightMarket_cards",
    [null, null, null, null, null, null]
);

// Poslední vylosovaný student.
let lastWinner = loadData("nightMarket_lastWinner", null);

// Kontrola, jestli právě probíhá losování.
let isDrawing = false;

// Nastavení délky animace.
let animationDuration = 900;

// Časovač oznámení.
let toastTimer;


// 3. LOCALSTORAGE

// Načtení uložených dat.
function loadData(key, defaultValue) {

    try {

        const data = localStorage.getItem(key);

        return data ? JSON.parse(data) : defaultValue;

    } catch (error) {

        return defaultValue;

    }

}


// Uložení všech dat.
function saveData() {

    localStorage.setItem(
        "nightMarket_students",
        JSON.stringify(students)
    );

    localStorage.setItem(
        "nightMarket_history",
        JSON.stringify(history)
    );

    localStorage.setItem(
        "nightMarket_cards",
        JSON.stringify(cardResults)
    );

    localStorage.setItem(
        "nightMarket_lastWinner",
        JSON.stringify(lastWinner)
    );

}


// 4. OZNÁMENÍ

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// 5. PŘIDÁNÍ STUDENTA

function addStudent(name) {

    const cleanName = name.trim();

    // Prázdné jméno nepřidáme.
    if (cleanName === "") {

        return false;

    }

    // Kontrola duplicitních jmen.
    const exists = students.some(student =>

        student.toLocaleLowerCase("cs") ===
        cleanName.toLocaleLowerCase("cs")

    );

    if (exists) {

        showToast("Tento student už v seznamu existuje!");

        return false;

    }

    students.push(cleanName);

    saveData();

    renderStudents();

    return true;

}


// Přidání studenta přes formulář.
studentForm.addEventListener("submit", event => {

    event.preventDefault();

    if (addStudent(studentInput.value)) {

        studentInput.value = "";

        studentInput.focus();

        showToast("Student byl přidán.");

    }

});


// 6. VYKRESLENÍ STUDENTŮ

function renderStudents() {

    studentList.innerHTML = "";

    if (students.length === 0) {

        const empty = document.createElement("li");

        empty.className = "empty-message";

        empty.textContent = "Zatím žádní studenti.";

        studentList.appendChild(empty);

    }

    students.forEach((student, index) => {

        const item = document.createElement("li");

        const name = document.createElement("span");

        name.textContent = student;

        const removeButton = document.createElement("button");

        removeButton.className = "remove-student";

        removeButton.type = "button";

        removeButton.textContent = "×";

        removeButton.setAttribute(
            "aria-label",
            "Odebrat " + student
        );

        removeButton.addEventListener("click", () => {

            removeStudent(index);

        });

        item.append(name, removeButton);

        studentList.appendChild(item);

    });

    studentCount.textContent = students.length;

    updateDrawButton();

}


// 7. ODEBRÁNÍ STUDENTA

function removeStudent(index) {

    const name = students[index];

    students.splice(index, 1);

    saveData();

    renderStudents();

    showToast("Odebrán student: " + name);

}


// 8. HROMADNÉ VLOŽENÍ STUDENTŮ

document.getElementById("bulkAddBtn").addEventListener("click", () => {

    const text = document.getElementById("bulkInput").value;

    // Rozdělení textu podle jednotlivých řádků.
    const names = text.split(/\r?\n/);

    let added = 0;

    names.forEach(name => {

        if (addStudent(name)) {

            added++;

        }

    });

    document.getElementById("bulkInput").value = "";

    showToast("Přidáno studentů: " + added);

});


// 9. UKÁZKOVÁ JMÉNA

document.getElementById("sampleBtn").addEventListener("click", () => {

    const sampleNames = [
        "Alex Johnson",
        "Sarah Miller",
        "Daniel Smith",
        "Emily Wilson",
        "Lucas Brown",
        "Olivia Davis",
        "Noah Taylor",
        "Sophie Martin"
    ];

    let added = 0;

    sampleNames.forEach(name => {

        if (addStudent(name)) {

            added++;

        }

    });

    showToast("Přidána ukázková jména: " + added);

});


// 10. SMAZÁNÍ VŠECH STUDENTŮ

document.getElementById("clearStudentsBtn").addEventListener("click", () => {

    if (students.length === 0) {

        showToast("Seznam už je prázdný.");

        return;

    }

    if (!confirm("Opravdu chceš odebrat všechny studenty?")) {

        return;

    }

    students = [];

    saveData();

    renderStudents();

    showToast("Všichni studenti byli odebráni.");

});


// 11. VYKRESLENÍ HISTORIE

function renderHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        const empty = document.createElement("li");

        empty.className = "empty-message";

        empty.textContent = "Zatím nebyl nikdo vylosován.";

        historyList.appendChild(empty);

        return;

    }

    history.forEach((record, index) => {

        const item = document.createElement("li");

        const name = document.createElement("span");

        name.textContent =
            (history.length - index) + ". " + record.name;

        const time = document.createElement("span");

        time.className = "history-time";

        time.textContent = record.time;

        item.append(name, time);

        historyList.appendChild(item);

    });

}


// 12. VYKRESLENÍ KARET

function renderCards() {

    cards.forEach((card, index) => {

        const result = cardResults[index];

        card.classList.toggle("revealed", result !== null);

        const nameElement =
            card.querySelector(".card-winner");

        if (result !== null) {

            nameElement.textContent = result;

            card.setAttribute(
                "aria-label",
                "Odhalená karta " + (index + 1) + ": " + result
            );

        } else {

            nameElement.textContent = "";

            card.setAttribute(
                "aria-label",
                "Tajná karta " + (index + 1)
            );

        }

    });

    const opened = cardResults.filter(
        result => result !== null
    ).length;

    openedCount.textContent = opened;

}


// 13. AKTUALIZACE TLAČÍTKA LOSOVÁNÍ

function updateDrawButton() {

    drawButton.disabled =
        students.length === 0 || isDrawing;

}


// 14. ZVUKOVÝ EFEKT

function playSound(frequency = 500) {

    if (!document.getElementById("soundToggle").checked) {

        return;

    }

    try {

        const audio = new AudioContext();

        const oscillator = audio.createOscillator();

        const volume = audio.createGain();

        oscillator.type = "sine";

        oscillator.frequency.value = frequency;

        volume.gain.setValueAtTime(
            0.08,
            audio.currentTime
        );

        volume.gain.exponentialRampToValueAtTime(
            0.001,
            audio.currentTime + 0.2
        );

        oscillator.connect(volume);

        volume.connect(audio.destination);

        oscillator.start();

        oscillator.stop(audio.currentTime + 0.2);

        oscillator.onended = () => audio.close();

    } catch (error) {

        console.log("Zvuk není dostupný.");

    }

}


// 15. VÝBĚR NÁHODNÉ KARTY

function getNextCard(requestedIndex = null) {

    // Pokud byly všechny karty otevřené,
    // připravíme novou sadu šesti karet.

    if (cardResults.every(result => result !== null)) {

        cardResults = [null, null, null, null, null, null];

        renderCards();

        saveData();

        showToast("Nová sada karet je připravena!");

    }

    // Pokud uživatel klikl na konkrétní kartu.
    if (requestedIndex !== null) {

        if (cardResults[requestedIndex] === null) {

            return requestedIndex;

        }

    }

    // Najdeme všechny ještě neotevřené karty.
    const availableCards = [];

    cardResults.forEach((result, index) => {

        if (result === null) {

            availableCards.push(index);

        }

    });

    // Náhodně vybereme jednu z nich.
    const randomIndex = Math.floor(
        Math.random() * availableCards.length
    );

    return availableCards[randomIndex];

}


// 16. LOSOVÁNÍ STUDENTA

function drawStudent(requestedIndex = null) {

    if (isDrawing) {

        return;

    }

    if (students.length === 0) {

        showToast("Nejdříve přidej nějaké studenty!");

        return;

    }

    // Najdeme kartu, kterou odhalíme.
    const cardIndex = getNextCard(requestedIndex);

    // Zkontrolujeme, že karta existuje.
    if (cardIndex === undefined) {

        return;

    }

    isDrawing = true;

    updateDrawButton();

    marketSection.classList.add("drawing");

    drawInfo.textContent = "GENERATING YOUR DESTINY...";

    winnerName.textContent = "???";

    winnerSubtitle.textContent = "WAIT FOR THE REVEAL.";

    playSound(350);

    // Během animace měníme jména.
    let counter = 0;

    const animation = setInterval(() => {

        const randomStudent = students[
            Math.floor(Math.random() * students.length)
        ];

        winnerName.textContent = randomStudent;

        winnerName.classList.remove("changed");

        void winnerName.offsetWidth;

        winnerName.classList.add("changed");

        counter++;

        if (counter >= 5) {

            clearInterval(animation);

            finishDrawing(cardIndex);

        }

    }, 130);

}


// 17. DOKONČENÍ LOSOVÁNÍ

function finishDrawing(cardIndex) {

    // Vybereme skutečného vítěze.
    const randomIndex = Math.floor(
        Math.random() * students.length
    );

    const winner = students[randomIndex];

    const now = new Date();

    const dateTime =
        now.toLocaleDateString("cs-CZ") + " " +
        now.toLocaleTimeString("cs-CZ", {
            hour: "2-digit",
            minute: "2-digit"
        });

    // Uložíme vítěze do konkrétní karty.
    cardResults[cardIndex] = winner;

    // Uložíme posledního vítěze.
    lastWinner = winner;

    // Přidáme vítěze do historie.
    history.unshift({

        name: winner,

        time: dateTime

    });

    // Historie bude mít maximálně 100 záznamů.
    history = history.slice(0, 100);

    // Zobrazíme výsledek.
    winnerName.textContent = winner;

    winnerSubtitle.textContent =
        "YOUR DESTINY HAS BEEN REVEALED.";

    drawInfo.textContent =
        "CARD " + (cardIndex + 1) + " SUCCESSFULLY REVEALED.";

    // Animace karty.
    const card = cards[cardIndex];

    card.classList.add("revealing");

    card.classList.add("revealed");

    card.querySelector(".card-winner").textContent = winner;

    setTimeout(() => {

        card.classList.remove("revealing");

    }, 850);

    // Animace vítězného jména.
    winnerName.classList.remove("changed");

    void winnerName.offsetWidth;

    winnerName.classList.add("changed");

    // Aktualizujeme zbytek aplikace.
    isDrawing = false;

    marketSection.classList.remove("drawing");

    renderCards();

    renderHistory();

    saveData();

    updateDrawButton();

    removeWinnerButton.disabled = false;

    playSound(850);

    showToast("Vylosován student: " + winner);

}


// 18. KLIKNUTÍ NA KARTU

cards.forEach((card, index) => {

    card.addEventListener("click", () => {

        if (cardResults[index] !== null) {

            showToast("Tato karta už byla odhalena.");

            return;

        }

        drawStudent(index);

    });

});


// 19. HLAVNÍ TLAČÍTKO LOSOVÁNÍ

drawButton.addEventListener("click", () => {

    drawStudent();

});


// 20. VYŘAZENÍ VYLOSOVANÉHO STUDENTA

removeWinnerButton.addEventListener("click", () => {

    if (!lastWinner) {

        return;

    }

    const index = students.findIndex(student =>

        student.toLocaleLowerCase("cs") ===
        lastWinner.toLocaleLowerCase("cs")

    );

    if (index === -1) {

        showToast("Student už v seznamu není.");

    } else {

        students.splice(index, 1);

        showToast(
            lastWinner + " byl odebrán z dalších losování."
        );

    }

    lastWinner = null;

    removeWinnerButton.disabled = true;

    saveData();

    renderStudents();

});


// 21. VYMAZÁNÍ HISTORIE

document.getElementById("resetHistoryBtn").addEventListener("click", () => {

    if (!confirm("Opravdu chceš vymazat celou historii?")) {

        return;

    }

    history = [];

    saveData();

    renderHistory();

    showToast("Historie byla vymazána.");

});


// 22. RESETOVÁNÍ CELÉ APLIKACE

document.getElementById("resetAllBtn").addEventListener("click", () => {

    if (!confirm("Opravdu chceš resetovat celou aplikaci?")) {

        return;

    }

    students = [];

    history = [];

    cardResults = [null, null, null, null, null, null];

    lastWinner = null;

    winnerName.textContent = "???";

    winnerSubtitle.textContent =
        "THE NIGHT MARKET IS WAITING.";

    drawInfo.textContent =
        "CLICK A CARD OR LET FATE DECIDE.";

    removeWinnerButton.disabled = true;

    saveData();

    renderStudents();

    renderHistory();

    renderCards();

    showToast("Aplikace byla resetována.");

});


// 23. NASTAVENÍ RYCHLOSTI ANIMACE

document.getElementById("animationSpeed").addEventListener(
    "change",
    event => {

        animationDuration = Number(event.target.value);

        // Nastavíme délku otočení všech karet.
        cards.forEach(card => {

            card.querySelector(".card-inner").style.transitionDuration =
                (animationDuration / 1000) + "s";

        });

        showToast("Rychlost animace byla změněna.");

    }
);


// 24. SVĚTLÝ A TMAVÝ REŽIM

const themeButton = document.getElementById("themeBtn");

// Načteme uložený vzhled.
const savedTheme = loadData("nightMarket_theme", "dark");

if (savedTheme === "light") {

    document.body.classList.add("light");

}

themeButton.addEventListener("click", () => {

    document.body.classList.toggle("light");

    const theme = document.body.classList.contains("light")
        ? "light"
        : "dark";

    localStorage.setItem(
        "nightMarket_theme",
        JSON.stringify(theme)
    );

    showToast(
        theme === "light"
            ? "Zapnut světlý režim."
            : "Zapnut tmavý režim."
    );

});


// 25. CELOOBRAZOVKOVÝ REŽIM

document.getElementById("fullscreenBtn").addEventListener("click", async () => {

    try {

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch (error) {

        showToast("Celá obrazovka není dostupná.");

    }

});


// 26. PRVNÍ NAČTENÍ APLIKACE

function initializeApp() {

    // Obnovíme seznam studentů.
    renderStudents();

    // Obnovíme historii.
    renderHistory();

    // Obnovíme odhalené karty.
    renderCards();

    // Obnovíme tlačítko posledního vítěze.
    removeWinnerButton.disabled = !lastWinner;

    // Nastavíme délku animace.
    cards.forEach(card => {

        card.querySelector(".card-inner").style.transitionDuration =
            (animationDuration / 1000) + "s";

    });

    // Aktualizujeme počet otevřených karet.
    const opened = cardResults.filter(
        result => result !== null
    ).length;

    openedCount.textContent = opened;

    updateDrawButton();

}

// Spustíme aplikaci.
initializeApp();