<?php
require_once "cors.php";
require_once "db.php";

header("Content-Type: application/json");

if (!isset($_GET["quiz_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "Quiz ID is required"
    ]);
    exit;
}

$quiz_id = filter_var(
    $_GET["quiz_id"],
    FILTER_VALIDATE_INT
);

if (!$quiz_id || $quiz_id < 1) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid Quiz ID"
    ]);
    exit;
}

$sql = "SELECT id, question_text, option_a,
        option_b, option_c, option_d,
        explanation, category
        FROM questions
        WHERE quiz_id = ?";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "i", $quiz_id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

$questions = [];

while ($row = mysqli_fetch_assoc($result)) {
    $questions[] = $row;
}

echo json_encode([
    "success" => true,
    "count" => count($questions),
    "questions" => $questions
]);

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
