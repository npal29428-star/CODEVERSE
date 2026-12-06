
/* =========================================
   CODEVERSE - DATABASE CONNECTED QUIZ
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. GET QUIZ ID FROM URL

    const params = new URLSearchParams(window.location.search);
    const quizId = params.get("quiz_id");

    // 2. HTML ELEMENTS

    const categoryName = document.getElementById("categoryName");
    const timerElement = document.getElementById("timer");
    const questionNumber = document.getElementById("questionNumber");
    const progressPercent = document.getElementById("progressPercent");
    const progressFill = document.getElementById("progressFill");
    const difficultyLabel = document.getElementById("difficultyLabel");
    const questionText = document.getElementById("questionText");
    const codeBox = document.getElementById("codeBox");
    const optionsList = document.getElementById("optionsList");
    const explanation = document.getElementById("explanation");
    const answerStatus = document.getElementById("answerStatus");
    const explanationText = document.getElementById("explanationText");
    const nextButton = document.getElementById("nextButton");
    const questionLimitElement = document.getElementById("questionLimit");

    // 3. QUIZ VARIABLES

    let questions = [];
    let allQuestions = [];
    let currentQuestionIndex = 0;
    let selectedAnswer = null;
    let answers = {};
    let timeLeft = 30;
    let timerInterval = null;
    let quizFinished = false;
    let quizInfo = {};

    // 4. GET OR CREATE PLAYER ID

    async function getPlayerID() {

        let playerID = localStorage.getItem("codeverse_player_id");

        if (playerID) {
            return playerID;
        }

        const response = await fetch(
            "http://localhost/CODEVERSE/create_player.php"
        );

        const data = await response.json();

        if (!data.success) {
            throw new Error("Unable to create player ID");
        }

        playerID = data.anonymous_id;

        localStorage.setItem("codeverse_player_id", playerID);

        return playerID;
    }

    // 5. LOAD QUIZ FROM DATABASE

    async function loadQuiz() {

        try {

            if (!quizId || !/^\d+$/.test(quizId)) {
                showError("Invalid Quiz ID.");
                return;
            }

            const [quizResponse, questionResponse] = await Promise.all([

                fetch("http://localhost/CODEVERSE/get_quizzes.php"),

                fetch(
                    "http://localhost/CODEVERSE/get_questions.php?quiz_id=" +
                    encodeURIComponent(quizId)
                )

            ]);

            const quizData = await quizResponse.json();
            const questionData = await questionResponse.json();

            if (!quizData.success || !questionData.success) {
                showError("Unable to load quiz data.");
                return;
            }

            quizInfo = quizData.quizzes.find(
                quiz => String(quiz.id) === String(quizId)
            );

            if (!quizInfo) {
                showError("Quiz not found.");
                return;
            }

            if (!questionData.questions || questionData.questions.length === 0) {
                showError("No questions available for this quiz.");
                return;
            }

            // Convert database questions

            allQuestions = questionData.questions.map(question => ({

                id: question.id,

                question: question.question_text,

                options: [
                    question.option_a,
                    question.option_b,
                    question.option_c,
                    question.option_d
                ],

                explanation: question.explanation || "",
                category: question.category || "",
                code: ""

            }));

            if (categoryName) {
                categoryName.textContent = quizInfo.title;
            }

            if (difficultyLabel) {
                difficultyLabel.textContent = quizInfo.difficulty;
            }

            // Apply selected question limit immediately

            applyQuestionLimit();

            // Listen for dropdown changes

            if (questionLimitElement) {

                questionLimitElement.addEventListener(
                    "change",
                    applyQuestionLimit
                );

            }

        } catch (error) {

            console.error("Quiz Loading Error:", error);

            showError("Database connection failed. Please check XAMPP.");

        }
    }

    // 6. APPLY QUESTION LIMIT

    function applyQuestionLimit() {

        if (allQuestions.length === 0) {
            return;
        }

        const selectedLimit = Number(
            questionLimitElement?.value || 20
        );

        // Always use the complete question list

        questions = allQuestions.slice(0, selectedLimit);

        // Restart quiz from question 1

        currentQuestionIndex = 0;
        selectedAnswer = null;
        answers = {};
        quizFinished = false;

        clearInterval(timerInterval);

        loadQuestion();
    }

    // 7. UPDATE PROGRESS

    function updateProgress() {

        const percentage = Math.round(
            (currentQuestionIndex / questions.length) * 100
        );

        if (questionNumber) {

            questionNumber.textContent =
                `Question ${currentQuestionIndex + 1} of ${questions.length}`;

        }

        if (progressPercent) {
            progressPercent.textContent = percentage + "%";
        }

        if (progressFill) {
            progressFill.style.width = percentage + "%";
        }
    }

    // 8. LOAD QUESTION

    function loadQuestion() {

        if (currentQuestionIndex >= questions.length) {
            finishQuiz();
            return;
        }

        selectedAnswer = null;
        timeLeft = 30;

        const question = questions[currentQuestionIndex];

        updateProgress();

        if (questionText) {
            questionText.textContent = question.question;
        }

        if (codeBox) {

            codeBox.textContent = question.code || "";

            codeBox.style.display =
                question.code ? "block" : "none";

        }

        if (optionsList) {
            optionsList.innerHTML = "";
        }

        if (explanation) {
            explanation.classList.add("hidden");
        }

        if (answerStatus) {
            answerStatus.textContent = "";
        }

        if (explanationText) {
            explanationText.textContent = "";
        }

        if (nextButton) {

            nextButton.disabled = true;

            nextButton.textContent = "Check Answer →";

            nextButton.style.display = "inline-block";

        }

        question.options.forEach((option, index) => {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "option-btn";

            button.textContent = option;

            button.addEventListener("click", function () {

                selectAnswer(index);

            });

            optionsList.appendChild(button);

        });

        startTimer();
    }

    // 9. SELECT ANSWER WITH CORRECT / WRONG CHECKING

    async function selectAnswer(index) {

        if (selectedAnswer !== null || quizFinished) {
            return;
        }

        clearInterval(timerInterval);

        selectedAnswer = index;

        const question = questions[currentQuestionIndex];

        const optionLetters = ["A", "B", "C", "D"];

        const optionButtons =
            optionsList.querySelectorAll(".option-btn");

        // Disable all options

        optionButtons.forEach(button => {
            button.disabled = true;
        });

        // Save selected answer

        if (index >= 0) {
            answers[question.id] = optionLetters[index];
        } else {
            answers[question.id] = "";
        }

        if (answerStatus) {
            answerStatus.textContent = "Checking Answer...";
        }

        if (explanationText) {
            explanationText.textContent = "Please wait...";
        }

        if (explanation) {
            explanation.classList.remove("hidden");
        }

        // Handle timeout

        if (index === -1) {

            if (answerStatus) {
                answerStatus.textContent = "Time's Up!";
            }

            if (explanationText) {

                explanationText.textContent =
                    question.explanation || "No explanation available.";

            }

        } else {

            try {

                const response = await fetch(
                    "http://localhost/CODEVERSE/check_answer.php",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({

                            quiz_id: Number(quizId),

                            question_id: Number(question.id),

                            selected_option: optionLetters[index]

                        })
                    }
                );

                const data = await response.json();

                if (!data.success) {
                    throw new Error(
                        data.message || "Answer checking failed"
                    );
                }

                // Highlight correct answer in green

                const correctIndex =
                    optionLetters.indexOf(data.correct_option);

                if (correctIndex !== -1) {

                    optionButtons[correctIndex].classList.add("correct");

                }

                // Highlight wrong selected answer in red

                if (!data.is_correct) {

                    optionButtons[index].classList.add("wrong");

                }

                // Show answer status

                if (answerStatus) {

                    answerStatus.textContent = data.is_correct
                        ? "✓ Correct Answer!"
                        : "✗ Wrong Answer!";

                }

                // Show explanation

                if (explanationText) {

                    explanationText.textContent =
                        data.explanation || "No explanation available.";

                }

            } catch (error) {

                console.error("Answer Checking Error:", error);

                if (answerStatus) {
                    answerStatus.textContent = "Answer Recorded";
                }

                if (explanationText) {

                    explanationText.textContent =
                        "Answer checking failed. Please check your PHP connection.";

                }
            }
        }

        // Update next button

        if (nextButton) {

            nextButton.disabled = false;

            nextButton.textContent =
                currentQuestionIndex === questions.length - 1
                    ? "Finish Quiz →"
                    : "Next Question →";

        }
    }

    // 10. TIMER

    function startTimer() {

        clearInterval(timerInterval);

        if (timerElement) {
            timerElement.textContent = "00:30";
        }

        timerInterval = setInterval(function () {

            timeLeft--;

            if (timerElement) {

                timerElement.textContent =
                    "00:" + String(timeLeft).padStart(2, "0");

            }

            if (timeLeft <= 0) {

                clearInterval(timerInterval);

                if (selectedAnswer === null) {
                    selectAnswer(-1);
                }

            }

        }, 1000);
    }

    // 11. NEXT QUESTION

    window.nextQuestion = function () {

        if (selectedAnswer === null || quizFinished) {
            return;
        }

        currentQuestionIndex++;

        loadQuestion();
    };

    // 12. FINISH QUIZ AND SAVE RESULT

    async function finishQuiz() {

        if (quizFinished) return;

        quizFinished = true;

        clearInterval(timerInterval);

        if (nextButton) {
            nextButton.disabled = true;
        }

        try {

            const playerID = await getPlayerID();

            const response = await fetch(
                "http://localhost/CODEVERSE/submit_quiz.php",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        anonymous_id: playerID,

                        quiz_id: Number(quizId),

                        answers: answers

                    })
                }
            );

            const data = await response.json();

            if (!data.success) {

                throw new Error(
                    data.message || "Result submission failed"
                );

            }

            // Server-calculated score

            const score = Number(data.score);

            const totalQuestions = Number(data.total_questions);

            const percentage = totalQuestions > 0
                ? Math.round((score / totalQuestions) * 100)
                : 0;

            const result = {

                id: data.result_id,

                playerId: playerID,

                playerName: "Player",

                date: new Date().toISOString(),

                language: quizInfo.language,

                category: quizInfo.title,

                difficulty: quizInfo.difficulty,

                score: score,

                total: totalQuestions,

                xp: score * 10,

                percentage: percentage

            };

            let history = [];

            try {

                history = JSON.parse(
                    localStorage.getItem("quizHistory")
                ) || [];

                if (!Array.isArray(history)) {
                    history = [];
                }

            } catch (error) {

                history = [];

            }

            history.push(result);

            localStorage.setItem(
                "latestQuizResult",
                JSON.stringify(result)
            );

            localStorage.setItem(
                "quizHistory",
                JSON.stringify(history)
            );

            window.location.href = "result.html";

        } catch (error) {

            console.error("Submission Error:", error);

            quizFinished = false;

            if (nextButton) {

                nextButton.disabled = false;

                nextButton.textContent = "Retry Submission";

            }

            if (questionText) {

                questionText.textContent =
                    "Could not save your result. Please try again.";

            }

        }
    }

    // 13. EXIT QUIZ

    window.exitQuiz = function () {

        const confirmExit = confirm(
            "Are you sure you want to exit this quiz?"
        );

        if (confirmExit) {

            clearInterval(timerInterval);

            window.location.href = "practice.html";

        }
    };

    // 14. SHOW ERROR

    function showError(message) {

        if (questionText) {
            questionText.textContent = message;
        }

        if (optionsList) {
            optionsList.innerHTML = "";
        }

        if (codeBox) {
            codeBox.style.display = "none";
        }

        if (nextButton) {

            nextButton.disabled = true;

            nextButton.style.display = "none";

        }

        if (timerElement) {
            timerElement.textContent = "--:--";
        }

        if (questionNumber) {
            questionNumber.textContent = "No questions available";
        }

        if (progressPercent) {
            progressPercent.textContent = "0%";
        }

        if (progressFill) {
            progressFill.style.width = "0%";
        }

    }

    // 15. START QUIZ

    loadQuiz();

});
