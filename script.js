const wordList = document.getElementById("word-list");
const wordsArea = document.getElementById("words");
const cursor = document.getElementById("typing-cursor");
const input = document.getElementById("typing-input");

const timerDisplay = document.getElementById("timer");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const navWpm = document.getElementById("nav-wpm");

const resultBox = document.getElementById("result");
const finalWpm = document.getElementById("final-wpm");
const finalAccuracy = document.getElementById("final-accuracy");

const restartButton = document.getElementById("restart");
const tryAgainButton = document.getElementById("try-again");

const bank = {
    easy: "the you and are can make good time work life home book play learn happy world love",
    normal: "design future success learn develop create change practice focus system result improve ability computer typing",
    hard: "technology programming application algorithm development innovation performance creativity experience intelligent consistency"
};

let targetText = "";
let typedText = "";
let characterElements = [];

let duration = 60;
let remaining = 60;
let mode = "time";
let difficulty = "normal";

let started = false;
let finished = false;
let startTime = null;
let timerInterval = null;

let cursorFrame = null;

// CREATE RANDOM WORDS

function generateText() {
    const source = bank[difficulty].split(" ");
    const count = mode === "words" ? 25 : 200;
    const words = [];

    for (let i = 0; i < count; i++) {
        const randomIndex = Math.floor(Math.random() * source.length);
        words.push(source[randomIndex]);
    }

    targetText = words.join(" ");
    return words;
}

// RENDER WORDS

function renderText() {
    wordList.innerHTML = "";
    characterElements = [];

    const words = generateText();

    words.forEach((word, wordIndex) => {
        const wordElement = document.createElement("span");
        wordElement.className = "word";

        [...word].forEach(character => {
            const letter = document.createElement("span");
            letter.className = "letter";
            letter.textContent = character;

            wordElement.appendChild(letter);
            characterElements.push(letter);
        });

        if (wordIndex < words.length - 1) {
            const space = document.createElement("span");
            space.className = "letter space";
            space.innerHTML = "&nbsp;";

            wordElement.appendChild(space);
            characterElements.push(space);
        }

        wordList.appendChild(wordElement);
    });
}

// SMOOTH YELLOW CURSOR

function moveCursor() {
    const index = typedText.length;
    const current = characterElements[index];

    let x;
    let y;
    let height;

    const areaRect = wordsArea.getBoundingClientRect();

    if (current) {
        const rect = current.getBoundingClientRect();

        x = rect.left - areaRect.left;
        y = rect.top - areaRect.top;
        height = rect.height;

    } else if (characterElements.length > 0) {
        const last = characterElements[characterElements.length - 1];
        const rect = last.getBoundingClientRect();

        x = rect.right - areaRect.left;
        y = rect.top - areaRect.top;
        height = rect.height;

    } else {
        return;
    }

    cursor.style.height = `${height}px`;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
}

function requestCursorMove() {
    if (cursorFrame) {
        cancelAnimationFrame(cursorFrame);
    }

    cursorFrame = requestAnimationFrame(() => {
        moveCursor();
        cursorFrame = null;
    });
}

// UPDATE LETTER COLORS

function updateLetters() {
    characterElements.forEach((letter, index) => {
        letter.classList.remove("correct", "incorrect");

        if (index < typedText.length) {
            if (typedText[index] === targetText[index]) {
                letter.classList.add("correct");
            } else {
                letter.classList.add("incorrect");
            }
        }
    });

    requestCursorMove();
}

// START TIMER

function startTimer() {
    if (started || finished) return;

    started = true;
    startTime = Date.now();

    timerInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;

        remaining = Math.max(
            0,
            duration - Math.floor(elapsed / 1000)
        );

        timerDisplay.textContent = remaining;

        updateStats();

        if (elapsed >= duration * 1000) {
            remaining = 0;
            timerDisplay.textContent = "0";
            finishTest();
        }

    }, 100);
}

// CALCULATE WPM AND ACCURACY

function updateStats() {
    if (!startTime) return;

    let correct = 0;

    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] === targetText[i]) {
            correct++;
        }
    }

    const elapsedMinutes = Math.max(
        (Date.now() - startTime) / 60000,
        0.001
    );

    const wpm = Math.round(
        (correct / 5) / elapsedMinutes
    );

    const accuracy = typedText.length === 0
        ? 100
        : Math.round((correct / typedText.length) * 100);

    wpmDisplay.textContent = wpm;
    navWpm.textContent = wpm;
    accuracyDisplay.textContent = accuracy + "%";
}

// FINISH TEST

function finishTest() {
    if (finished) return;

    finished = true;
    started = false;

    clearInterval(timerInterval);
    timerInterval = null;

    if (mode === "time") {
        remaining = 0;
        timerDisplay.textContent = "0";
    }

    updateStats();

    finalWpm.textContent = wpmDisplay.textContent;
    finalAccuracy.textContent = accuracyDisplay.textContent;

    resultBox.classList.remove("hidden");

    input.blur();

    requestAnimationFrame(() => {
        resultBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}

// RESET TEST

function resetTest() {
    clearInterval(timerInterval);
    timerInterval = null;

    started = false;
    finished = false;
    startTime = null;

    typedText = "";
    input.value = "";

    remaining = duration;
    timerDisplay.textContent = remaining;

    wpmDisplay.textContent = "0";
    navWpm.textContent = "0";
    accuracyDisplay.textContent = "100%";

    resultBox.classList.add("hidden");

    renderText();
    requestCursorMove();
}

// TYPING INPUT

input.addEventListener("input", () => {
    if (finished) return;

    if (input.value.length > targetText.length) {
        input.value = input.value.slice(0, targetText.length);
    }

    typedText = input.value;

    if (typedText.length > 0 && !started) {
        startTimer();
    }

    updateLetters();

    if (started) {
        updateStats();
    }

    if (typedText.length === targetText.length) {
        finishTest();
    }
});

// CLICK TO START TYPING

wordsArea.addEventListener("click", () => {
    if (!finished) {
        input.focus();
    }
});

// KEYBOARD SHORTCUTS

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        resetTest();
        input.focus();
        return;
    }

    if (
        event.key === "Enter" &&
        event.target === input &&
        event.shiftKey
    ) {
        event.preventDefault();
        resetTest();
        input.focus();
    }

    if (event.key === "Tab" && event.target === input) {
        event.preventDefault();
        resetTest();
        input.focus();
    }
});

// RESTART BUTTON

restartButton.addEventListener("click", () => {
    resetTest();
    input.focus();
});

tryAgainButton.addEventListener("click", () => {
    resetTest();
    input.focus();
});

// MODE SELECTION

document.querySelectorAll(".mode").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".mode").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        mode = button.dataset.mode;

        resetTest();
        input.focus();
    });
});

// TIME SELECTION

document.querySelectorAll(".duration").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".duration").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        duration = Number(button.dataset.time);

        resetTest();
        input.focus();
    });
});

// DIFFICULTY SELECTION

document.getElementById("difficulty").addEventListener("click", () => {
    const levels = ["easy", "normal", "hard"];
    const current = levels.indexOf(difficulty);

    difficulty = levels[(current + 1) % levels.length];

    document.getElementById("difficulty").textContent =
        "⚡ " + difficulty;

    resetTest();
    input.focus();
});

// SCREEN RESIZE

window.addEventListener("resize", () => {
    requestCursorMove();
});

// INITIALIZE WEBSITE

resetTest();

// ======================================
// MUSICAL TYPING MODE
// ======================================

(() => {
    const select = document.getElementById("instrumentSelect");
    const volume = document.getElementById("musicVolume");

    if (!select || !volume) return;

    let audioContext;
    let noteIndex = 0;

    const notes = [
        261.63, 293.66, 329.63, 349.23,
        392.00, 440.00, 493.88, 523.25
    ];

    const settings = {
        piano:  ["triangle", 1.0, 1800],
        guitar: ["triangle", 0.7, 2400],
        flute:  ["sine", 1.0, 2800],
        violin: ["sawtooth", 0.5, 1600],
        synth:  ["square", 0.35, 3000]
    };

    function playTypingSound() {
        if (Number(volume.value) === 0) return;

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const now = audioContext.currentTime;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();

        const instrument = select.value;
        const frequency = notes[noteIndex % notes.length];

        noteIndex++;

        const [wave, volumeFactor, cutoff] = settings[instrument];

        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(frequency, now);

        filter.type = "lowpass";
        filter.frequency.value = cutoff;

        const loudness =
            (Number(volume.value) / 100) * 0.12 * volumeFactor;

        gain.gain.setValueAtTime(0.001, now);

        gain.gain.exponentialRampToValueAtTime(
            Math.max(0.001, loudness),
            now + 0.015
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + 0.22
        );

        oscillator.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(now);
        oscillator.stop(now + 0.23);
    }

    // SOUND ON EVERY TYPING KEY

    document.addEventListener("keydown", event => {
        if (
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            event.repeat ||
            event.key.length !== 1
        ) return;

        const target = event.target;

        if (
            target.closest("#music-panel") ||
            target.isContentEditable ||
            (target.tagName === "INPUT" && target.type !== "text")
        ) return;

        playTypingSound();
    });

})();

// ======================================
// AUTO START TYPING WITHOUT CLICKING
// ======================================

document.addEventListener("keydown", event => {
    if (finished) return;

    const target = event.target;

    if (
        target === input ||
        target.closest("#music-panel") ||
        target.closest("button, select, a") ||
        target.isContentEditable
    ) return;

    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key.length === 1) {
        event.preventDefault();

        input.focus();
        input.value += event.key;

        input.dispatchEvent(new Event("input", {
            bubbles: true
        }));
    }

    if (event.key === "Backspace") {
        event.preventDefault();

        input.focus();
        input.value = input.value.slice(0, -1);

        input.dispatchEvent(new Event("input", {
            bubbles: true
        }));
    }
});

// ======================================
// LANGUAGE SELECTION FIX
// ======================================

function focusTypingAfterLanguageSelection() {
    setTimeout(() => {
        if (!finished) {
            input.focus();
        }
    }, 150);
}

// Native language dropdown

document.addEventListener("change", event => {
    const target = event.target;

    if (!target || !target.matches) return;

    if (
        target.matches(
            ".language, select.language, #language, #languageSelect, select[name='language'], [data-language-select]"
        )
    ) {
        resetTest();
        focusTypingAfterLanguageSelection();
    }
});

// LANGUAGE SELECTOR FOCUS FIX

const languageButton = document.querySelector(".language");

if (languageButton) {
    languageButton.addEventListener("click", () => {
        if (!finished) {
            input.focus();
        }
    });
}

// Keep typing active after clicking the language area
document.addEventListener("click", (event) => {
    if (
        event.target.closest(".language") &&
        !finished
    ) {
        setTimeout(() => input.focus(), 100);
    }
});
