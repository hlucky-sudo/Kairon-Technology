<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Metodo no permitido.']);
    exit;
}

$recipient = 'kairon@kairontechnology.com';

function clean_text(string $value): string
{
    $value = trim($value);
    $value = str_replace(["\r", "\n"], ' ', $value);
    return filter_var($value, FILTER_SANITIZE_FULL_SPECIAL_CHARS);
}

$name = clean_text($_POST['name'] ?? '');
$email = trim((string) ($_POST['email'] ?? ''));
$service = clean_text($_POST['service'] ?? '');
$subjectField = clean_text($_POST['subject'] ?? '');
$source = clean_text($_POST['source'] ?? 'Formulario web');
$message = trim((string) ($_POST['message'] ?? ''));

if ($name === '' || $email === '' || $message === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'message' => 'Faltan campos obligatorios.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'message' => 'El email no es valido.']);
    exit;
}

$subjectBase = $subjectField !== '' ? $subjectField : ($service !== '' ? $service : 'Consulta desde la web');
$subject = 'Kairon - ' . $subjectBase . ' - ' . $name;
$body = implode("\n", array_filter([
    'Nombre: ' . $name,
    'Email: ' . $email,
    $service !== '' ? 'Necesidad: ' . $service : '',
    'Origen: ' . $source,
    '',
    'Mensaje:',
    $message,
]));

$headers = [
    'From: Kairon Web <no-reply@kairontechnology.com>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . phpversion(),
];

$sent = mail($recipient, $subject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'No se pudo enviar el mensaje desde el servidor.']);
    exit;
}

echo json_encode(['ok' => true, 'message' => 'Mensaje enviado correctamente.']);
