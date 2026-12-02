<?php
/**
 * QUADRAT: latest YouTube videos of the channel as JSON (with thumbnails).
 * - No user input is read (no $_GET / $_POST). The feed URL is fixed.
 * - Result is cached for 1 hour; if YouTube is unreachable the last cache is served.
 */
declare(strict_types=1);

const FEED_URL   = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCUBgYJK-FiI030JThGaaUYw';
const LIMIT      = 3;
const CACHE_FILE = __DIR__ . '/youtube-cache.json';
const CACHE_TTL  = 3600;
const ATOM_NS    = 'http://www.w3.org/2005/Atom';
const YT_NS      = 'http://www.youtube.com/xml/schemas/2015';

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
    if ($doc === false) return [];
    $out = [];
    foreach ($doc->children(ATOM_NS)->entry as $e) {
        $id = trim((string)$e->children(YT_NS)->videoId);
        if (!preg_match('/^[A-Za-z0-9_-]{6,20}$/', $id)) continue;
        $title = trim((string)$e->title);
        if ($title === '') continue;
        $ts = strtotime((string)$e->published) ?: 0;
        $out[] = ['title' => $title, 'url' => 'https://www.youtube.com/watch?v=' . $id,
                  'date' => $ts ? date('Y.m.d', $ts) : '', 'thumb' => 'https://i.ytimg.com/vi/' . $id . '/hqdefault.jpg'];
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

if (PHP_SAPI !== 'cli' || getenv('YT_TEST_XML') === false) {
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
    if (is_file(CACHE_FILE)) { respond((string)file_get_contents(CACHE_FILE)); }
    respond('[]');
} else {
    echo json_encode(parseFeed((string)file_get_contents(getenv('YT_TEST_XML'))), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), "\n";
}
