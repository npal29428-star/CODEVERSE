
<?php
require_once "cors.php";
require_once "db.php";

header("Content-Type: application/json");

$sql = "SELECT id, title, language, difficulty,
               total_questions, time_limit
        FROM quizzes
        ORDER BY id ASC";

$result = mysqli_query($conn, $sql);

if (!$result) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
    exit;
}

$quizzes = [];

while ($row = mysqli_fetch_assoc($result)) {
    $quizzes[] = $row;
}

echo json_encode([
    "success" => true,
    "count" => count($quizzes),
    "quizzes" => $quizzes
]);

mysqli_close($conn);
?>
