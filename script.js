"use strict";

/*
========================================
 PHISHING HUNTER Ver.1.1
 script.js

 フィッシングか、真実か。

 iPhone風UI対応版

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
    const historyButton = $("history-button");
    const beginTrainingButton = $("begin-training");
    const modeBackButton = $("mode-back-button");
    const historyList = $("history-list");
    const historyBackButton = $("history-back-button");
    const playerNameForm = $("player-name-form");
    const playerNameInput = $("player-name-input");
    const playerNameDisplay = $("player-name-display");
    const playerNameMessage = $("player-name-message");
    const personalBestPreview = $("personal-best-preview");
    const personalBestResult = $("personal-best-result");
    const shareXButton = $("share-x-button");
    const shareXStatus = $("share-x-status");

    const categoryButtons =
        document.querySelectorAll(".selection-button[data-category]");

    const difficultyButtons =
        document.querySelectorAll(".selection-button[data-difficulty]");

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
    const genreAnalysisList = $("genre-analysis-list");

    const retryButton = $("retry-button");
    const reviewWrongButton = $("review-wrong-button");
    const homeButton = $("home-button");
    const resultBadge = $("result-badge");
    const resultHeading = $("result-heading");


    // =====================================
    // ゲーム状態
    // =====================================

    const state = {

        category: "all",
        difficulty: "all",
        requestedCount: 10,
        playerName: "",

        questions: [],
        responses: [],
        reviewQuestions: [],
        mode: "normal",

        currentIndex: 0,

        correct: 0,
        incorrect: 0,

        answered: false,

        startedAt: null,
        finishedAt: null

    };


    // =====================================
    // カテゴリ名
    // =====================================

    const categoryLabels = {

        all: "総合",
        mail: "メール",
        sms: "SMS",
        web: "Webサイト",
        phone: "電話"

    };

    const difficultyLabels = {
        all: "すべて",
        "初級": "初級",
        "中級": "中級",
        "上級": "上級",
        "鬼級": "鬼級"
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

        window.scrollTo(0, 0);

    }


    // =====================================
    // ボタン選択
    // =====================================

    function selectButton(buttons, selectedButton) {

        buttons.forEach((button) => {

            const selected = button === selectedButton;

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

        if (state.difficulty !== "all") {
            if (typeof getQuestionsByDifficulty !== "function") {
                return 0;
            }

            return getQuestionsByDifficulty(
                state.difficulty,
                state.category
            ).length;
        }

        return QUESTIONS.filter((question) => {
            return state.category === "all" ||
                question.category === state.category;
        }).length;

    }


    // =====================================
    // 設定メッセージ
    // =====================================

    function updateSetupMessage() {

        const available = getAvailableCount();

        const actual = Math.min(
            state.requestedCount,
            available
        );
        updatePersonalBestPreview(actual);
        const selectionLabel =
            `${categoryLabels[state.category]} / ` +
            `${difficultyLabels[state.difficulty]}`;

        if (available === 0) {

            setupMessage.textContent =
                "問題データを読み込めませんでした。";

            beginTrainingButton.disabled = true;

            return;
        }

        beginTrainingButton.disabled = false;

        if (state.requestedCount > available) {

            setupMessage.textContent =
                `${selectionLabel}は` +
                `${available}問収録されています。` +
                `今回は${actual}問を出題します。`;

        } else {

            setupMessage.textContent =
                `${selectionLabel}から` +
                `${actual}問をランダム出題します。`;

        }

    }


    // =====================================
    // カテゴリ選択
    // =====================================

    categoryButtons.forEach((button) => {

        button.addEventListener("click", () => {

            state.category = button.dataset.category;

            selectButton(
                categoryButtons,
                button
            );

            updateSetupMessage();

        });

    });

    difficultyButtons.forEach((button) => {

        button.addEventListener("click", () => {

            state.difficulty = button.dataset.difficulty;

            selectButton(
                difficultyButtons,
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
    // HTML要素生成
    // =====================================

    function createElement(tag, className = "", text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = String(text);
        }

        return element;

    }

    function formatReceivedAt(value) {
        if (typeof value !== "string") {
            return "受信日時情報なし";
        }

        const match = value.match(
            /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/
        );
        if (!match) {
            return "受信日時情報なし";
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const hour = Number(match[4]);
        const minute = Number(match[5]);
        const date = new Date(Date.UTC(year, month - 1, day));

        if (
            month < 1 || month > 12 ||
            date.getUTCMonth() !== month - 1 ||
            date.getUTCDate() !== day ||
            hour > 23 ||
            minute > 59
        ) {
            return "受信日時情報なし";
        }

        return `${month}月${day}日 ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    }

    function formatCallDuration(value) {
        let totalSeconds;

        if (typeof value === "number" && Number.isFinite(value)) {
            totalSeconds = Math.floor(value);
        } else if (typeof value === "string") {
            const clockMatch = value.match(/^(\d+):([0-5]\d)$/);
            const secondsMatch = value.match(/^(\d+(?:\.\d+)?)\s*(?:秒|s)?$/i);

            if (clockMatch) {
                totalSeconds =
                    Number(clockMatch[1]) * 60 + Number(clockMatch[2]);
            } else if (secondsMatch) {
                totalSeconds = Math.floor(Number(secondsMatch[1]));
            }
        }

        if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
            return "通話時間情報なし";
        }

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function metadataText(value, fallback) {
        return value === null ||
            typeof value === "undefined" ||
            String(value).trim() === ""
            ? fallback
            : String(value);
    }

    function trainingUrlText(value) {
        if (typeof value !== "string") {
            return "訓練用URL情報なし";
        }

        const trimmed = value.trim();
        return /^https?:\/\/(?:[a-z0-9-]+\.)+invalid(?:[:/][^\s]*)?$/i.test(trimmed)
            ? trimmed
            : "訓練用URL情報なし";
    }


    // =====================================
    // iPhone風ステータスバー
    // =====================================

    function createStatusBar() {

        const bar = createElement(
            "div",
            "iphone-statusbar"
        );

        bar.append(
            createElement("span", "", "9:41"),
            createElement("span", "", "●●●  Wi-Fi  ▰")
        );

        return bar;

    }


    // =====================================
    // iPhone風ヘッダー
    // =====================================

    function createAppHeader(title) {

        const header = createElement(
            "div",
            "iphone-app-header"
        );

        header.append(
            createElement("span", "", "‹ 戻る"),
            createElement("strong", "", title),
            createElement("span", "", "•••")
        );

        return header;

    }


    // =====================================
    // SMS画面
    // =====================================

    function createSMSView(content, question = {}) {

        const view = createElement(
            "div",
            "iphone-sms-view"
        );

        view.appendChild(
            createAppHeader("メッセージ")
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-sender",
                metadataText(question.sender, "送信者情報なし")
            )
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-date",
                `電話番号：${metadataText(question.phoneNumber, "電話番号情報なし")}`
            )
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-date",
                formatReceivedAt(question.receivedAt)
            )
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-message-bubble",
                content
            )
        );

        return view;

    }


    // =====================================
    // メール画面
    // =====================================

    function createMailView(content, question = {}) {

        const view = createElement(
            "div",
            "iphone-mail-view"
        );

        view.appendChild(
            createAppHeader("メール")
        );

        const lines = content.split("\n");

        const subjectLine = lines.find((line) => {
            return line.startsWith("件名：");
        });

        const subject = subjectLine
            ? subjectLine.replace("件名：", "")
            : "受信メール";

        const body = lines.filter((line) => {
            return line !== subjectLine;
        }).join("\n").replace(/^\n+|\n+$/g, "");

        view.appendChild(
            createElement(
                "h3",
                "iphone-mail-subject",
                subject
            )
        );

        const senderDetails = createElement(
            "div",
            "iphone-mail-sender"
        );
        senderDetails.append(
            createElement(
                "span",
                "",
                `差出人：${metadataText(question.sender, "差出人情報なし")}`
            ),
            document.createElement("br"),
            createElement(
                "span",
                "",
                `メールアドレス：${metadataText(question.senderAddress, "メールアドレス情報なし")}`
            ),
            document.createElement("br"),
            createElement(
                "span",
                "",
                `受信日時：${formatReceivedAt(question.receivedAt)}`
            )
        );
        view.appendChild(senderDetails);

        view.appendChild(
            createElement(
                "div",
                "iphone-mail-body",
                body
            )
        );

        const toolbar = createElement(
            "div",
            "iphone-mail-toolbar"
        );
        toolbar.append(
            createElement("span", "", "↩ 返信"),
            createElement("span", "", "↪ 転送"),
            createElement("span", "", "▱ アーカイブ")
        );
        view.appendChild(toolbar);

        return view;

    }


    // =====================================
    // Safari風Web画面
    // =====================================

    function createWebView(content, question = {}) {

        const view = createElement(
            "div",
            "iphone-safari"
        );

        view.appendChild(
            createAppHeader("Safari")
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-addressbar",
                trainingUrlText(question.url)
            )
        );

        const page = createElement(
            "div",
            "iphone-web-content"
        );

        page.append(
            createElement(
                "h3",
                "",
                metadataText(question.title, "Webサイトの確認")
            ),
            createElement(
                "p",
                "",
                content
            )
        );

        view.appendChild(page);

        return view;

    }


    // =====================================
    // 電話画面
    // =====================================

    function createPhoneView(content, question = {}) {

        const view = createElement(
            "div",
            "iphone-call"
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-call-title",
                "通話記録"
            )
        );

        view.appendChild(
            createElement(
                "div",
                "iphone-caller",
                metadataText(question.sender, "発信者情報なし")
            )
        );

        const callStatus = createElement(
            "div",
            "iphone-call-status"
        );
        callStatus.append(
            createElement(
                "span",
                "",
                `電話番号：${metadataText(question.phoneNumber, "番号非表示")}`
            ),
            document.createElement("br"),
            createElement(
                "span",
                "",
                `通話時間：${formatCallDuration(question.callDuration)}`
            )
        );
        view.appendChild(callStatus);

        view.appendChild(
            createElement(
                "div",
                "iphone-call-transcript",
                content
            )
        );

        const controls = createElement(
            "div",
            "iphone-call-controls"
        );

        const endCallButton = createElement(
            "span",
            "iphone-call-end"
        );
        endCallButton.setAttribute("aria-hidden", "true");

        const endCallIcon = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );
        endCallIcon.setAttribute("viewBox", "0 0 24 24");
        endCallIcon.setAttribute("width", "28");
        endCallIcon.setAttribute("height", "28");
        endCallIcon.setAttribute("aria-hidden", "true");
        endCallIcon.setAttribute("focusable", "false");

        const endCallPath = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path"
        );
        endCallPath.setAttribute(
            "d",
            "M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.85 1.12-2.6 1.86-.2.2-.45.3-.72.3-.29 0-.55-.11-.76-.32L.29 11.06C.11 10.86 0 10.59 0 10.3s.11-.56.32-.76C3.45 6.56 7.53 4.7 12 4.7c4.47 0 8.55 1.86 11.68 4.84.21.2.32.47.32.76s-.11.56-.32.76l-2.47 2.47c-.2.21-.47.32-.76.32-.27 0-.52-.1-.72-.3-.75-.74-1.62-1.37-2.6-1.86-.33-.16-.56-.51-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"
        );
        endCallPath.setAttribute("fill", "currentColor");
        endCallIcon.appendChild(endCallPath);
        endCallButton.appendChild(endCallIcon);

        controls.append(
            createElement("span", "", "🔇"),
            createElement("span", "", "⌨"),
            createElement("span", "", "🔊"),
            endCallButton
        );

        view.appendChild(controls);

        return view;

    }


    // =====================================
    // 問題内容表示
    // =====================================

    function displayQuestionContent(text, category, question = {}) {

        questionContent.replaceChildren();

        questionContent.className =
            "question-content iphone-preview";

        const content = String(text ?? "");

        const frame = createElement(
            "div",
            "iphone-frame"
        );

        frame.appendChild(
            createStatusBar()
        );

        let view;

        switch (category) {

            case "sms":

                view = createSMSView(content, question);
                break;

            case "mail":

                view = createMailView(content, question);
                break;

            case "web":

                view = createWebView(content, question);
                break;

            case "phone":

                view = createPhoneView(content, question);
                break;

            default:

                view = createElement(
                    "div",
                    "iphone-mail-body",
                    content
                );

        }

        frame.appendChild(view);

        questionContent.appendChild(frame);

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
            question.content,
            question.category,
            question
        );

        showScreen("quiz-screen");

    }


    // =====================================
    // 訓練開始
    // =====================================

    function shuffleQuestions(questions) {

        const shuffled = questions.slice();

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(
                Math.random() * (i + 1)
            );
            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];
        }

        return shuffled;

    }

    function getBalancedQuestions(count) {

        const categories = ["mail", "sms", "web", "phone"];
        const pools = {};
        const selectedByCategory = {};

        categories.forEach((category) => {
            if (state.difficulty === "all") {
                const available = QUESTIONS.filter((question) => {
                    return question.category === category;
                }).length;
                pools[category] = getQuestions(
                    category,
                    available
                );
            } else {
                pools[category] = shuffleQuestions(
                    getQuestionsByDifficulty(
                        state.difficulty,
                        category
                    )
                );
            }

            selectedByCategory[category] = [];
        });

        const available = categories.reduce((total, category) => {
            return total + pools[category].length;
        }, 0);
        const target = Math.min(count, available);
        let selectedCount = 0;

        while (selectedCount < target) {
            const eligible = categories.filter((category) => {
                return selectedByCategory[category].length <
                    pools[category].length;
            });

            if (eligible.length === 0) {
                break;
            }

            const leastSelected = Math.min(
                ...eligible.map((category) => {
                    return selectedByCategory[category].length;
                })
            );
            const leastFilled = eligible.filter((category) => {
                return selectedByCategory[category].length === leastSelected;
            });
            const category = leastFilled[
                Math.floor(Math.random() * leastFilled.length)
            ];
            const nextIndex =
                selectedByCategory[category].length;

            selectedByCategory[category].push(
                pools[category][nextIndex]
            );
            selectedCount++;
        }

        const selected = [];
        categories.forEach((category) => {
            selected.push(...selectedByCategory[category]);
        });

        return shuffleQuestions(selected);

    }

    function startTraining() {

        if (
            typeof getQuestions !== "function" ||
            typeof getWrongQuestions !== "function" ||
            (
                state.difficulty !== "all" &&
                typeof getQuestionsByDifficulty !== "function"
            )
        ) {

            setupMessage.textContent =
                "questions.jsが読み込まれていません。";

            return;
        }

        const available = getAvailableCount();
        const actualCount = Math.min(
            state.requestedCount,
            available
        );
        let selectedQuestions;

        if (state.category === "all") {
            selectedQuestions = getBalancedQuestions(actualCount);
        } else if (state.difficulty === "all") {
            selectedQuestions = getQuestions(
                state.category,
                actualCount
            );
        } else {
            const pool = getQuestionsByDifficulty(
                state.difficulty,
                state.category
            );

            selectedQuestions = shuffleQuestions(pool).slice(
                0,
                actualCount
            );
        }

        if (
            !Array.isArray(selectedQuestions) ||
            selectedQuestions.length === 0
        ) {

            setupMessage.textContent =
                "出題できる問題がありません。";

            return;
        }

        state.questions = selectedQuestions;
        state.responses = [];
        state.reviewQuestions = [];
        state.mode = "normal";
        reviewWrongButton.hidden = true;

        state.currentIndex = 0;

        state.correct = 0;
        state.incorrect = 0;

        state.answered = false;

        state.startedAt = Date.now();
        state.finishedAt = null;

        renderQuestion();

    }

    function startReview() {

        if (state.reviewQuestions.length === 0) {
            return;
        }

        state.mode = "review";
        state.questions = shuffleQuestions(state.reviewQuestions);
        state.responses = [];
        reviewWrongButton.hidden = true;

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

        state.responses.push({
            questionId: question.id,
            isCorrect: isCorrect
        });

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

        const explanationBox = explanationText.parentElement;
        const previousPoints = explanationBox.querySelector(
            ".suspicious-points"
        );
        if (previousPoints) {
            previousPoints.remove();
        }

        if (
            Array.isArray(question.suspiciousPoints) &&
            question.suspiciousPoints.length > 0
        ) {
            const pointsSection = createElement(
                "div",
                "suspicious-points"
            );
            pointsSection.appendChild(
                createElement("h3", "", "確認ポイント")
            );

            const pointsList = createElement("ul");
            question.suspiciousPoints.forEach((point) => {
                if (
                    point !== null &&
                    typeof point !== "undefined" &&
                    String(point).trim() !== ""
                ) {
                    pointsList.appendChild(
                        createElement("li", "", point)
                    );
                }
            });

            if (pointsList.childElementCount > 0) {
                pointsSection.appendChild(pointsList);
                explanationBox.appendChild(pointsSection);
            }
        }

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

    function renderGenreAnalysis() {

        genreAnalysisList.replaceChildren();

        if (typeof getGenreStatistics !== "function") {
            console.error(
                "ジャンル別成績の集計関数が読み込まれていません。"
            );
            genreAnalysisList.textContent =
                "ジャンル別成績を表示できません。";
            return;
        }

        const statistics = getGenreStatistics(state.responses);
        const categories = state.category === "all"
            ? ["mail", "sms", "web", "phone"]
            : [state.category];

        categories.forEach((category) => {
            const result = statistics[category];
            const label = categoryLabels[category];
            const hasQuestions = result.total > 0;
            const row = createElement(
                "div",
                "genre-stat-row"
            );
            const header = createElement(
                "div",
                "genre-stat-header"
            );

            header.append(
                createElement("strong", "genre-stat-name", label),
                createElement(
                    "span",
                    "genre-stat-count",
                    hasQuestions
                        ? `正解 ${result.correct} / 出題 ${result.total}`
                        : ""
                ),
                createElement(
                    "span",
                    "genre-stat-rate",
                    hasQuestions
                        ? `${result.accuracy}%`
                        : "未出題"
                )
            );

            const bar = createElement(
                "div",
                "genre-stat-bar"
            );
            bar.setAttribute(
                "role",
                hasQuestions ? "progressbar" : "img"
            );
            bar.setAttribute(
                "aria-label",
                hasQuestions
                    ? `${label}の正答率 ${result.accuracy}%`
                    : `${label}は未出題`
            );

            if (hasQuestions) {
                bar.setAttribute("aria-valuemin", "0");
                bar.setAttribute("aria-valuemax", "100");
                bar.setAttribute(
                    "aria-valuenow",
                    String(result.accuracy)
                );

                const fill = createElement(
                    "div",
                    "genre-stat-fill"
                );
                fill.style.width = `${result.accuracy}%`;
                bar.appendChild(fill);
            }

            row.append(header, bar);
            genreAnalysisList.appendChild(row);
        });

    }


    // =====================================
    // 成績保存
    // =====================================

    function saveResult(result) {

        try {

            const key = result.mode === "review"
                ? "phishing_hunter_review_history"
                : "phishing_hunter_history";

            const saved = JSON.parse(
                localStorage.getItem(key) || "[]"
            );

            const history =
                Array.isArray(saved) ? saved : [];

            history.unshift(result);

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

    function formatHistoryDate(value) {

        const timestamp = Date.parse(value);

        if (!Number.isFinite(timestamp)) {
            return "日時不明";
        }

        return new Date(timestamp).toLocaleString(
            "ja-JP",
            {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }

    function renderHistory() {

        historyList.replaceChildren();

        const readHistory = (key) => {
            const raw = localStorage.getItem(key);
            const records = raw === null ? [] : JSON.parse(raw);

            if (!Array.isArray(records)) {
                throw new Error(`成績履歴の形式が不正です: ${key}`);
            }

            return records.filter((record) => {
                return record && typeof record === "object";
            });
        };

        let history;

        try {
            const normalHistory = readHistory(
                "phishing_hunter_history"
            ).map((record) => {
                return Object.assign({}, record, {
                    mode: record.mode || "normal"
                });
            });
            const reviewHistory = readHistory(
                "phishing_hunter_review_history"
            ).map((record) => {
                return Object.assign({}, record, {
                    mode: "review"
                });
            });

            history = normalHistory.concat(reviewHistory);
        } catch (error) {
            console.warn(
                "成績履歴の読み込みに失敗しました。",
                error
            );
            historyList.textContent =
                "成績履歴を読み込めませんでした。";
            return;
        }

        const timestamp = (record) => {
            const value = Date.parse(record.date);
            return Number.isFinite(value) ? value : 0;
        };

        history.sort((a, b) => timestamp(b) - timestamp(a));

        const recentHistory = history.slice(0, 20);

        if (recentHistory.length === 0) {
            historyList.textContent =
                "成績履歴はまだありません。訓練を完了すると、ここに表示されます。";
            return;
        }

        recentHistory.forEach((record) => {
            const total = Number.isFinite(Number(record.total))
                ? Number(record.total)
                : null;
            const correct = Number.isFinite(Number(record.correct))
                ? Number(record.correct)
                : null;
            const score = Number.isFinite(Number(record.score))
                ? Number(record.score)
                : total > 0 && correct !== null
                    ? Math.round((correct / total) * 100)
                    : null;
            const category =
                categoryLabels[record.category] || "不明";
            const difficulty =
                difficultyLabels[record.difficulty] || "未記録";
            const entry = createElement(
                "article",
                "history-entry"
            );
            const heading = createElement(
                "div",
                "history-entry-heading"
            );
            const mode = record.mode === "review"
                ? "復習"
                : "通常訓練";
            const date = createElement(
                "time",
                "history-entry-date",
                formatHistoryDate(record.date)
            );

            if (typeof record.date === "string") {
                date.dateTime = record.date;
            }

            heading.append(
                createElement("strong", "history-entry-mode", mode),
                date
            );

            const details = createElement(
                "div",
                "history-entry-details"
            );
            details.append(
                createElement("span", "", `ジャンル：${category}`),
                createElement("span", "", `難易度：${difficulty}`),
                createElement(
                    "span",
                    "",
                    `問題数：${total === null ? "—" : `${total}問`}`
                ),
                createElement(
                    "span",
                    "",
                    `正解数：${correct === null ? "—" : `${correct} / ${total ?? "—"}`}`
                ),
                createElement(
                    "span",
                    "history-entry-score",
                    `正答率：${score === null ? "—" : `${score}%`}`
                )
            );

            entry.append(heading, details);
            historyList.appendChild(entry);
        });

    }


    // =====================================
    // ベストスコア
    // =====================================

    function getBestScore(
        category = state.category,
        difficulty = state.difficulty,
        total = state.questions.length
    ) {

        const history = JSON.parse(
            localStorage.getItem("phishing_hunter_history") || "[]"
        );
        const personalBests = JSON.parse(
            localStorage.getItem("phishing_hunter_personal_bests") || "[]"
        );

        if (!Array.isArray(history) || !Array.isArray(personalBests)) {
            throw new TypeError("成績履歴の形式が正しくありません。");
        }

        const matchingResults = history.concat(personalBests).filter((item) => {

            return (
                item &&
                item.mode !== "review" &&
                item.category === category &&
                item.difficulty === difficulty &&
                Number(item.total) === Number(total) &&
                Number.isFinite(Number(item.score))
            );

        });

        if (matchingResults.length === 0) {
            return null;
        }

        return Math.max(
            ...matchingResults.map((item) => Number(item.score))
        );

    }


    function savePersonalBest(result) {

        try {

            const saved = JSON.parse(
                localStorage.getItem("phishing_hunter_personal_bests") || "[]"
            );

            if (!Array.isArray(saved)) {
                throw new TypeError("自己ベストの形式が正しくありません。");
            }

            const personalBests = saved;
            const matchingIndex = personalBests.findIndex((item) => {
                return (
                    item &&
                    item.mode !== "review" &&
                    item.category === result.category &&
                    item.difficulty === result.difficulty &&
                    Number(item.total) === Number(result.total)
                );
            });
            const existingScore = matchingIndex === -1
                ? null
                : Number.isFinite(
                    Number(personalBests[matchingIndex].score)
                )
                    ? Number(personalBests[matchingIndex].score)
                    : null;

            if (
                matchingIndex === -1 ||
                !Number.isFinite(existingScore) ||
                result.score > existingScore
            ) {
                const bestRecord = {
                    mode: "normal",
                    category: result.category,
                    difficulty: result.difficulty,
                    total: result.total,
                    score: result.score,
                    date: result.date
                };

                if (matchingIndex === -1) {
                    personalBests.push(bestRecord);
                } else {
                    personalBests[matchingIndex] = bestRecord;
                }
            }

            localStorage.setItem(
                "phishing_hunter_personal_bests",
                JSON.stringify(personalBests)
            );

            return true;

        } catch (error) {

            console.warn("自己ベストを保存できませんでした。", error);
            return false;

        }

    }


    function updatePersonalBestPreview(total) {

        const selectionLabel =
            `${categoryLabels[state.category]} / ` +
            `${difficultyLabels[state.difficulty]} / ${total}問`;

        if (total === 0) {
            personalBestPreview.textContent =
                "この設定の自己ベスト：出題できる問題がありません。";

            return;
        }

        try {

            const bestScore = getBestScore(
                state.category,
                state.difficulty,
                total
            );

            personalBestPreview.textContent =
                bestScore === null
                    ? `この設定の自己ベスト：記録なし（${selectionLabel}）`
                    : `この設定の自己ベスト：${bestScore}%（${selectionLabel}）`;

        } catch (error) {

            console.warn("自己ベストを読み込めませんでした。", error);
            personalBestPreview.textContent =
                "この設定の自己ベストを読み込めませんでした。";

        }

    }


    // =====================================
    // 結果メッセージ
    // =====================================

    function getResultMessage(score, bestScore, bestAvailable) {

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

        if (
            state.mode === "normal" &&
            bestAvailable &&
            (bestScore === null || score > bestScore)
        ) {

            message +=
                "\n今回の設定で自己ベスト更新！";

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

        let previousBest = null;
        let bestAvailable = true;
        let bestStatusError = "";

        if (state.mode === "normal") {
            try {
                previousBest = getBestScore(
                    state.category,
                    state.difficulty,
                    total
                );
            } catch (error) {
                bestAvailable = false;
                bestStatusError = "自己ベストを読み込めませんでした。";
                console.warn("自己ベストを読み込めませんでした。", error);
            }
        }

        finalScore.textContent = score;

        correctCount.textContent =
            `${state.correct} / ${total}`;

        incorrectCount.textContent =
            `${state.incorrect} / ${total}`;

        accuracyRate.textContent =
            `${score}%`;

        shareXStatus.textContent = "";
        renderGenreAnalysis();

        state.reviewQuestions =
            getWrongQuestions(state.responses);
        reviewWrongButton.hidden =
            state.reviewQuestions.length === 0;
        resultBadge.textContent =
            state.mode === "review"
                ? "REVIEW COMPLETE"
                : "TRAINING COMPLETE";
        resultHeading.textContent =
            state.mode === "review"
                ? "復習終了！"
                : "訓練終了！";

        const result = {

            date: new Date().toISOString(),

            mode: state.mode,

            category: state.category,

            difficulty: state.difficulty,

            total: total,

            correct: state.correct,

            incorrect: state.incorrect,

            score: score,

            elapsedSeconds: elapsedSeconds

        };

        saveResult(result);

        if (
            state.mode === "normal" &&
            !savePersonalBest(result)
        ) {
            bestAvailable = false;
            bestStatusError = "自己ベストを保存できませんでした。";
        }

        if (state.mode === "review") {
            personalBestResult.textContent =
                "復習モードは自己ベストの対象外です。";
        } else if (!bestAvailable) {
            personalBestResult.textContent = bestStatusError;
        } else {
            const bestScore =
                previousBest === null
                    ? score
                    : Math.max(score, previousBest);
            personalBestResult.textContent =
                `今回の設定の自己ベスト：${bestScore}% ` +
                `（${categoryLabels[state.category]} / ` +
                `${difficultyLabels[state.difficulty]} / ${total}問）`;
        }

        resultMessage.textContent =
            getResultMessage(
                score,
                previousBest,
                bestAvailable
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

    playerNameForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const playerName = sanitizePlayerName(playerNameInput.value);
        const characterCount = Array.from(playerName).length;

        if (characterCount < 1 || characterCount > 16) {
            playerNameMessage.textContent =
                "プレイヤーネームは1〜16文字で入力してください。";

            return;
        }

        try {
            localStorage.setItem(
                "phishing_hunter_player_name",
                playerName
            );
            state.playerName = playerName;
            updatePlayerNameDisplay();
            playerNameInput.value = playerName;
            playerNameMessage.textContent =
                "プレイヤーネームを保存しました。";
        } catch (error) {
            console.warn("プレイヤーネームを保存できませんでした。", error);
            playerNameMessage.textContent =
                "名前を保存できませんでした。ブラウザの保存設定を確認してください。";
        }

    });

    shareXButton.addEventListener("click", () => {

        const publicUrl = getPublicAppUrl();

        if (!publicUrl) {
            shareXStatus.textContent =
                "公開URLを確認できません。HTTPSで公開したサイトからお試しください。";

            return;
        }

        const playerName = state.playerName || "ゲスト";
        const modeLabel =
            state.mode === "review" ? "復習" : "通常訓練";
        const postText =
            `${playerName}さんのPHISHING HUNTER ${modeLabel}結果\n` +
            `正答率：${calculateScore()}%（${state.questions.length}問）\n` +
            publicUrl;
        const composeUrl =
            new URL("https://twitter.com/intent/tweet");

        composeUrl.searchParams.set("text", postText);
        window.open(
            composeUrl.toString(),
            "_blank",
            "noopener,noreferrer"
        );

        shareXStatus.textContent =
            "Xの投稿画面を開きました。内容を確認してから投稿してください。";

    });

    historyButton.addEventListener("click", () => {

        renderHistory();
        showScreen("history-screen");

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

    reviewWrongButton.addEventListener(
        "click",
        startReview
    );


    retryButton.addEventListener("click", () => {

        updateSetupMessage();

        showScreen("mode-screen");

    });


    homeButton.addEventListener("click", () => {

        showScreen("home-screen");

    });

    historyBackButton.addEventListener("click", () => {

        showScreen("home-screen");

    });


    // =====================================
    // 初期化
    // =====================================

    function initialize() {

        showScreen("home-screen");

        loadPlayerName();
        updateSetupMessage();

        console.log(
            "PHISHING HUNTER Ver.1.1 起動完了"
        );

        if (typeof QUESTIONS !== "undefined") {

            console.log(
                `問題数：${QUESTIONS.length}問`
            );

        }

    }

    function sanitizePlayerName(value) {

        return String(value || "")
            .replace(/[\u0000-\u001F\u007F]/g, "")
            .trim();

    }


    function updatePlayerNameDisplay() {

        playerNameDisplay.textContent =
            `プレイヤー：${state.playerName || "ゲスト"}`;

    }


    function loadPlayerName() {

        try {

            const savedName = localStorage.getItem(
                "phishing_hunter_player_name"
            );
            const playerName = sanitizePlayerName(savedName);
            const characterCount = Array.from(playerName).length;

            if (characterCount >= 1 && characterCount <= 16) {
                state.playerName = playerName;
                playerNameInput.value = playerName;
            }

        } catch (error) {

            console.warn("プレイヤーネームを読み込めませんでした。", error);
            playerNameMessage.textContent =
                "保存済みの名前を読み込めませんでした。";

        }

        updatePlayerNameDisplay();

    }


    function getPublicAppUrl() {

        const canonicalLink =
            document.querySelector('link[rel="canonical"]');
        const candidates = [
            canonicalLink ? canonicalLink.href : "",
            window.location.href
        ];

        for (const candidate of candidates) {

            if (!candidate) {
                continue;
            }

            try {

                const url = new URL(candidate);
                const hostname = url.hostname.toLowerCase();
                const isLocalHost =
                    hostname === "localhost" ||
                    hostname.endsWith(".localhost") ||
                    hostname === "127.0.0.1" ||
                    hostname === "::1" ||
                    hostname === "[::1]" ||
                    hostname.endsWith(".local");

                if (
                    url.protocol !== "https:" ||
                    isLocalHost ||
                    url.username ||
                    url.password
                ) {
                    continue;
                }

                url.search = "";
                url.hash = "";

                return url.toString();

            } catch (error) {
                console.warn("公開URLを解析できませんでした。", error);
                continue;
            }

        }

        return null;

    }

    initialize();

});