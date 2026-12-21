<?php
define('ADMIN', 1);
require __DIR__ . '/lib.php';
start();
$setup = !is_file(DATA . '/config.php');
$state = $setup ? 'setup' : (!empty($_SESSION['ok']) ? 'app' : 'login');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
?><!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Админка блога — Маневр Плюс</title><link rel="icon" href="../favicon.ico"><link rel="stylesheet" href="assets/admin.css"></head>
<body><div id="app"></div>
<script>window.BOOT=<?= json_encode(['state' => $state, 'csrf' => $_SESSION['csrf']]) ?>;</script>
<?php if ($state === 'app'): foreach (['editorjs', 'header', 'list', 'image', 'quote', 'table', 'delimiter', 'marker', 'inline-code'] as $f): ?>
<script src="assets/vendor/<?= $f ?>.umd.js"></script>
<?php endforeach; endif; ?>
<script src="assets/admin.js"></script></body></html>
