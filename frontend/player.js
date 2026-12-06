async function getPlayerID() {
    let playerID = localStorage.getItem("codeverse_player_id");

    if (playerID) {
        return playerID;
    }

    const response = await fetch(
        "http://localhost/CODEVERSE/create_player.php"
    );

    const data = await response.json();

    if (data.success) {
        playerID = data.anonymous_id;
        localStorage.setItem("codeverse_player_id", playerID);
        return playerID;
    }

    throw new Error("Unable to create player ID");
}
let currentPlayerID = null;

document.addEventListener("DOMContentLoaded", async () => {
    try {
        currentPlayerID = await getPlayerID();

        console.log("CODEVERSE Player ID:", currentPlayerID);
    } catch (error) {
        console.error("Player Error:", error);
    }
});