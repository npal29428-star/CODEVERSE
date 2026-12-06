
console.log("CODEVERSE Leaderboard Loaded!");

document.addEventListener("DOMContentLoaded", function () {

    const topThree = document.getElementById("topThree");
    const leaderboardList = document.getElementById("leaderboardList");

    if (!topThree || !leaderboardList) return;

    // Generate a unique ID for this browser
    let playerId = localStorage.getItem("playerId");

    if (!playerId) {
        playerId = "Player-" + Math.floor(1000 + Math.random() * 9000);
        localStorage.setItem("playerId", playerId);
    }

    const icons = ["👑", "🥈", "🥉"];

    function getQuizHistory() {
        try {
            return JSON.parse(localStorage.getItem("quizHistory")) || [];
        } catch {
            return [];
        }
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));
    }

    function getFilteredQuizzes(type) {

        const history = getQuizHistory();
        const now = new Date();

        return history.filter(quiz => {

            if (type === "alltime") return true;

            if (!quiz.date) return false;

            const quizDate = new Date(quiz.date);

            if (isNaN(quizDate.getTime())) return false;

            const daysDifference =
                (now - quizDate) / (1000 * 60 * 60 * 24);

            if (type === "weekly") {
                return daysDifference >= 0 && daysDifference <= 7;
            }

            if (type === "monthly") {
                return daysDifference >= 0 && daysDifference <= 30;
            }

            return true;
        });
    }

    function getPlayerData(type) {

        const quizzes = getFilteredQuizzes(type);
        const players = {};

        quizzes.forEach(quiz => {

            const id = quiz.playerId || playerId;
            const name = quiz.playerName ||
                localStorage.getItem("profileName") ||
                "Code Learner";

            if (!players[id]) {
                players[id] = {
                    id: id,
                    name: name,
                    quizzes: 0,
                    xp: 0,
                    avatar: "👩‍💻"
                };
            }

            players[id].quizzes++;
            players[id].xp += Number(quiz.score || 0) * 10;
        });

        return Object.values(players);
    }

    function loadLeaderboard(type = "weekly") {

        const users = getPlayerData(type);

        users.sort((a, b) => b.xp - a.xp);

        if (users.length === 0) {

            topThree.innerHTML = `
                <p class="leaderboard-empty">
                    🏆 No rankings yet. Complete a quiz to appear here!
                </p>
            `;

            leaderboardList.innerHTML = `
                <p class="leaderboard-empty">
                    Your quiz rankings will appear here.
                </p>
            `;

            return;
        }

        topThree.innerHTML = users.slice(0, 3).map((user, index) => `
            <div class="top-user ${["first", "second", "third"][index]}">
                <div class="crown">${icons[index]}</div>
                <div class="user-avatar">${user.avatar}</div>
                <h3>${escapeHTML(user.name)}</h3>
                <p>${user.xp.toLocaleString()} XP</p>
                <div class="rank-number">0${index + 1}</div>
            </div>
        `).join("");

        leaderboardList.innerHTML = users.map((user, index) => `
            <div class="ranking-row">
                <span>#${index + 1}</span>

                <div class="coder-name">
                    <span class="coder-avatar">${user.avatar}</span>
                    ${escapeHTML(user.name)}
                </div>

                <span>${user.quizzes}</span>

                <span class="xp-points">
                    ${user.xp.toLocaleString()} XP
                </span>
            </div>
        `).join("");
    }

    window.showLeaderboard = function (type, button) {

        document.querySelectorAll(".leaderboard-tabs .tab")
            .forEach(tab => tab.classList.remove("active"));

        if (button) {
            button.classList.add("active");
        }

        loadLeaderboard(type);
    };

    loadLeaderboard("weekly");

});
