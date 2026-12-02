<?php
/**
 * QUADRAT: latest note articles (filtered) as JSON.
 * - No user input is read (no $_GET / $_POST). The feed URL is fixed.
 * - Result is cached for 1 hour; if note is unreachable the last cache is served.
 */
declare(strict_types=1);

const FEED_URL   = 'https://note.com/quadrat/rss';
const LIMIT      = 4;
const CACHE_FILE = __DIR__ . '/note-cache.json';
const CACHE_TTL  = 3600;

/* Only articles about site production / art production. Edit freely. */
const INCLUDE_WORDS = ['サイト','Web','ウェブ','WordPress','ワードプレス','LP','ランディング','HTML','CSS','コーディング',
                       'デザイン','Figma','UI','UX','バナー','アート','作品','ポスター','イラスト','個展','展示','制作','QUADRAT','コドラート'];
const EXCLUDE_WORDS = ['ClaudeCode','Claude Code','転職','就活','退職'];

function hasAny(string $text, array $words): bool {
    foreach ($words as $w) { if (mb_stripos($text, $w) !== false) return true; }
    return false;
}

function fetchFeed(): ?string {
    if (function_exists('curl_init')) {
        $ch = curl_init(FEED_URL);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_FOLLOWLOCATION => false,
                                CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'quadrat-hp/1.0']);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        return ($body !== false && $code === 200) ? (string)$body : null;
    }
    $ctx = stream_context_create(['http' => ['timeout' => 6, 'user_agent' => 'quadrat-hp/1.0']]);
    $body = @file_get_contents(FEED_URL, false, $ctx);
    return $body === false ? null : $body;
}

function parseFeed(string $xml): array {
    $prev = libxml_use_internal_errors(true);
    $doc  = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NONET | LIBXML_NOCDATA);
    libxml_use_internal_errors($prev);
    if ($doc === false || !isset($doc->channel->item)) return [];
    $out = [];
    foreach ($doc->channel->item as $it) {
        $title = trim((string)$it->title);
        $link  = trim((string)$it->link);
        if ($title === '' || strpos($link, 'https://note.com/') !== 0) continue;
        $hay = $title . ' ' . strip_tags((string)$it->description);
        foreach ($it->category as $c) { $hay .= ' ' . (string)$c; }
        if (hasAny($hay, EXCLUDE_WORDS) || !hasAny($hay, INCLUDE_WORDS)) continue;
        $ts = strtotime((string)$it->pubDate);
        $out[] = ['title' => $title, 'url' => $link, 'date' => $ts ? date('Y.m.d', $ts) : ''];
        if (count($out) >= LIMIT) break;
    }
    return $out;
}

function respond(string $json): void {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: public, max-age=600');
    header('X-Content-Type-Options: nosniff');
    echo $json;
    exit;
}

if (PHP_SAPI !== 'cli' || getenv('NOTE_TEST_XML') === false) {
    if (is_file(CACHE_FILE) && (time() - (int)filemtime(CACHE_FILE)) < CACHE_TTL) {
        respond((string)file_get_contents(CACHE_FILE));
    }
    $xml  = fetchFeed();
    $list = $xml !== null ? parseFeed($xml) : null;
    if ($list !== null && count($list) > 0) {
        $json = json_encode($list, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $tmp  = CACHE_FILE . '.' . bin2hex(random_bytes(4));
        if (@file_put_contents($tmp, $json) !== false) { @rename($tmp, CACHE_FILE); }
        respond($json);
    }
    if (is_file(CACHE_FILE)) { respond((string)file_get_contents(CACHE_FILE)); }   // stale is better than nothing
    respond('[]');
} else {
    echo json_encode(parseFeed((string)file_get_contents(getenv('NOTE_TEST_XML'))), JSON_UNESCAPED_UNICODE), "\n";
}
