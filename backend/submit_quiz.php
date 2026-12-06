<?php
require_once "cors.php";
require_once "db.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

if (
    !isset($data["anonymous_id"]) ||
    !isset($data["quiz_id"]) ||
    !isset($data["answers"]) ||
    !is_array($data["answers"])
) {
    echo json_encode([
        "success" => false,
        "message" => "Required data is missing"
    ]);
    exit;
}

$anonymous_id = trim($data["anonymous_id"]);
$quiz_id = filter_var($data["quiz_id"], FILTER_VALIDATE_INT);
$answers = $data["answers"];

if (
    $anonymous_id === "" ||
    strlen($anonymous_id) > 32 ||
    !$quiz_id ||
    $quiz_id < 1
) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid player or quiz details"
    ]);
    exit;
}

// Fetch correct answers from database
$sql = "SELECT id, correct_option
        FROM questions
        WHERE quiz_id = ?";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "i", $quiz_id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

$total_questions = 0;
$score = 0;

while ($row = mysqli_fetch_assoc($result)) {
    $total_questions++;

    $question_id = $row["id"];
    $correct_option = strtoupper(trim($row["correct_option"]));

    if (
        isset($answers[$question_id]) &&
        strtoupper(trim($answers[$question_id])) === $correct_option
    ) {
        $score++;
    }
}

mysqli_stmt_close($stmt);

if ($total_questions === 0) {
    echo json_encode([
        "success" => false,
        "message" => "Quiz not found or has no questions"
    ]);
    exit;
}

// Save quiz result
$sql = "INSERT INTO quiz_results
        (quiz_id, score, total_questions, anonymous_id)
        VALUES (?, ?, ?, ?)";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "iiis",
    $quiz_id,
    $score,
    $total_questions,
    $anonymous_id
);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "success" => true,
        "message" => "Quiz submitted successfully",
        "anonymous_id" => $anonymous_id,
        "score" => $score,
        "total_questions" => $total_questions,
        "result_id" => mysqli_insert_id($conn)
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Could not save quiz result"
    ]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
