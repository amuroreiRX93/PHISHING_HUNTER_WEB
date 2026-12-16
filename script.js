"use strict";

/*
========================================
 PHISHING HUNTER
 script.js

 フィッシングか、真実か。

 対応：
 - index.html
 - style.css
 - questions.js
========================================
*/

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // DOM取得
    // =====================================

    const $ = (id) => document.getElementById(id);

    const screens = document.querySelectorAll(".screen");

    const startButton = $("start-button");
    const beginTrainingButton = $("begin-training");
    const modeBackButton = $("mode-back-button");

    const categoryButtons =
        document.querySelectorAll(".selection-button");

    const countButtons =
        document.querySelectorAll(".count-button");

    const setupMessage = $("setup-message");

    const questionNumber = $("question-number");
    const currentScore = $("current-score");
    const progressFill = $("progress-fill");

    const questionCategory = $("question-category");
    const questionTitle = $("question-title");
    const questionContent = $("question-content");

    const answerPhishing = $("answer-phishing");
    const answerSafe = $("answer-safe");

    const answerResultIcon = $("answer-result-icon");
    const answerResultTitle = $("answer-result-title");
    const correctAnswerText = $("correct-answer-text");
    const explanationText = $("explanation-text");

    const nextQuestionButton = $("next-question");

    const finalScore = $("final-score");
    const correctCount = $("correct-count");
    const incorrectCount = $("incorrect-count");
    const accuracyRate = $("accuracy-rate");
    const resultMessage = $("result-message");

    const retryButton = $("retry-button");
    const homeButton = $("home-button");


    // =====================================
    // ゲーム状態
    // =====================================

    const state = {

        category: "all",

        requestedCount: 10,

        questions: [],

        currentIndex: 0,

        correct: 0,

        incorrect: 0,

        answered: false,

        startedAt: null,

        finishedAt: null

    };


    // =====================================
    // カテゴリ表示名
    // =====================================

    const categoryLabels = {

        all: "総合",

        mail: "メール",

        sms: "SMS",

        web: "Webサイト",

        phone: "電話"

    };


    // =====================================
    // 画面切り替え
    // =====================================

    function showScreen(screenId) {

        screens.forEach((screen) => {

            const active = screen.id === screenId;

            screen.classList.toggle("active", active);

            screen.setAttribute(
                "aria-hidden",
                String(!active)
            );

        });

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    }


    // =====================================
    // 設定ボタンの選択状態
    // =====================================

    function selectButton(buttons, selectedButton) {

        buttons.forEach((button) => {

            const selected =
                button === selectedButton;

            button.classList.toggle(
                "selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });

    }


    // =====================================
    // 出題可能数
    // =====================================

    function getAvailableCount() {

        if (typeof QUESTIONS === "undefined") {
            return 0;
        }

        if (state.category === "all") {
            return QUESTIONS.length;
        }

        return QUESTIONS.filter((question) => {
            return question.category === state.category;
        }).length;

    }


    // =====================================
    // 設定表示更新
    // =====================================

    function updateSetupMessage() {

        const available = getAvailableCount();

        const actual = Math.min(
            state.requestedCount,
            available
        );

        if (available === 0) {

            setupMessage.textContent =
                "問題データを読み込めませんでした。";

            beginTrainingButton.disabled = true;

            return;
        }

        beginTrainingButton.disabled = false;

        if (state.requestedCount > available) {

            setupMessage.textContent =
                `${categoryLabels[state.category]}は` +
                `${available}問収録されています。` +
                `今回は${actual}問を出題します。`;

        } else {

            setupMessage.textContent =
                `${categoryLabels[state.category]}から` +
                `${actual}問をランダム出題します。`;

        }

    }


    // =====================================
    // カテゴリ選択
    // =====================================

    categoryButtons.forEach((button) => {

        button.addEventListener("click", () => {

            state.category =
                button.dataset.category;

            selectButton(
                categoryButtons,
                button
            );

            updateSetupMessage();

        });

    });


    // =====================================
    // 問題数選択
    // =====================================

    countButtons.forEach((button) => {

        button.addEventListener("click", () => {

            state.requestedCount =
                Number(button.dataset.count);

            selectButton(
                countButtons,
                button
            );

            updateSetupMessage();

        });

    });


    // =====================================
    // 問題文を安全に表示
    // =====================================

    function displayQuestionContent(text) {

        /*
         textContentを使用することで、
         問題文にHTMLが含まれていても
         HTMLとして実行されない。
        */

        questionContent.textContent =
            String(text ?? "");

    }


    // =====================================
    // 問題表示
    // =====================================

    function renderQuestion() {

        const question =
            state.questions[state.currentIndex];

        if (!question) {
            finishTraining();
            return;
        }

        state.answered = false;

        answerPhishing.disabled = false;
        answerSafe.disabled = false;

        const current = state.currentIndex + 1;
        const total = state.questions.length;

        questionNumber.textContent =
            `QUESTION ${current} / ${total}`;

        currentScore.textContent =
            `SCORE : ${state.correct}`;

        progressFill.style.width =
            `${(state.currentIndex / total) * 100}%`;

        questionCategory.textContent =
            `${categoryLabels[question.category] ?? "総合"}` +
            ` / ${question.difficulty}`;

        questionTitle.textContent =
            question.title;

        displayQuestionContent(
            question.content
        );

        showScreen("quiz-screen");

    }


    // =====================================
    // 訓練開始
    // =====================================

    function startTraining() {

        if (typeof getQuestions !== "function") {

            setupMessage.textContent =
                "questions.jsが読み込まれていません。";

            return;
        }

        const selectedQuestions = getQuestions(
            state.category,
            state.requestedCount
        );

        if (!Array.isArray(selectedQuestions) ||
            selectedQuestions.length === 0) {

            setupMessage.textContent =
                "出題できる問題がありません。";

            return;
        }

        state.questions = selectedQuestions;

        state.currentIndex = 0;

        state.correct = 0;
        state.incorrect = 0;

        state.answered = false;

        state.startedAt = Date.now();
        state.finishedAt = null;

        renderQuestion();

    }


    // =====================================
    // 回答判定
    // =====================================

    function submitAnswer(userAnswer) {

        if (state.answered) {
            return;
        }

        const question =
            state.questions[state.currentIndex];

        if (!question) {
            return;
        }

        state.answered = true;

        answerPhishing.disabled = true;
        answerSafe.disabled = true;

        const isCorrect =
            userAnswer === question.answer;

        if (isCorrect) {
            state.correct++;
        } else {
            state.incorrect++;
        }

        showExplanation(
            question,
            isCorrect
        );

    }


    // =====================================
    // 解説表示
    // =====================================

    function showExplanation(question, isCorrect) {

        if (isCorrect) {

            answerResultIcon.textContent = "✓";

            answerResultIcon.classList.remove(
                "incorrect"
            );

            answerResultTitle.textContent =
                "正解！";

        } else {

            answerResultIcon.textContent = "×";

            answerResultIcon.classList.add(
                "incorrect"
            );

            answerResultTitle.textContent =
                "不正解";

        }

        correctAnswerText.textContent =
            question.answer
                ? "正解：フィッシング・詐欺の疑いあり"
                : "正解：フィッシングではない";

        explanationText.textContent =
            question.explanation;

        const isLastQuestion =
            state.currentIndex >=
            state.questions.length - 1;

        nextQuestionButton.textContent =
            isLastQuestion
                ? "結果を見る"
                : "次の問題へ";

        showScreen("explanation-screen");

    }


    // =====================================
    // 次の問題
    // =====================================

    function nextQuestion() {

        if (!state.answered) {
            return;
        }

        state.currentIndex++;

        if (
            state.currentIndex >=
            state.questions.length
        ) {

            finishTraining();

        } else {

            renderQuestion();

        }

    }


    // =====================================
    // スコア計算
    // =====================================

    function calculateScore() {

        const total = state.questions.length;

        if (total === 0) {
            return 0;
        }

        return Math.round(
            (state.correct / total) * 100
        );

    }


    // =====================================
    // 成績保存
    // =====================================

    function saveResult(result) {

        try {

            const key = "phishing_hunter_history";

            const saved = JSON.parse(
                localStorage.getItem(key) || "[]"
            );

            const history =
                Array.isArray(saved) ? saved : [];

            history.unshift(result);

            // 最新20件だけ保存
            const limited = history.slice(0, 20);

            localStorage.setItem(
                key,
                JSON.stringify(limited)
            );

        } catch (error) {

            console.warn(
                "成績の保存に失敗しました。",
                error
            );

        }

    }


    // =====================================
    // ベストスコア取得
    // =====================================

    function getBestScore() {

        try {

            const history = JSON.parse(
                localStorage.getItem(
                    "phishing_hunter_history"
                ) || "[]"
            );

            if (!Array.isArray(history)) {
                return 0;
            }

            const sameMode = history.filter((item) => {

                return (
                    item.category === state.category &&
                    item.total === state.questions.length
                );

            });

            if (sameMode.length === 0) {
                return 0;
            }

            return Math.max(
                ...sameMode.map((item) => {
                    return Number(item.score) || 0;
                })
            );

        } catch (error) {

            return 0;

        }

    }


    // =====================================
    // 結果メッセージ
    // =====================================

    function getResultMessage(score, bestScore) {

        let message = "";

        if (score === 100) {

            message =
                "全問正解！素晴らしい判別力です！";

        } else if (score >= 80) {

            message =
                "高得点！怪しい通知を見抜けています。";

        } else if (score >= 60) {

            message =
                "あと少し！解説を復習してみましょう。";

        } else if (score >= 40) {

            message =
                "判断に迷う問題を復習しましょう。";

        } else {

            message =
                "焦らず、公式窓口で確認する習慣を身につけましょう。";

        }

        if (score >= bestScore && score > 0) {

            message += "\n今回のモードでベストスコア達成！";

        }

        return message;

    }


    // =====================================
    // 訓練終了
    // =====================================

    function finishTraining() {

        if (state.finishedAt !== null) {
            return;
        }

        state.finishedAt = Date.now();

        const total = state.questions.length;

        const score = calculateScore();

        const elapsedSeconds = Math.floor(
            (state.finishedAt - state.startedAt) / 1000
        );

        const previousBest = getBestScore();

        finalScore.textContent = score;

        correctCount.textContent =
            `${state.correct} / ${total}`;

        incorrectCount.textContent =
            `${state.incorrect} / ${total}`;

        accuracyRate.textContent =
            `${score}%`;

        const result = {

            date: new Date().toISOString(),

            category: state.category,

            total: total,

            correct: state.correct,

            incorrect: state.incorrect,

            score: score,

            elapsedSeconds: elapsedSeconds

        };

        saveResult(result);

        resultMessage.textContent =
            getResultMessage(
                score,
                previousBest
            );

        progressFill.style.width = "100%";

        showScreen("result-screen");

    }


    // =====================================
    // イベント登録
    // =====================================

    startButton.addEventListener("click", () => {

        updateSetupMessage();

        showScreen("mode-screen");

    });


    beginTrainingButton.addEventListener(
        "click",
        startTraining
    );


    modeBackButton.addEventListener("click", () => {

        showScreen("home-screen");

    });


    answerPhishing.addEventListener("click", () => {

        submitAnswer(true);

    });


    answerSafe.addEventListener("click", () => {

        submitAnswer(false);

    });


    nextQuestionButton.addEventListener(
        "click",
        nextQuestion
    );


    retryButton.addEventListener("click", () => {

        updateSetupMessage();

        showScreen("mode-screen");

    });


    homeButton.addEventListener("click", () => {

        showScreen("home-screen");

    });


    // =====================================
    // 初期化
    // =====================================

    function initialize() {

        showScreen("home-screen");

        updateSetupMessage();

        console.log(
            "PHISHING HUNTER 起動完了"
        );

        if (typeof QUESTIONS !== "undefined") {

            console.log(
                `問題数：${QUESTIONS.length}問`
            );

        }

    }

    initialize();

});