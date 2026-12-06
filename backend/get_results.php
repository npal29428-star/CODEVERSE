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
            qr.id,
            qr.quiz_id,
            q.title AS quiz_title,
            q.language,
            q.difficulty,
            qr.score,
            qr.total_questions,
            qr.attempted_at
        FROM quiz_results qr
        LEFT JOIN quizzes q ON qr.quiz_id = q.id
        WHERE qr.anonymous_id = ?
        ORDER BY qr.attempted_at DESC";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param($stmt, "s", $anonymous_id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

$results = [];

while ($row = mysqli_fetch_assoc($result)) {
    $results[] = $row;
}

echo json_encode([
    "success" => true,
    "count" => count($results),
    "results" => $results
]);

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
