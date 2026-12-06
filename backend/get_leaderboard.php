<?php
require_once "cors.php";
require_once "db.php";

header("Content-Type: application/json");

$sql = "SELECT
            anonymous_id,
            SUM(score) AS total_score,
            SUM(total_questions) AS total_questions,
            COUNT(id) AS quizzes_played
        FROM quiz_results
        WHERE anonymous_id IS NOT NULL
          AND anonymous_id != ''
        GROUP BY anonymous_id
        ORDER BY total_score DESC, quizzes_played DESC
        LIMIT 50";

$result = mysqli_query($conn, $sql);

if (!$result) {
    echo json_encode([
        "success" => false,
        "message" => "Unable to fetch leaderboard"
    ]);
    exit;
}

$leaderboard = [];
$rank = 1;

while ($row = mysqli_fetch_assoc($result)) {
    $row["rank"] = $rank++;
    $leaderboard[] = $row;
}

echo json_encode([
    "success" => true,
    "count" => count($leaderboard),
    "leaderboard" => $leaderboard
]);

mysqli_close($conn);
?>
