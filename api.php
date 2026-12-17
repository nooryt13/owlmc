<?php
// Apna strong password yahan likho (kam se kam 10 characters)
const PASSWORD = 'owlmcteam@321#';

function stop($code, $msg) { http_response_code($code); exit($msg); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') stop(405, 'POST only');
if (PASSWORD === 'CHANGE_ME' || strlen(PASSWORD) < 10) stop(500, 'api.php mein password set karo');
if (!hash_equals(PASSWORD, (string)($_POST['password'] ?? ''))) { sleep(3); stop(403, 'Galat password'); }

$f = $_FILES['html'] ?? null;
if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 3000000) stop(400, 'File upload fail');
$html = file_get_contents($f['tmp_name']);
if (strpos($html, 'id="owl-data"') === false || strpos($html, '</html>') === false) stop(400, 'File adhoori hai');

$index = __DIR__ . '/index.html';
$dir = __DIR__ . '/backups';
if (!is_dir($dir)) mkdir($dir, 0755);
file_put_contents("$dir/.htaccess", "Require all denied\n");
if (file_exists($index)) copy($index, "$dir/index-" . date('Ymd-His') . '.html');

if (file_put_contents("$index.tmp", $html, LOCK_EX) === false || !rename("$index.tmp", $index)) stop(500, 'Save nahi hua, folder permission check karo');
echo 'OK';
