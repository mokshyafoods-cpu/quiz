const STORAGE_KEY = "classroom-it-quiz-progress-v2";
const screenElements = {
    home: document.getElementById("start-screen"),
    grid: document.getElementById("grid-screen"),
    question: document.getElementById("question-screen"),
    complete: document.getElementById("complete-screen"),
    questionBank: document.getElementById("question-bank-screen")
};
const noticeElement = document.getElementById("app-notice");
const questionGrid = document.getElementById("question-grid");
const roundPicker = document.getElementById("round-picker");
const timerValue = document.getElementById("timer-value");
const timerLabel = document.getElementById("timer-label");
const timerState = document.getElementById("timer-state");
const timerCard = document.getElementById("timer-card");
let timerInterval = null;
let lastPaintedSecond = null;
let noticeTimeout = null;

function showNotice(message, persistent) {
    noticeElement.textContent = message;
    noticeElement.hidden = false;
    window.clearTimeout(noticeTimeout);
    if (!persistent) {
        noticeTimeout = window.setTimeout(() => {
            noticeElement.hidden = true;
        }, 6000);
    }
}

function getValidRounds(data) {
    const errors = [];
    if (!data || !Array.isArray(data.rounds)) {
        showNotice("Quiz data is missing or invalid. Check js/questions.js.", true);
        return [];
    }

    const seenRoundIds = new Set();
    const validRounds = [];
    data.rounds.forEach((round) => {
        if (!round || !Number.isInteger(round.id) || seenRoundIds.has(round.id)
            || typeof round.title !== "string" || !Number.isFinite(round.timeLimit)
            || round.timeLimit <= 0 || !Array.isArray(round.questions)) {
            errors.push("A round has invalid settings and was skipped.");
            return;
        }
        seenRoundIds.add(round.id);
        const seenQuestionIds = new Set();
        const validQuestions = [];
        round.questions.forEach((question) => {
            if (!question || !Number.isInteger(question.id) || question.id < 1
                || seenQuestionIds.has(question.id) || typeof question.question !== "string"
                || !question.question.trim() || typeof question.answer !== "string"
                || !question.answer.trim()) {
                errors.push(`${round.title} contains an invalid question; it was skipped.`);
                return;
            }
            seenQuestionIds.add(question.id);
            validQuestions.push({
                id: question.id,
                category: typeof question.category === "string" ? question.category.trim() : "",
                question: question.question.trim(),
                answer: question.answer.trim()
            });
        });
        validRounds.push({
            id: round.id,
            title: round.title,
            timeLimit: round.timeLimit,
            rapidFire: round.rapidFire === true,
            questionCount: Number.isInteger(round.questionCount) && round.questionCount > 0
                ? round.questionCount : validQuestions.length,
            studentChoice: round.studentChoice === true,
            questions: validQuestions
        });
    });

    if (errors.length) {
        showNotice(errors.join(" "), true);
    }
    return validRounds;
}

const PASS_TURN_LABELS = ["Group A", "Group B", "Group C", "Group D"];
const PASS_TURN_SECONDS = [20, 15, 10, 5];
const rounds = getValidRounds(window.quizData);

function createInitialState() {
    return {
        roundId: rounds.length ? rounds[0].id : null,
        completed: {},
        currentQuestionId: {},
        studentTurn: Object.fromEntries(rounds.map((round) => [round.id, 1])),
        currentStudentTurn: {},
        rapidFireSeats: [],
        rapidFireSelectedSeat: null,
        rapidFireStarted: false,
        rapidFireFinished: false,
        passIndex: 0,
        screen: "home",
        answerVisible: false,
        reviewReturnScreen: null,
        reviewResumeTimer: false,
        timer: { remaining: 0, deadline: null, running: false, started: false }
    };
}

function loadState() {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (!saved) return createInitialState();
        const parsed = JSON.parse(saved);
        const fresh = createInitialState();
        if (!parsed || typeof parsed !== "object") return fresh;

        fresh.roundId = rounds.some((round) => round.id === parsed.roundId)
            ? parsed.roundId : fresh.roundId;
        fresh.screen = ["home", "grid", "question", "complete", "questionBank"].includes(parsed.screen)
            ? parsed.screen : "home";
        fresh.answerVisible = parsed.answerVisible === true;
        fresh.reviewReturnScreen = ["home", "grid", "question", "complete"].includes(parsed.reviewReturnScreen)
            ? parsed.reviewReturnScreen : null;
        fresh.reviewResumeTimer = parsed.reviewResumeTimer === true;
        fresh.rapidFireSeats = Array.isArray(parsed.rapidFireSeats)
            ? [...new Set(parsed.rapidFireSeats.filter((seat) =>
                Number.isInteger(seat) && seat >= 1 && seat <= 4))]
            : [];
        fresh.rapidFireSelectedSeat = Number.isInteger(parsed.rapidFireSelectedSeat)
            && parsed.rapidFireSelectedSeat >= 1 && parsed.rapidFireSelectedSeat <= 4
            ? parsed.rapidFireSelectedSeat : null;
        fresh.rapidFireStarted = parsed.rapidFireStarted === true;
        fresh.rapidFireFinished = parsed.rapidFireFinished === true;
        fresh.passIndex = Number.isInteger(parsed.passIndex)
            && parsed.passIndex >= 0 && parsed.passIndex < PASS_TURN_SECONDS.length
            ? parsed.passIndex : 0;

        rounds.forEach((round) => {
            const questions = round.questions;
            const savedCompleted = parsed.completed && parsed.completed[round.id];
            fresh.completed[round.id] = Array.isArray(savedCompleted)
                ? savedCompleted.filter((id) => questions.some((question) => question.id === id))
                : [];
            const savedCurrent = parsed.currentQuestionId && parsed.currentQuestionId[round.id];
            fresh.currentQuestionId[round.id] = questions.some((question) => question.id === savedCurrent)
                ? savedCurrent : null;
            const savedStudentTurn = parsed.studentTurn && parsed.studentTurn[round.id];
            fresh.studentTurn[round.id] = Number.isInteger(savedStudentTurn) && savedStudentTurn > 0
                ? savedStudentTurn : 1;
            const savedCurrentStudentTurn = parsed.currentStudentTurn && parsed.currentStudentTurn[round.id];
            fresh.currentStudentTurn[round.id] =
                Number.isInteger(savedCurrentStudentTurn) && savedCurrentStudentTurn > 0
                    ? savedCurrentStudentTurn : null;
        });

        const savedTimer = parsed.timer || {};
        fresh.timer.remaining = Number.isFinite(savedTimer.remaining)
            ? Math.max(0, Math.min(savedTimer.remaining, getCurrentRound(fresh).timeLimit))
            : 0;
        fresh.timer.running = savedTimer.running === true;
        fresh.timer.started = savedTimer.started === true || fresh.timer.running;
        fresh.timer.deadline = Number.isFinite(savedTimer.deadline) ? savedTimer.deadline : null;
        if (fresh.timer.running && fresh.timer.deadline !== null) {
            fresh.timer.remaining = Math.max(0, Math.ceil((fresh.timer.deadline - Date.now()) / 1000));
            if (fresh.timer.remaining === 0) fresh.timer.running = false;
        } else {
            fresh.timer.running = false;
            fresh.timer.deadline = null;
        }
        const activeRound = getCurrentRound(fresh);
        const invalidActiveQuestion = fresh.screen === "question"
            && (activeRound.rapidFire
                    ? !fresh.rapidFireStarted || fresh.rapidFireSeats.length !== 4
                : !getCurrentQuestion(fresh));
        if (!rounds.length || invalidActiveQuestion) {
            fresh.screen = "home";
        }
        return fresh;
    } catch (error) {
        showNotice("Saved progress could not be read. Starting with a fresh quiz.", true);
        console.error("Could not load saved quiz progress:", error);
        return createInitialState();
    }
}

let state = loadState();
let storageWarningShown = false;

function saveState() {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        if (!storageWarningShown) {
            showNotice("Progress cannot be saved in this browser session.", true);
            console.error("Could not save quiz progress:", error);
            storageWarningShown = true;
        }
    }
}

function getCurrentRound(sourceState) {
    const selectedState = sourceState || state;
    return rounds.find((round) => round.id === selectedState.roundId) || rounds[0] || {
        id: null, title: "Round", timeLimit: 1, questions: []
    };
}

function getCurrentQuestion(sourceState) {
    const selectedState = sourceState || state;
    const round = getCurrentRound(selectedState);
    const questionId = selectedState.currentQuestionId[round.id];
    return round.questions.find((question) => question.id === questionId) || null;
}

function getCompletedIds(round) {
    return state.completed[round.id] || [];
}

function isComplete(round) {
    return round.questions.length > 0 && getCompletedIds(round).length === round.questions.length;
}

function showScreen(name) {
    Object.keys(screenElements).forEach((screenName) => {
        screenElements[screenName].hidden = screenName !== name;
    });
}

function renderRoundPicker() {
    const round = getCurrentRound();
    document.getElementById("open-question-bank").hidden =
        round.rapidFire && (state.screen === "grid" || state.screen === "question");
    roundPicker.replaceChildren();
    rounds.forEach((round) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "round-card";
        const title = document.createElement("strong");
        title.textContent = round.title;
        const details = document.createElement("span");
        details.textContent = round.rapidFire
            ? `${round.questionCount} hardcopy questions · 5 per team · ${round.timeLimit} sec total`
            : round.questions.length
            ? round.studentChoice
                ? `${round.questions.length} questions · student picks · ${round.timeLimit} sec each`
                : `${round.questions.length} questions · 20 sec start, then 15/10/5 sec`
            : `Add questions · ${round.timeLimit} sec each`;
        const progress = document.createElement("span");
        progress.className = "round-progress";
        progress.textContent = round.rapidFire
            ? "Four team books · host checks answers"
            : `${getCompletedIds(round).length} / ${round.questions.length} complete`;
        card.append(title, details, progress);
        card.addEventListener("click", () => beginRound(round.id));
        roundPicker.append(card);
    });
}

function renderGrid() {
    const round = getCurrentRound();
    const rapidFire = round.rapidFire === true;
    document.getElementById("open-question-bank").hidden = rapidFire;
    document.getElementById("grid-round-kicker").textContent = round.title.toUpperCase();
    document.getElementById("grid-description").textContent = rapidFire
        ? `Assign one 5-question hardcopy book to each seat. Start the shared ${round.timeLimit}-second timer after all four books are assigned.`
        : round.questions.length
        ? `${round.studentChoice ? `Student ${state.studentTurn[round.id]}'s turn — choose a question.` : "Choose any available question."} ${getCompletedIds(round).length} of ${round.questions.length} completed.`
        : "This round is ready for your questions.";
    document.getElementById("empty-round-message").hidden = rapidFire || round.questions.length > 0;
    document.querySelector(".grid-legend").hidden = rapidFire;
    const bookPanel = document.getElementById("rapid-fire-book");
    const startRapidFireButton = document.getElementById("start-rapid-fire");
    bookPanel.hidden = !rapidFire || state.rapidFireSeats.length === 0;
    startRapidFireButton.hidden = !rapidFire || state.rapidFireSeats.length !== 4
        || state.rapidFireStarted || state.rapidFireFinished;
    questionGrid.replaceChildren();
    questionGrid.classList.toggle("is-rapid-fire", rapidFire);
    if (rapidFire) {
        const selectedSeat = state.rapidFireSelectedSeat;
        const allBooksAssigned = state.rapidFireSeats.length === 4;
        document.getElementById("rapid-fire-book-title").textContent = allBooksAssigned
            ? "All four team books are assigned"
            : selectedSeat
                ? `Seat ${String.fromCharCode(64 + selectedSeat)} book assigned`
                : "";
        document.getElementById("rapid-fire-book-message").textContent = state.rapidFireFinished
            ? "The 25-second round is complete. Collect all four hardcopy books for checking."
            : allBooksAssigned
                ? "Each team has its 5-question hardcopy book. Start the shared timer when everyone is ready."
                : selectedSeat
                    ? `Hand the 5-question hardcopy book to Seat ${String.fromCharCode(64 + selectedSeat)}, then assign the remaining seats.`
                    : "";
        for (let seat = 1; seat <= 4; seat += 1) {
            const letter = String.fromCharCode(64 + seat);
            const assigned = state.rapidFireSeats.includes(seat);
            const button = document.createElement("button");
            button.type = "button";
            button.className = "question-number";
            button.textContent = `Seat ${letter}`;
            button.setAttribute("aria-label", `Assign hardcopy book to Seat ${letter}`);
            if (assigned) {
                button.classList.add("is-complete");
                button.disabled = true;
            } else {
                button.addEventListener("click", () => assignRapidFireSeat(seat));
            }
            questionGrid.append(button);
        }
        return;
    }
    round.questions.forEach((question, index) => {
        const button = document.createElement("button");
        const completed = getCompletedIds(round).includes(question.id);
        const current = state.currentQuestionId[round.id] === question.id;
        button.type = "button";
        button.className = "question-number";
        button.textContent = String(index + 1);
        button.setAttribute("aria-label", `Question ${index + 1}${completed ? ", completed" : current ? ", current" : ", available"}`);
        if (completed) {
            button.classList.add("is-complete");
            button.disabled = true;
        } else if (current) {
            button.classList.add("is-current");
        }
        button.addEventListener("click", () => openQuestion(question.id));
        questionGrid.append(button);
    });
}

function renderQuestionBank() {
    const container = document.getElementById("question-bank");
    container.replaceChildren();
    rounds.forEach((round) => {
        const section = document.createElement("section");
        section.className = "question-bank-round";
        const heading = document.createElement("h2");
        heading.textContent = round.title;
        const list = document.createElement("ol");
        list.className = "question-bank-list";
        round.questions.forEach((question, index) => {
            const item = document.createElement("li");
            item.className = "question-bank-item";
            const meta = document.createElement("div");
            meta.className = "question-bank-meta";
            meta.textContent = `QUESTION ${index + 1}${question.category ? ` · ${question.category}` : ""}`;
            const prompt = document.createElement("p");
            prompt.className = "question-bank-prompt";
            prompt.textContent = question.question;
            const answer = document.createElement("p");
            answer.className = "question-bank-answer";
            const answerLabel = document.createElement("strong");
            answerLabel.textContent = "Answer: ";
            answer.append(answerLabel, document.createTextNode(question.answer));
            item.append(meta, prompt, answer);
            list.append(item);
        });
        if (round.rapidFire) {
            const note = document.createElement("li");
            note.className = "question-bank-empty";
            note.textContent =
                `${round.questionCount} hardcopy questions across four team books; 5 per team. Question text is kept off-screen.`;
            list.append(note);
        } else if (!round.questions.length) {
            const empty = document.createElement("li");
            empty.className = "question-bank-empty";
            empty.textContent = "No questions have been added to this round yet.";
            list.append(empty);
        }
        section.append(heading, list);
        container.append(section);
    });
}

function openQuestionBank() {
    state.reviewReturnScreen = state.screen === "questionBank" ? "home" : state.screen;
    state.reviewResumeTimer = state.screen === "question" && state.timer.running;
    stopTimer(true);
    state.screen = "questionBank";
    renderQuestionBank();
    showScreen("questionBank");
    saveState();
}

function closeQuestionBank() {
    const returnScreen = state.reviewReturnScreen || "home";
    const resumeTimer = state.reviewResumeTimer;
    state.reviewReturnScreen = null;
    state.reviewResumeTimer = false;
    state.screen = returnScreen;

    const round = getCurrentRound();
    if (returnScreen === "question"
        && (round.rapidFire ? state.rapidFireStarted : getCurrentQuestion())) {
        showScreen("question");
        renderQuestion();
        if (resumeTimer && state.timer.remaining > 0) resumeTimerCountdown();
        else if (state.timer.remaining === 0) handleTimerExpired();
    } else if (returnScreen === "grid") {
        renderGrid();
        showScreen("grid");
    } else if (returnScreen === "complete") {
        showRoundComplete();
        return;
    } else {
        renderRoundPicker();
        showScreen("home");
    }
    saveState();
}

function paintTimer() {
    const round = getCurrentRound();
    let remaining = Math.max(0, state.timer.remaining);
    if (state.timer.running && state.timer.deadline !== null) {
        remaining = Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
        state.timer.remaining = remaining;
    }
    timerValue.textContent = String(remaining);
    const expired = remaining === 0;
    if (expired) {
        state.timer.running = false;
        state.timer.deadline = null;
    }
    timerLabel.textContent = expired ? "TIME UP" : "TIME LEFT";
    timerState.textContent = expired
        ? "TIME UP"
        : state.timer.running ? "RUNNING" : state.timer.started ? "PAUSED" : "READY";
    timerCard.classList.toggle("is-expired", expired);
    timerCard.classList.toggle("is-paused", !state.timer.running && !expired);
    document.getElementById("pause-timer").textContent = !state.timer.started
        ? "Start Timer"
        : state.timer.running ? "Pause Timer" : "Resume Timer";
    document.getElementById("pause-timer").disabled = expired;
    document.getElementById("question-round").textContent = round.title.toUpperCase();
}

function renderQuestion() {
    const round = getCurrentRound();
    const rapidFire = round.rapidFire === true;
    const question = rapidFire ? null : getCurrentQuestion();
    if (!question && !rapidFire) {
        showNotice("That question is no longer available in the quiz data.", true);
        showGrid();
        return;
    }
    document.getElementById("question-position").textContent = rapidFire
        ? `${round.questionCount} QUESTIONS · 5 PER TEAM`
        : `QUESTION ${round.questions.findIndex((item) => item.id === question.id) + 1} OF ${round.questions.length}`;
    document.getElementById("question-prompt-label").textContent =
        rapidFire ? "PAPER-BASED RAPID FIRE" : "THE QUESTION";
    document.getElementById("open-question-bank").hidden = rapidFire;
    const studentElement = document.getElementById("question-student");
    studentElement.hidden = rapidFire || !round.studentChoice;
    studentElement.textContent = round.studentChoice
        ? `STUDENT ${state.currentStudentTurn[round.id] || state.studentTurn[round.id]}'S TURN`
        : "";
    const categoryElement = document.getElementById("question-category");
    categoryElement.textContent = question ? question.category : "";
    categoryElement.hidden = rapidFire || !question.category;
    document.getElementById("question-text").textContent = rapidFire
        ? state.timer.remaining === 0
            ? "Time is up! Collect all four team books for checking."
            : `All four teams have 5 questions in their hardcopy books. Complete the round before the shared ${round.timeLimit}-second timer ends.`
        : question.question;
    document.getElementById("answer-text").textContent = question ? question.answer : "";
    document.getElementById("answer-panel").hidden = rapidFire || !state.answerVisible;
    const answerButton = document.getElementById("toggle-answer");
    answerButton.hidden = rapidFire;
    answerButton.textContent = state.answerVisible ? "Hide Answer" : "Show Answer";
    const index = question ? round.questions.findIndex((item) => item.id === question.id) : -1;
    const incomplete = round.questions.filter((item) => !getCompletedIds(round).includes(item.id));
    const previousButton = document.getElementById("previous-question");
    previousButton.disabled = rapidFire
        || !incomplete.some((item) => round.questions.indexOf(item) < index);
    previousButton.hidden = rapidFire || round.studentChoice;
    renderPassSequence(round, question);
    document.querySelector(".timer-controls").hidden = rapidFire;
    document.getElementById("back-to-grid").textContent = rapidFire
        ? "Back to Team Books"
        : round.studentChoice
        ? "Choose a Question"
        : "Question Grid";
    document.getElementById("back-to-grid").hidden =
        rapidFire && state.timer.remaining > 0;
    paintTimer();
}

function renderPassSequence(round, question) {
    const sequence = document.getElementById("pass-sequence");
    const passButton = document.getElementById("pass-question");
    sequence.hidden = round.rapidFire;
    passButton.hidden = round.rapidFire;
    if (round.rapidFire) return;

    sequence.querySelectorAll(".pass-step").forEach((step, index) => {
        step.classList.toggle("is-passed", index < state.passIndex);
        step.classList.toggle("is-current", index === state.passIndex);
        if (index === state.passIndex) {
            step.setAttribute("aria-current", "step");
        } else {
            step.removeAttribute("aria-current");
        }
    });

    const nextIndex = state.passIndex + 1;
    const questionCompleted = question && getCompletedIds(round).includes(question.id);
    passButton.hidden = state.passIndex >= PASS_TURN_LABELS.length - 1
        || state.answerVisible || questionCompleted;
    if (!passButton.hidden) {
        passButton.textContent =
            `Pass to ${PASS_TURN_LABELS[nextIndex]} (${PASS_TURN_SECONDS[nextIndex]} sec)`;
        passButton.disabled = !state.timer.started || state.timer.remaining === 0;
    }
}

function beginRound(roundId) {
    const round = rounds.find((item) => item.id === roundId);
    if (!round) {
        showNotice("That round is not available.", true);
        return;
    }
    stopTimer(true);
    state.roundId = round.id;
    state.passIndex = 0;
    if (round.rapidFire) {
        state.rapidFireSeats = [];
        state.rapidFireSelectedSeat = null;
        state.rapidFireStarted = false;
        state.rapidFireFinished = false;
        state.timer = { remaining: round.timeLimit, deadline: null, running: false, started: false };
    }
    state.screen = "grid";
    state.answerVisible = false;
    renderGrid();
    showScreen("grid");
    renderRoundPicker();
    saveState();
}

function showGrid() {
    stopTimer(true);
    if (getCurrentRound().studentChoice && isComplete(getCurrentRound())) {
        showRoundComplete();
        return;
    }
    state.screen = "grid";
    state.answerVisible = false;
    renderGrid();
    renderRoundPicker();
    showScreen("grid");
    saveState();
}

function startTimer(seconds) {
    window.clearInterval(timerInterval);
    state.timer = {
        remaining: seconds,
        deadline: Date.now() + seconds * 1000,
        running: true,
        started: true
    };
    lastPaintedSecond = null;
    paintTimer();
    saveState();
    timerInterval = window.setInterval(() => {
        paintTimer();
        if (state.timer.remaining !== lastPaintedSecond) {
            lastPaintedSecond = state.timer.remaining;
            saveState();
        }
        if (!state.timer.running) {
            window.clearInterval(timerInterval);
            timerInterval = null;
            saveState();
            if (state.timer.remaining === 0) handleTimerExpired();
        }
    }, 200);
}

function stopTimer(preserveRemaining) {
    window.clearInterval(timerInterval);
    timerInterval = null;
    if (state.timer.running && preserveRemaining && state.timer.deadline !== null) {
        state.timer.remaining = Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
    }
    state.timer.running = false;
    state.timer.deadline = null;
}

function openQuestion(questionId) {
    const round = getCurrentRound();
    const question = round.questions.find((item) => item.id === questionId);
    if (!question || getCompletedIds(round).includes(questionId)) return;
    stopTimer(false);
    state.currentQuestionId[round.id] = question.id;
    if (round.studentChoice) {
        state.currentStudentTurn[round.id] = state.studentTurn[round.id];
    }
    state.answerVisible = false;
    state.passIndex = 0;
    state.timer = {
        remaining: PASS_TURN_SECONDS[0],
        deadline: null,
        running: false,
        started: false
    };
    state.screen = "question";
    showScreen("question");
    renderQuestion();
    saveState();
}

function assignRapidFireSeat(seat) {
    const round = getCurrentRound();
    if (!round.rapidFire || state.screen !== "grid" || state.rapidFireStarted
        || !Number.isInteger(seat) || seat < 1 || seat > 4
        || state.rapidFireSeats.includes(seat)) {
        return;
    }
    state.rapidFireSeats.push(seat);
    state.rapidFireSelectedSeat = seat;
    renderGrid();
    saveState();
}

function startRapidFireRound() {
    const round = getCurrentRound();
    if (!round.rapidFire || state.rapidFireSeats.length !== 4
        || state.rapidFireStarted || state.rapidFireFinished) {
        return;
    }
    state.rapidFireStarted = true;
    state.screen = "question";
    showScreen("question");
    startTimer(round.timeLimit);
    renderQuestion();
}

function markCurrentComplete() {
    const round = getCurrentRound();
    const question = getCurrentQuestion();
    if (!question) return;
    const completed = getCompletedIds(round);
    if (!completed.includes(question.id)) {
        completed.push(question.id);
        state.completed[round.id] = completed;
        if (round.studentChoice) {
            state.studentTurn[round.id] += 1;
        }
    }
    saveState();
}

function advanceToNextPass() {
    state.passIndex += 1;
    state.answerVisible = false;
    state.timer = {
        remaining: PASS_TURN_SECONDS[state.passIndex],
        deadline: null,
        running: false,
        started: false
    };
    renderQuestion();
    saveState();
}

function passQuestion() {
    const round = getCurrentRound();
    const question = getCurrentQuestion();
    if (state.screen !== "question" || round.rapidFire || !question
        || state.passIndex >= PASS_TURN_LABELS.length - 1
        || !state.timer.started || state.answerVisible
        || getCompletedIds(round).includes(question.id)) {
        return;
    }

    if (state.timer.running && state.timer.deadline !== null) {
        state.timer.remaining = Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
    }
    if (state.timer.remaining === 0) {
        handleTimerExpired();
        return;
    }
    advanceToNextPass();
}

function handleTimerExpired() {
    const round = getCurrentRound();
    if (state.screen !== "question") return;

    if (round.rapidFire) {
        state.rapidFireFinished = true;
        renderQuestion();
        saveState();
        return;
    }

    const current = getCurrentQuestion();
    if (!current) return;
    if (getCompletedIds(round).includes(current.id)) {
        state.answerVisible = false;
        if (isComplete(round)) {
            showRoundComplete();
        } else {
            renderGrid();
            renderRoundPicker();
            showScreen("grid");
            saveState();
        }
        return;
    }
    if (state.passIndex < PASS_TURN_LABELS.length - 1) {
        advanceToNextPass();
        return;
    }
    markCurrentComplete();
    state.answerVisible = false;

    if (isComplete(round)) {
        showRoundComplete();
        return;
    }
    renderGrid();
    renderRoundPicker();
    showScreen("grid");
    saveState();
}

function showRoundComplete() {
    const round = getCurrentRound();
    stopTimer(true);
    state.screen = "complete";
    document.getElementById("complete-round-kicker").textContent = `${round.title.toUpperCase()} COMPLETE`;
    document.getElementById("complete-summary").textContent =
        `You completed ${getCompletedIds(round).length} of ${round.questions.length} questions.`;
    const nextRound = rounds.find((item) => item.id > round.id);
    const nextButton = document.getElementById("next-round");
    nextButton.hidden = !nextRound;
    nextButton.textContent = nextRound ? `Next Round →` : "All Rounds Complete";
    nextButton.disabled = !nextRound;
    showScreen("complete");
    renderRoundPicker();
    saveState();
}

function moveQuestion(direction) {
    const round = getCurrentRound();
    const current = getCurrentQuestion();
    if (!current) return;
    markCurrentComplete();
    stopTimer(true);
    state.answerVisible = false;
    if (round.studentChoice) {
        if (isComplete(round)) {
            showRoundComplete();
        } else {
            showGrid();
        }
        return;
    }
    if (isComplete(round)) {
        showRoundComplete();
        return;
    }
    const currentIndex = round.questions.indexOf(current);
    const next = round.questions.find((question, index) =>
        !getCompletedIds(round).includes(question.id)
        && (direction > 0 ? index > currentIndex : index < currentIndex));
    if (next) {
        openQuestion(next.id);
    } else {
        showGrid();
    }
}

function toggleAnswer() {
    const question = getCurrentQuestion();
    if (!question) return;
    state.answerVisible = !state.answerVisible;
    if (state.answerVisible) markCurrentComplete();
    renderQuestion();
    renderGrid();
    renderRoundPicker();
    saveState();
}

function restartQuiz() {
    if (!window.confirm("Restart the entire quiz and clear all saved progress?")) return;
    stopTimer(false);
    state = createInitialState();
    saveState();
    renderRoundPicker();
    showScreen("home");
}

document.getElementById("start-quiz").addEventListener("click", () => {
    if (rounds.length) beginRound(rounds[0].id);
});
document.getElementById("restart-quiz").addEventListener("click", restartQuiz);
document.getElementById("open-question-bank").addEventListener("click", openQuestionBank);
document.getElementById("close-question-bank").addEventListener("click", closeQuestionBank);
document.getElementById("download-questions").addEventListener("click", downloadQuestionsDocument);
document.getElementById("start-rapid-fire").addEventListener("click", startRapidFireRound);
document.getElementById("grid-home").addEventListener("click", () => {
    stopTimer(true);
    state.screen = "home";
    renderRoundPicker();
    showScreen("home");
    saveState();
});
document.getElementById("back-to-grid").addEventListener("click", showGrid);
document.getElementById("toggle-answer").addEventListener("click", toggleAnswer);
document.getElementById("pass-question").addEventListener("click", passQuestion);
document.getElementById("previous-question").addEventListener("click", () => moveQuestion(-1));
document.getElementById("pause-timer").addEventListener("click", () => {
    if (!state.timer.started) {
        startTimer(state.timer.remaining);
        renderQuestion();
    } else if (state.timer.running) {
        stopTimer(true);
        paintTimer();
        saveState();
    } else if (state.timer.remaining > 0) {
        resumeTimerCountdown();
    }
});
document.getElementById("reset-timer").addEventListener("click", () => {
    const round = getCurrentRound();
    const seconds = round.rapidFire ? round.timeLimit : PASS_TURN_SECONDS[state.passIndex];
    stopTimer(false);
    state.timer = { remaining: seconds, deadline: null, running: false, started: false };
    paintTimer();
    renderQuestion();
    saveState();
});
document.getElementById("next-round").addEventListener("click", () => {
    const round = getCurrentRound();
    const nextRound = rounds.find((item) => item.id > round.id);
    if (nextRound) beginRound(nextRound.id);
});
document.getElementById("completed-grid").addEventListener("click", showGrid);
document.getElementById("complete-home").addEventListener("click", () => {
    state.screen = "home";
    renderRoundPicker();
    showScreen("home");
    saveState();
});

function startTimerIntervalForResume() {
    window.clearInterval(timerInterval);
    lastPaintedSecond = null;
    timerInterval = window.setInterval(() => {
        paintTimer();
        if (state.timer.remaining !== lastPaintedSecond) {
            lastPaintedSecond = state.timer.remaining;
            saveState();
        }
        if (!state.timer.running) {
            window.clearInterval(timerInterval);
            timerInterval = null;
            saveState();
            if (state.timer.remaining === 0) handleTimerExpired();
        }
    }, 200);
}

function resumeTimerCountdown() {
    if (state.timer.remaining <= 0) return;
    state.timer.running = true;
    state.timer.started = true;
    state.timer.deadline = Date.now() + state.timer.remaining * 1000;
    paintTimer();
    renderQuestion();
    saveState();
    startTimerIntervalForResume();
}

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function downloadQuestionsDocument() {
    const roundSections = rounds.map((round) => {
        const questions = round.rapidFire
            ? `<p>${round.questionCount} hardcopy questions across four team books, 5 questions per team. The question text is kept off-screen.</p>`
            : round.questions.length
            ? round.questions.map((question, index) => `
                <article class="question">
                    <p class="number">Question ${index + 1}${question.category ? ` | ${escapeHtml(question.category)}` : ""}</p>
                    <p class="prompt">${escapeHtml(question.question)}</p>
                    <p class="answer"><strong>Answer:</strong> ${escapeHtml(question.answer)}</p>
                </article>`).join("")
            : "<p>No questions have been added to this round.</p>";
        const duration = round.rapidFire
            ? `4 team books | ${round.questionCount} hardcopy questions | 5 per team | ${round.timeLimit} seconds total`
            : `${round.questions.length} questions | ${round.timeLimit} seconds first turn, then 15/10/5 seconds per pass`;
        return `
            <section class="round">
                <h2>${escapeHtml(round.title)}</h2>
                <p class="duration">${escapeHtml(duration)}</p>
                ${questions}
            </section>`;
    }).join("");
    const documentHtml = `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Quiz Questions and Answers</title>
            <style>
                body { font-family: Arial, sans-serif; color: #172033; margin: 0.7in; }
                h1 { text-align: center; margin-bottom: 0.1in; }
                .subtitle { text-align: center; color: #555; margin-bottom: 0.35in; }
                .round { page-break-before: always; break-before: page; }
                .round:first-of-type { page-break-before: auto; break-before: auto; }
                h2 { border-bottom: 2px solid #287d72; padding-bottom: 8px; color: #18584f; }
                .duration, .number { color: #555; font-size: 10pt; }
                .question { margin: 0 0 18px; page-break-inside: avoid; break-inside: avoid; }
                .number { margin-bottom: 5px; font-weight: bold; }
                .prompt { margin: 5px 0; font-size: 12pt; font-weight: bold; }
                .answer { margin: 5px 0; font-size: 11pt; }
            </style>
        </head>
        <body>
            <h1>Quiz Questions and Answers</h1>
            <p class="subtitle">Printable question and answer reference</p>
            ${roundSections}
        </body>
        </html>`;

    try {
        const file = new Blob(["\ufeff", documentHtml], { type: "application/msword" });
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = "quiz-questions-and-answers.doc";
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
        showNotice("Could not create the questions document. Please try again.", true);
        console.error("Could not download quiz questions document:", error);
    }
}

function updateConnectionStatus() {
    const status = document.getElementById("connection-status");
    if (!navigator.onLine) {
        status.textContent = "OFFLINE · Local quiz";
        status.classList.add("is-offline");
    } else {
        status.textContent = "LOCAL · No online services";
        status.classList.remove("is-offline");
    }
}

function registerOfflineSupport() {
    updateConnectionStatus();
    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);
    if (!("serviceWorker" in navigator)) {
        showNotice("This browser does not support offline caching. The local quiz still works.", false);
        return;
    }
    if (location.protocol === "file:") {
        showNotice("For installable offline caching, open this folder through a local web server (see OFFLINE-SETUP.md).", false);
        return;
    }
    navigator.serviceWorker.register("./sw.js")
        .then(() => {
            document.getElementById("connection-status").textContent =
                navigator.onLine ? "OFFLINE READY · Local cache" : "OFFLINE · Local cache";
        })
        .catch((error) => {
            showNotice("Offline cache setup failed. The local quiz remains available.", true);
            console.error("Could not register the service worker:", error);
        });
}

function restoreApp() {
    renderRoundPicker();
    const round = getCurrentRound();
    if (state.screen === "question"
        && (round.rapidFire
            ? state.rapidFireStarted && state.rapidFireSeats.length === 4
            : getCurrentQuestion())) {
        showScreen("question");
        renderQuestion();
        if (state.timer.running) startTimerIntervalForResume();
        else if (state.timer.remaining === 0) {
            paintTimer();
            handleTimerExpired();
        }
    } else if (state.screen === "grid") {
        renderGrid();
        showScreen("grid");
    } else if (state.screen === "questionBank") {
        renderQuestionBank();
        showScreen("questionBank");
    } else if (state.screen === "complete" && isComplete(getCurrentRound())) {
        showRoundComplete();
    } else {
        showScreen("home");
    }
    registerOfflineSupport();
}

restoreApp();
