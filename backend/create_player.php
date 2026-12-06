
<?php
header("Access-Control-Allow-Origin: http://127.0.0.1:3000");
header("Access-Control-Allow-Headers: Content-Type");
require_once "db.php";

header("Content-Type: application/json");

try {
    $player_id = "Player-" . strtoupper(bin2hex(random_bytes(8)));

    $sql = "INSERT INTO users (player_id) VALUES (?)";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "s", $player_id);
    mysqli_stmt_execute($stmt);

    echo json_encode([
        "success" => true,
        "anonymous_id" => $player_id,
        "message" => "Player created successfully"
    ]);

    mysqli_stmt_close($stmt);

} catch (Throwable $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Could not create player"
    ]);
}

mysqli_close($conn);
?>
