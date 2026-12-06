
/* =========================================
   CODEVERSE - MAIN JAVASCRIPT
   Common functionality for all pages
========================================= */

console.log("Welcome to CODEVERSE!");

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       1. ACTIVE NAVIGATION
    ===================================== */

    const currentPage = window.location.pathname
        .split("/")
        .pop();

    document.querySelectorAll("nav a").forEach(link => {

        const linkPage = link.getAttribute("href");

        if (linkPage === currentPage) {
            link.classList.add("active");
        }

    });


    /* =====================================
       2. LOCAL STORAGE HELPERS
    ===================================== */

    function getQuizHistory() {

        try {
            return JSON.parse(
                localStorage.getItem("quizHistory")
            ) || [];
        } catch (error) {
            console.error("Quiz history error:", error);
            return [];
        }

    }


    /* =====================================
       3. PROFILE SECTION
    ===================================== */

    const userName = document.getElementById("userName");

    const savedName = localStorage.getItem("profileName");

    if (userName) {
        userName.textContent = savedName || "Code Learner";
    }

    window.editProfile = function () {

        const currentName =
            localStorage.getItem("profileName") || "Code Learner";

        const newName = prompt(
            "Enter your username:",
            currentName
        );

        if (newName === null) return;

        const cleanName = newName.trim();

        if (!cleanName) {
            alert("Please enter a valid username.");
            return;
        }

        localStorage.setItem("profileName", cleanName);

        if (userName) {
            userName.textContent = cleanName;
        }

    };


    /* =====================================
       4. PROFILE STATISTICS
    ===================================== */

    const quizHistory = getQuizHistory();

    const totalQuizzes = quizHistory.length;

    const totalCorrect = quizHistory.reduce(
        (sum, quiz) => sum + Number(quiz.score || 0),
        0
    );

    const totalQuestions = quizHistory.reduce(
        (sum, quiz) => sum + Number(quiz.total || 0),
        0
    );

    const totalXP = totalCorrect * 10;

    const highestScore = quizHistory.reduce(
        (max, quiz) => Math.max(max, Number(quiz.score || 0)),
        0
    );

    const averageAccuracy = totalQuestions
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : 0;


    // Profile statistics

    const totalQuizzesElement =
        document.getElementById("totalQuizzes");

    const highestScoreElement =
        document.getElementById("highestScore");

    const totalXPElement =
        document.getElementById("totalXP");

    const averageAccuracyElement =
        document.getElementById("averageAccuracy");


    if (totalQuizzesElement) {
        totalQuizzesElement.textContent = totalQuizzes;
    }

    if (highestScoreElement) {
        highestScoreElement.textContent = highestScore;
    }

    if (totalXPElement) {
        totalXPElement.textContent = totalXP;
    }

    if (averageAccuracyElement) {
        averageAccuracyElement.textContent =
            averageAccuracy + "%";
    }


    /* =====================================
       5. QUIZ HISTORY
    ===================================== */

    const historyContainer =
        document.getElementById("quizHistory");

    if (historyContainer) {

        if (quizHistory.length > 0) {

            historyContainer.innerHTML = quizHistory
                .slice()
                .reverse()
                .map(quiz => `

                    <div class="history-item">

                        <div>
                            <strong>${quiz.category || "Quiz"}</strong>
                            <p>${quiz.difficulty || "Easy"}</p>
                        </div>

                        <span>
                            ${quiz.score}/${quiz.total}
                            (${quiz.percentage}%)
                        </span>

                    </div>

                `).join("");

        } else {

            historyContainer.innerHTML = `
                <p>No quiz history available yet.</p>
            `;

        }

    }


    /* =====================================
       6. PROGRESS OVERVIEW
    ===================================== */

    const completedQuizzes =
        document.getElementById("completedQuizzes");

    const overallAccuracy =
        document.getElementById("overallAccuracy");

    const earnedXP =
        document.getElementById("earnedXP");

    const chartAccuracy =
        document.getElementById("chartAccuracy");

    if (completedQuizzes) {
        completedQuizzes.textContent = totalQuizzes;
    }

    if (overallAccuracy) {
        overallAccuracy.textContent = averageAccuracy + "%";
    }

    if (earnedXP) {
        earnedXP.textContent = totalXP;
    }

    if (chartAccuracy) {
        chartAccuracy.textContent = averageAccuracy + "%";
    }


    // Circular chart

    const chartCircle = document.querySelector(".chart-circle");

    if (chartCircle) {

        chartCircle.style.background = `
            conic-gradient(
                #9b6cff 0%,
                #42b8ff ${averageAccuracy}%,
                #263552 ${averageAccuracy}% 100%
            )
        `;

    }


    /* =====================================
       7. LANGUAGE-WISE PROGRESS
    ===================================== */

    const languageContainer =
        document.getElementById("languageProgress");

    if (languageContainer) {

        const languageData = {};

        quizHistory.forEach(quiz => {

            const language = quiz.category || "Other";

            if (!languageData[language]) {

                languageData[language] = {
                    correct: 0,
                    total: 0
                };

            }

            languageData[language].correct +=
                Number(quiz.score || 0);

            languageData[language].total +=
                Number(quiz.total || 0);

        });


        if (Object.keys(languageData).length > 0) {

            languageContainer.innerHTML =
                Object.entries(languageData).map(([language, data]) => {

                    const percentage = data.total
                        ? Math.round(
                            (data.correct / data.total) * 100
                        )
                        : 0;

                    return `

                        <div class="language-item">

                            <div class="language-title">
                                <strong>${language}</strong>
                                <span>${percentage}%</span>
                            </div>

                            <div class="language-track">
                                <div class="language-fill"
                                     style="width:${percentage}%">
                                </div>
                            </div>

                        </div>

                    `;

                }).join("");

        } else {

            languageContainer.innerHTML = `
                <p>Complete quizzes to see your progress.</p>
            `;

        }

    }


    /* =====================================
       8. RECENT PROGRESS HISTORY
    ===================================== */

    const progressHistory =
        document.getElementById("progressHistory");

    if (progressHistory) {

        if (quizHistory.length > 0) {

            progressHistory.innerHTML = quizHistory
                .slice()
                .reverse()
                .slice(0, 5)
                .map(quiz => `

                    <div class="progress-history-item">

                        <div>
                            <strong>${quiz.category || "Quiz"}</strong>
                            <p>${quiz.difficulty || "Easy"}</p>
                        </div>

                        <span>
                            ${quiz.score}/${quiz.total} Correct
                        </span>

                    </div>

                `).join("");

        } else {

            progressHistory.innerHTML = `
                <p>No recent activity available.</p>
            `;

        }

    }


    /* =====================================
       9. LEARNING HUB VIDEO FILTER
    ===================================== */

    const courseSearch =
        document.getElementById("courseSearch");

    const categoryFilters =
        document.getElementById("categoryFilters");

    const videoCards =
        document.querySelectorAll(".video-card");

    const noCourses =
        document.getElementById("noCourses");


    // Run only on Learning Hub page

    if (
        courseSearch &&
        categoryFilters &&
        videoCards.length > 0
    ) {

        let selectedCategory = "All";

        function filterVideos() {

            const searchText =
                courseSearch.value.toLowerCase().trim();

            let visibleCount = 0;

            videoCards.forEach(card => {

                const tag = card.querySelector(".video-tag");
                const title = card.querySelector("h3");
                const description =
                    card.querySelector(".video-info p");

                const category = tag
                    ? tag.textContent.trim().toLowerCase()
                    : "";

                const videoTitle = title
                    ? title.textContent.toLowerCase()
                    : "";

                const videoDescription = description
                    ? description.textContent.toLowerCase()
                    : "";


                const matchesSearch =
                    videoTitle.includes(searchText) ||
                    category.includes(searchText) ||
                    videoDescription.includes(searchText);


                let matchesCategory =
                    selectedCategory === "All";

                if (selectedCategory === "C") {

                    matchesCategory =
                        category === "c" ||
                        category === "c programming" ||
                        category === "c++";

                } else if (selectedCategory !== "All") {

                    matchesCategory =
                        category === selectedCategory.toLowerCase();

                }


                if (matchesSearch && matchesCategory) {

                    card.style.display = "";
                    visibleCount++;

                } else {

                    card.style.display = "none";

                }

            });


            if (noCourses) {
                noCourses.hidden = visibleCount !== 0;
            }

        }


        // Search videos

        courseSearch.addEventListener(
            "input",
            filterVideos
        );


        // Filter by category

        categoryFilters.addEventListener("click", function (event) {

            const button = event.target.closest(".filter-btn");

            if (!button || !categoryFilters.contains(button)) {
                return;
            }

            selectedCategory =
                button.dataset.category || "All";


            categoryFilters
                .querySelectorAll(".filter-btn")
                .forEach(btn => {
                    btn.classList.remove("active");
                });

            button.classList.add("active");

            filterVideos();

        });


        // Initial display

        filterVideos();

    }

});
