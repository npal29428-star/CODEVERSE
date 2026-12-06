
<?php
require_once "cors.php";
require_once "db.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

if (
    !isset($data["quiz_id"]) ||
    !isset($data["question_id"]) ||
    !isset($data["selected_option"])
) {
    echo json_encode([
        "success" => false,
        "message" => "Required data is missing"
    ]);
    exit;
}

$quiz_id = filter_var($data["quiz_id"], FILTER_VALIDATE_INT);
$question_id = filter_var($data["question_id"], FILTER_VALIDATE_INT);
$selected = strtoupper(trim($data["selected_option"]));

if (
    !$quiz_id || !$question_id ||
    !in_array($selected, ["A", "B", "C", "D"])
) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid answer details"
    ]);
    exit;
}

$sql = "SELECT correct_option, explanation
        FROM questions
        WHERE id = ? AND quiz_id = ?";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "ii", $question_id, $quiz_id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$row = mysqli_fetch_assoc($result);

if (!$row) {
    echo json_encode([
        "success" => false,
        "message" => "Question not found"
    ]);
    exit;
}

$correct = strtoupper(trim($row["correct_option"]));

echo json_encode([
    "success" => true,
    "is_correct" => ($selected === $correct),
    "correct_option" => $correct,
    "explanation" => $row["explanation"]
]);

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
