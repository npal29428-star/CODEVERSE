<?php
require_once "cors.php";
require_once "db.php";

header("Content-Type: application/json");

if (!isset($_GET["anonymous_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "Anonymous ID is required"
    ]);
    exit;
}

$anonymous_id = trim($_GET["anonymous_id"]);

if ($anonymous_id === "" || strlen($anonymous_id) > 32) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid Anonymous ID"
    ]);
    exit;
}

$sql = "SELECT
            anonymous_id,
            COUNT(id) AS quizzes_played,
            SUM(score) AS total_score,
            SUM(total_questions) AS total_questions,
            MAX(attempted_at) AS last_played
        FROM quiz_results
        WHERE anonymous_id = ?
        GROUP BY anonymous_id";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "s", $anonymous_id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$player = mysqli_fetch_assoc($result);

if ($player) {
    echo json_encode([
        "success" => true,
        "player" => $player
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Player not found"
    ]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
