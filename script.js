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
    // カテゴリ名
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

        if (state.category === "all") {
            return QUESTIONS.length;
        }

        return QUESTIONS.filter((question) => {
            return question.category === state.category;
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

            state.category = button.dataset.category;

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

    function getWebPageType(title, content) {
        const scenario = `${title || ""} ${content || ""}`.toLowerCase();

        if (/(ログイン|認証|口座|銀行|パスワード|本人確認)/.test(scenario)) {
            return "login";
        }
        if (/(通販|購入|商品|注文|ショッピング|販売|返金|チケット)/.test(scenario)) {
            return "shop";
        }
        if (/(警告|通知|凍結|不正|未納|セキュリティ|ウイルス|差押)/.test(scenario)) {
            return "warning";
        }
        return "general";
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
            `iphone-web-content iphone-web-${getWebPageType(question.title, content)}`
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

        if (
            !Array.isArray(selectedQuestions) ||
            selectedQuestions.length === 0
        ) {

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
    // ベストスコア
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

            message +=
                "\n今回のモードでベストスコア達成！";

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
            "PHISHING HUNTER Ver.1.1 起動完了"
        );

        if (typeof QUESTIONS !== "undefined") {

            console.log(
                `問題数：${QUESTIONS.length}問`
            );

        }

    }

    initialize();

});