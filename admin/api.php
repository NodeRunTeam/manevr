<?php
define('ADMIN', 1);
require __DIR__ . '/lib.php';
start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function out($d, $c = 200) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
$a = $_GET['a'] ?? '';
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
$in = json_decode(file_get_contents('php://input'), true) ?: [];

// ---- до входа: первая настройка и вход ----
if ($a === 'setup' && $post) {
    if (is_file(DATA . '/config.php')) out(['error' => 'Админка уже настроена'], 400);
    $code = trim((string)@file_get_contents(DATA . '/setup.txt'));
    if ($code === '' || !hash_equals($code, trim($in['code'] ?? ''))) out(['error' => 'Неверный код установки (файл admin/data/setup.txt)'], 403);
    $pw = (string)($in['password'] ?? '');
    if (strlen($pw) < 10) out(['error' => 'Пароль должен быть не короче 10 символов'], 400);
    cfg_save(['hash' => password_hash($pw, PASSWORD_DEFAULT), 'site_url' => (is_https() ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'localhost')]);
    @unlink(DATA . '/setup.txt');
    session_regenerate_id(true); $_SESSION['ok'] = 1;
    out(['ok' => 1]);
}
if ($a === 'login' && $post) {
    $w = throttle('check');
    if ($w) out(['error' => 'Слишком много попыток. Подождите ' . ceil($w / 60) . ' мин.'], 429);
    $c = cfg();
    if (!empty($c['hash']) && password_verify((string)($in['password'] ?? ''), $c['hash'])) { throttle('ok'); session_regenerate_id(true); $_SESSION['ok'] = 1; out(['ok' => 1]); }
    throttle('fail'); usleep(400000);
    out(['error' => 'Неверный пароль'], 403);
}

// ---- только после входа ----
if (empty($_SESSION['ok'])) out(['error' => 'auth'], 401);
if ($post && !hash_equals($_SESSION['csrf'] ?? '', $_SERVER['HTTP_X_CSRF'] ?? '')) out(['error' => 'Сессия устарела, обновите страницу'], 403);

switch ($a) {
    case 'list':
        $r = []; foreach (posts_all() as $p) $r[] = ['slug' => $p['slug'], 'title' => $p['title'], 'status' => $p['status'], 'date' => $p['date']];
        out(['posts' => $r]);
    case 'get':
        $p = post_load($_GET['slug'] ?? ''); if (!$p) out(['error' => 'Статья не найдена'], 404);
        out(['post' => $p]);
    case 'save':
        $title = trim((string)($in['title'] ?? '')); if ($title === '') out(['error' => 'Укажите заголовок'], 400);
        $status = ($in['status'] ?? '') === 'published' ? 'published' : 'draft';
        $old = (string)($in['old_slug'] ?? ''); $existing = valid_slug($old) ? post_load($old) : null;
        $slug = trim((string)($in['slug'] ?? '')); $slug = $slug !== '' ? slugify($slug) : slugify($title);
        if (!$existing || $slug !== $old) { $b = $slug; $n = 2; while (is_file(POSTS . "/$slug.json")) $slug = $b . '-' . $n++; }
        $content = $in['content'] ?? ['blocks' => []];
        if (!is_array($content) || !isset($content['blocks']) || strlen(json_encode($content)) > 3000000) out(['error' => 'Некорректное содержимое статьи'], 400);
        if ($status === 'published' && !count($content['blocks'])) out(['error' => 'Статья пустая: добавьте текст'], 400);
        $date = $existing['date'] ?? date('Y-m-d');
        if (!empty($in['date']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $in['date'])) $date = $in['date'];
        $p = ['slug' => $slug, 'title' => $title, 'description' => trim((string)($in['description'] ?? '')),
              'cover' => safe_url($in['cover'] ?? '') ? $in['cover'] : '', 'cover_alt' => trim((string)($in['cover_alt'] ?? '')),
              'status' => $status, 'date' => $date, 'created' => $existing['created'] ?? date('c'), 'updated' => date('c'), 'content' => $content];
        post_store($p);
        if ($existing && $old !== $slug) { @unlink(POSTS . "/$old.json"); remove_page($old); }
        if ($status === 'published') write_page($p); else remove_page($slug);
        $e = build_list(); build_sitemap();
        out(['ok' => 1, 'slug' => $slug, 'status' => $status, 'url' => site_base() . '/blog/' . $slug . '/', 'warn' => $e]);
    case 'delete':
        $s = (string)($in['slug'] ?? ''); if (!valid_slug($s)) out(['error' => 'Неверный адрес'], 400);
        @unlink(POSTS . "/$s.json"); remove_page($s); $e = build_list(); build_sitemap(); out(['ok' => 1, 'warn' => $e]);
    case 'upload':
        if (!$post) out(['error' => 'POST'], 405);
        out(upload_image());
    case 'rebuild':
        out(['ok' => 1, 'warn' => rebuild_all()]);
    case 'env':
        $c = []; foreach (env_check() as $x) $c[] = ['name' => $x[0], 'ok' => (bool)$x[1], 'hint' => $x[2]];
        out(['checks' => $c, 'site_url' => cfg()['site_url'] ?? '']);
    case 'settings':
        $u = rtrim(trim((string)($in['site_url'] ?? '')), '/');
        if (!preg_match('~^https?://[a-z0-9.-]+(:\d+)?$~i', $u)) out(['error' => 'Адрес сайта в виде https://example.ru'], 400);
        $c = cfg(); $c['site_url'] = $u; cfg_save($c); out(['ok' => 1, 'warn' => rebuild_all()]);
    case 'logout':
        $_SESSION = []; session_destroy(); out(['ok' => 1]);
}
out(['error' => 'Неизвестное действие'], 404);
