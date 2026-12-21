<?php
// Функции админки блога «Маневр Плюс». Прямое открытие файла запрещено.
if (!defined('ADMIN')) { http_response_code(403); exit; }

define('ROOT', realpath(__DIR__ . '/..'));
define('DATA', __DIR__ . '/data');
define('POSTS', DATA . '/posts');

function esc($s) { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function cfg() { static $c; if ($c === null) { $f = DATA . '/config.php'; $c = is_file($f) ? (include $f) : []; } return $c; }
function cfg_save($c) { file_put_contents(DATA . '/config.php', "<?php if(!defined('ADMIN'))exit;\nreturn " . var_export($c, true) . ";\n", LOCK_EX); }
function is_https() { return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'); }
function site_base() { $b = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/admin/api.php'))), '/'); return $b === '.' ? '' : $b; }
function site_url() { $c = cfg(); $u = $c['site_url'] ?? ''; return rtrim($u ?: ((is_https() ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/') . site_base(); }

function start() {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_set_cookie_params(['lifetime' => 0, 'path' => (site_base() ?: '') . '/admin/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => is_https()]);
    session_name('mp_admin');
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}

// --- защита от подбора пароля: 5 ошибок → блок на 15 минут ---
function throttle($act) {
    $f = DATA . '/login.json'; $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
    $d = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : [];
    $r = $d[$ip] ?? ['n' => 0, 't' => 0];
    if ($act === 'check') return ($r['n'] >= 5 && time() - $r['t'] < 900) ? 900 - (time() - $r['t']) : 0;
    if ($act === 'fail') $d[$ip] = ['n' => (time() - $r['t'] > 900 ? 0 : $r['n']) + 1, 't' => time()];
    if ($act === 'ok') unset($d[$ip]);
    file_put_contents($f, json_encode($d), LOCK_EX);
    return 0;
}

// --- вспомогательное ---
function slugify($s) {
    $map = ['а'=>'a','б'=>'b','в'=>'v','г'=>'g','д'=>'d','е'=>'e','ё'=>'e','ж'=>'zh','з'=>'z','и'=>'i','й'=>'y','к'=>'k','л'=>'l','м'=>'m','н'=>'n','о'=>'o','п'=>'p','р'=>'r','с'=>'s','т'=>'t','у'=>'u','ф'=>'f','х'=>'h','ц'=>'ts','ч'=>'ch','ш'=>'sh','щ'=>'sch','ъ'=>'','ы'=>'y','ь'=>'','э'=>'e','ю'=>'yu','я'=>'ya'];
    $s = function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s);
    $s = preg_replace('/[^a-z0-9]+/', '-', strtr($s, $map));
    $s = trim(substr($s, 0, 80), '-');
    return $s !== '' ? $s : 'stat-' . date('Ymd');
}
function valid_slug($s) { return is_string($s) && preg_match('/^[a-z0-9][a-z0-9-]{0,79}$/', $s); }
function ru_date($d) { $m = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']; $t = strtotime($d) ?: time(); return date('j', $t) . ' ' . $m[(int)date('n', $t)] . ' ' . date('Y', $t); }
function rrmdir($d) { if (!is_dir($d)) return; foreach (scandir($d) as $f) { if ($f === '.' || $f === '..') continue; $p = "$d/$f"; is_dir($p) ? rrmdir($p) : @unlink($p); } @rmdir($d); }

// --- безопасный текст: оставляем только b, i, u, a, mark, code, br ---
function inline($h) {
    $h = preg_replace('~<(script|style)\b.*?</\1>~is', '', (string)$h);
    $h = strip_tags($h, '<b><i><u><a><mark><code><br><strong><em>');
    if (trim($h) === '') return '';
    if (!class_exists('DOMDocument')) return esc(strip_tags($h));
    $d = new DOMDocument(); libxml_use_internal_errors(true);
    $d->loadHTML('<?xml encoding="utf-8"?><div>' . $h . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD); libxml_clear_errors();
    foreach ((new DOMXPath($d))->query('//*') as $n) {
        foreach (iterator_to_array($n->attributes) as $a) {
            $ok = ($n->nodeName === 'a' && $a->name === 'href' && preg_match('~^(https?://|mailto:|tel:|/|#)~i', trim($a->value)))
               || ($n->nodeName === 'mark' && $a->name === 'class' && $a->value === 'cdx-marker');
            if (!$ok) $n->removeAttribute($a->name);
        }
        if ($n->nodeName === 'a') { $n->setAttribute('rel', 'noopener'); if (preg_match('~^https?://~i', $n->getAttribute('href'))) $n->setAttribute('target', '_blank'); }
    }
    $o = ''; $root = $d->getElementsByTagName('div')->item(0);
    foreach ($root->childNodes as $c) $o .= $d->saveHTML($c);
    return $o;
}
function safe_url($u) { return is_string($u) && preg_match('~^(https?://|/)[^\s"\'<>]*$~', $u); }

// --- блоки Editor.js → HTML ---
function render_blocks($blocks) {
    $o = '';
    foreach ((array)$blocks as $b) {
        $t = $b['type'] ?? ''; $d = $b['data'] ?? [];
        if ($t === 'paragraph') { $x = inline($d['text'] ?? ''); if (trim(strip_tags($x)) !== '') $o .= "<p>$x</p>\n"; }
        elseif ($t === 'header') { $l = max(2, min(4, (int)($d['level'] ?? 2))); $o .= "<h$l>" . inline($d['text'] ?? '') . "</h$l>\n"; }
        elseif ($t === 'list') { $tag = ($d['style'] ?? '') === 'ordered' ? 'ol' : 'ul'; $o .= "<$tag>"; foreach ((array)($d['items'] ?? []) as $i) $o .= '<li>' . inline(is_array($i) ? ($i['content'] ?? '') : $i) . '</li>'; $o .= "</$tag>\n"; }
        elseif ($t === 'quote') { $c = inline($d['caption'] ?? ''); $o .= '<blockquote><p>' . inline($d['text'] ?? '') . '</p>' . ($c !== '' ? "<cite>$c</cite>" : '') . "</blockquote>\n"; }
        elseif ($t === 'delimiter') { $o .= "<hr>\n"; }
        elseif ($t === 'table') {
            $o .= '<div class="tw"><table>'; $rows = (array)($d['content'] ?? []);
            foreach ($rows as $k => $r) { $c = (!empty($d['withHeadings']) && $k === 0) ? 'th' : 'td'; $o .= '<tr>'; foreach ((array)$r as $cell) $o .= "<$c>" . inline($cell) . "</$c>"; $o .= '</tr>'; }
            $o .= "</table></div>\n";
        }
        elseif ($t === 'image') {
            $f = $d['file'] ?? []; $u = $f['url'] ?? ''; if (!safe_url($u)) continue;
            $cap = trim(strip_tags($d['caption'] ?? ''));
            $wh = (!empty($f['width']) && !empty($f['height'])) ? ' width="' . (int)$f['width'] . '" height="' . (int)$f['height'] . '"' : '';
            $o .= '<figure><img src="' . esc($u) . '" alt="' . esc($cap) . '" loading="lazy"' . $wh . '>' . ($cap !== '' ? '<figcaption>' . esc($cap) . '</figcaption>' : '') . "</figure>\n";
        }
    }
    return $o;
}

// --- записи ---
function post_load($slug) { if (!valid_slug($slug)) return null; $f = POSTS . "/$slug.json"; return is_file($f) ? json_decode(file_get_contents($f), true) : null; }
function post_store($p) { if (!is_dir(POSTS)) mkdir(POSTS, 0755, true); file_put_contents(POSTS . '/' . $p['slug'] . '.json', json_encode($p, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX); }
function posts_all($onlyPub = false) {
    $r = [];
    foreach (glob(POSTS . '/*.json') ?: [] as $f) { $p = json_decode(file_get_contents($f), true); if (!$p) continue; if ($onlyPub && ($p['status'] ?? '') !== 'published') continue; $r[] = $p; }
    usort($r, function ($a, $b) { return strcmp(($b['date'] ?? '') . ($b['updated'] ?? ''), ($a['date'] ?? '') . ($a['updated'] ?? '')); });
    return $r;
}

// --- сборка страницы статьи на основе существующей страницы сайта (шапка и подвал подтягиваются сами) ---
function abs_url($u, $base) { return preg_match('~^(#|/|[a-z][a-z0-9+.-]*:|//)~i', $u) ? $u : $base . '/' . $u; }
function build_page($p) {
    $base = site_base(); $su = site_url();
    $skf = is_file(ROOT . '/about.html') ? ROOT . '/about.html' : ROOT . '/index.html';
    $sk = file_get_contents($skf);
    $sk = preg_replace_callback('~\b(href|src)="([^"]*)"~', function ($m) use ($base) { return $m[1] . '="' . abs_url($m[2], $base) . '"'; }, $sk);
    $url = $su . '/blog/' . $p['slug'] . '/';
    $img = $su_img = !empty($p['cover']) ? (preg_match('~^https?://~', $p['cover']) ? $p['cover'] : rtrim(preg_replace('~' . preg_quote($base, '~') . '$~', '', $su), '/') . $p['cover']) : $su . '/assets/og.jpg';
    $title = $p['title'] . ' — блог автошколы «Маневр Плюс»';
    $desc = $p['description'] ?: mb_substr(trim(strip_tags(render_blocks($p['content']['blocks'] ?? []))), 0, 170);
    $ld = ['@context' => 'https://schema.org', '@graph' => [
        ['@type' => 'BlogPosting', 'headline' => $p['title'], 'description' => $desc, 'datePublished' => $p['date'], 'dateModified' => substr($p['updated'] ?? $p['date'], 0, 10), 'image' => $img, 'mainEntityOfPage' => $url,
         'author' => ['@type' => 'Organization', 'name' => 'Автошкола «Маневр Плюс»'], 'publisher' => ['@type' => 'Organization', 'name' => 'Автошкола «Маневр Плюс»', 'logo' => ['@type' => 'ImageObject', 'url' => $su . '/icon-512.png']]],
        ['@type' => 'BreadcrumbList', 'itemListElement' => [
            ['@type' => 'ListItem', 'position' => 1, 'name' => 'Главная', 'item' => $su . '/index.html'],
            ['@type' => 'ListItem', 'position' => 2, 'name' => 'Блог', 'item' => $su . '/blog.html'],
            ['@type' => 'ListItem', 'position' => 3, 'name' => $p['title'], 'item' => $url]]]]];
    $head = '<title>' . esc($title) . '</title><meta name="description" content="' . esc($desc) . '"><link rel="canonical" href="' . esc($url) . '">'
        . '<meta property="og:type" content="article"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Автошкола «Маневр Плюс»"><meta property="og:title" content="' . esc($title) . '"><meta property="og:description" content="' . esc($desc) . '"><meta property="og:url" content="' . esc($url) . '"><meta property="og:image" content="' . esc($img) . '"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' . esc($img) . '">'
        . '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>';
    $sk = preg_replace(['~<title>.*?</title>~s', '~<meta name="description"[^>]*>~', '~<link rel="canonical"[^>]*>~', '~<meta property="og:[^>]*>~', '~<meta name="twitter:[^>]*>~', '~<script type="application/ld\+json">.*?</script>~s'], '', $sk);
    $sk = preg_replace_callback('~<meta charset="utf-8">~', function ($m) use ($head) { return $m[0] . $head; }, $sk, 1);
    $sk = preg_replace('~data-view="[^"]*"~', 'data-view="blog"', $sk, 1);
    $crumbs = '<div class="w"><nav class="cr" id="cr" aria-label="Хлебные крошки"><a href="' . $base . '/index.html">Главная</a><span>/</span><a href="' . $base . '/blog.html">Блог</a><span>/</span><b>' . esc($p['title']) . '</b></nav></div>';
    $sk = preg_replace_callback('~<div class="w"[^>]*><nav class="cr" id="cr".*?</nav></div>~s', function () use ($crumbs) { return $crumbs; }, $sk, 1);
    $rel = '';
    $others = array_slice(array_values(array_filter(posts_all(true), function ($x) use ($p) { return $x['slug'] !== $p['slug']; })), 0, 3);
    if ($others) { $rel = '<h2 class="ah">Читайте также</h2><div class="rev">'; foreach ($others as $x) $rel .= post_card($x, $base . '/blog/'); $rel .= '</div>'; }
    $main = '<main><article class="sec vw post" itemscope itemtype="https://schema.org/BlogPosting"><div class="w"><h1 itemprop="headline">' . esc($p['title']) . '</h1>'
        . '<p class="pmeta"><time itemprop="datePublished" datetime="' . esc($p['date']) . '">' . ru_date($p['date']) . '</time></p>'
        . (!empty($p['cover']) ? '<img class="pcover" itemprop="image" src="' . esc($p['cover']) . '" alt="' . esc($p['cover_alt'] ?: $p['title']) . '">' : '')
        . '<div class="pbody" itemprop="articleBody">' . render_blocks($p['content']['blocks'] ?? []) . '</div>'
        . '<div class="bb"><a class="btn" href="' . $base . '/blog.html">← Все статьи</a><a class="btn k" href="' . $base . '/programs.html">Записаться на обучение</a></div>' . $rel . '</div></article></main>';
    return preg_replace_callback('~<main>.*?</main>~s', function () use ($main) { return $main; }, $sk, 1);
}
function post_card($p, $prefix) {
    return '<a class="card post-card" href="' . $prefix . esc($p['slug']) . '/">' . (!empty($p['cover']) ? '<img class="wp" src="' . esc($p['cover']) . '" alt="' . esc($p['cover_alt'] ?: $p['title']) . '" loading="lazy">' : '')
        . '<small>' . ru_date($p['date']) . '</small><b>' . esc($p['title']) . '</b><p>' . esc($p['description']) . '</p></a>';
}
function write_page($p) { $d = ROOT . '/blog/' . $p['slug']; if (!is_dir($d)) mkdir($d, 0755, true); file_put_contents($d . '/index.html', build_page($p), LOCK_EX); }
function remove_page($slug) { if (valid_slug($slug)) rrmdir(ROOT . '/blog/' . $slug); }

function build_list() {
    $f = ROOT . '/blog.html'; if (!is_file($f)) return 'Нет файла blog.html';
    $s = file_get_contents($f); if (strpos($s, '<!--POSTS-->') === false) return 'В blog.html нет меток <!--POSTS--> … <!--/POSTS-->';
    $h = ''; foreach (posts_all(true) as $p) $h .= post_card($p, 'blog/');
    if ($h === '') $h = '<p>Скоро здесь появятся статьи.</p>';
    $s = preg_replace_callback('~<!--POSTS-->.*?<!--/POSTS-->~s', function () use ($h) { return '<!--POSTS-->' . $h . '<!--/POSTS-->'; }, $s);
    file_put_contents($f, $s, LOCK_EX); return '';
}
function build_sitemap() {
    $f = ROOT . '/sitemap.xml'; if (!is_file($f)) return;
    $s = preg_replace('~\s*<url>\s*<loc>[^<]*/blog/[^<]+</loc>.*?</url>~s', '', file_get_contents($f)); $su = site_url(); $add = '';
    foreach (posts_all(true) as $p) $add .= "\n<url><loc>$su/blog/" . $p['slug'] . '/</loc><lastmod>' . substr($p['updated'] ?? $p['date'], 0, 10) . '</lastmod><priority>0.6</priority></url>';
    file_put_contents($f, str_replace('</urlset>', $add . "\n</urlset>", $s), LOCK_EX);
}
function rebuild_all() { foreach (posts_all(true) as $p) write_page($p); $e = build_list(); build_sitemap(); return $e; }

// --- загрузка картинок: проверка, уменьшение, WebP (или JPEG, если нет WebP) ---
function upload_image($field = 'image') {
    $f = $_FILES[$field] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) return ['success' => 0, 'message' => 'Файл не загрузился (проверьте upload_max_filesize на хостинге)'];
    if ($f['size'] > 12 * 1024 * 1024) return ['success' => 0, 'message' => 'Файл больше 12 МБ'];
    $i = @getimagesize($f['tmp_name']);
    if (!$i || !in_array($i[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_GIF, IMAGETYPE_WEBP], true)) return ['success' => 0, 'message' => 'Нужна картинка JPG, PNG, GIF или WebP'];
    $dir = ROOT . '/uploads/blog'; if (!is_dir($dir)) mkdir($dir, 0755, true);
    $name = date('Ymd') . '-' . bin2hex(random_bytes(4)); $w = $i[0]; $h = $i[1];
    if (function_exists('imagecreatefromstring')) {
        $im = @imagecreatefromstring(file_get_contents($f['tmp_name']));
        if (!$im) return ['success' => 0, 'message' => 'Не удалось прочитать картинку'];
        if ($w > 1600) { $nh = (int)round($h * 1600 / $w); $n = imagecreatetruecolor(1600, $nh); imagealphablending($n, false); imagesavealpha($n, true); imagecopyresampled($n, $im, 0, 0, 0, 0, 1600, $nh, $w, $h); $im = $n; $w = 1600; $h = $nh; }
        imagesavealpha($im, true);
        if (function_exists('imagewebp')) { $name .= '.webp'; imagewebp($im, "$dir/$name", 82); } else { $name .= '.jpg'; imagejpeg($im, "$dir/$name", 85); }
    } else {
        $ext = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_GIF => 'gif', IMAGETYPE_WEBP => 'webp'][$i[2]]; $name .= '.' . $ext; move_uploaded_file($f['tmp_name'], "$dir/$name");
    }
    return ['success' => 1, 'file' => ['url' => site_base() . '/uploads/blog/' . $name, 'width' => $w, 'height' => $h]];
}

function env_check() {
    $w = function ($p) { return file_exists($p) ? is_writable($p) : is_writable(dirname($p)); };
    $s = is_file(ROOT . '/blog.html') ? file_get_contents(ROOT . '/blog.html') : '';
    $ul = ini_get('upload_max_filesize');
    return [
        ['PHP ' . PHP_VERSION, version_compare(PHP_VERSION, '7.4', '>='), 'нужна 7.4 или выше'],
        ['Расширение GD (сжатие картинок)', function_exists('imagecreatefromstring'), 'без него картинки сохраняются как есть'],
        ['WebP', function_exists('imagewebp'), 'без него картинки сохраняются в JPEG'],
        ['Расширение DOM (очистка текста)', class_exists('DOMDocument'), 'без него в тексте не будет ссылок и выделения'],
        ['Расширение mbstring', function_exists('mb_strtolower'), 'нужно для адресов из русских заголовков'],
        ['Запись: admin/data', $w(DATA . '/posts'), 'выставьте права 755 или 775'],
        ['Запись: папка blog/', $w(ROOT . '/blog'), 'выставьте права 755 или 775'],
        ['Запись: папка uploads/', $w(ROOT . '/uploads/blog'), 'выставьте права 755 или 775'],
        ['Запись: blog.html и sitemap.xml', $w(ROOT . '/blog.html') && $w(ROOT . '/sitemap.xml'), 'права 644 или 664'],
        ['В blog.html есть метки списка статей', strpos($s, '<!--POSTS-->') !== false, 'не удаляйте метки <!--POSTS-->'],
        ['Лимит загрузки: ' . $ul . ', POST: ' . ini_get('post_max_size'), (int)$ul >= 4, 'желательно не меньше 8M (php.ini в панели)'],
        ['HTTPS', is_https(), 'включите бесплатный SSL в панели хостинга'],
    ];
}
