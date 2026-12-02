<?php
/**
 * QUADRAT: latest articles of the note magazine "アートと生活" as JSON (with thumbnails).
 * - No user input is read (no $_GET / $_POST). The feed URL is fixed.
 * - Only articles put in the magazine are shown. Articles in EXCLUDE_URLS are hidden.
 * - Result is cached for 1 hour; if note is unreachable the last cache is served.
 */
declare(strict_types=1);

const FEED_URL   = 'https://note.com/quadrat/m/maedec4a37c39/rss';
const LIMIT      = 4;
const CACHE_FILE = __DIR__ . '/note-art-cache.json';
const CACHE_TTL  = 3600;
const MRSS_NS    = 'http://search.yahoo.com/mrss/';

/* Hidden on the HP (e.g. 絵を売る: no sales on the site). Add URLs to hide more. */
const EXCLUDE_URLS = ['https://note.com/quadrat/n/nc5e726a3d654'];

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
        if (in_array(strtok($link, '?'), EXCLUDE_URLS, true)) continue;
        $thumb = '';
        $m = $it->children(MRSS_NS);
        if (isset($m->thumbnail)) {
            $t = trim((string)$m->thumbnail);
            if ($t === '') { $a = $m->thumbnail->attributes(); $t = isset($a['url']) ? trim((string)$a['url']) : ''; }
            if (strpos($t, 'https://assets.st-note.com/') === 0) $thumb = $t;
        }
        $ts = strtotime((string)$it->pubDate) ?: 0;
        $out[] = ['title' => $title, 'url' => $link, 'date' => $ts ? date('Y.m.d', $ts) : '', 'thumb' => $thumb, 'ts' => $ts];
    }
    usort($out, function ($a, $b) { return $b['ts'] <=> $a['ts']; });   // the feed is not always in date order
    $out = array_slice($out, 0, LIMIT);
    foreach ($out as &$o) { unset($o['ts']); }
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
    echo json_encode(parseFeed((string)file_get_contents(getenv('NOTE_TEST_XML'))), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), "\n";
}
