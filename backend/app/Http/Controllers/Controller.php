<?php

namespace App\Http\Controllers;

use App\Services\JsonDatabase;
use Illuminate\Http\Request;

abstract class Controller
{
    protected JsonDatabase $db;

    public function __construct(JsonDatabase $db)
    {
        $this->db = $db;
    }

    /**
     * Request JSON/form body (matches the old req.body behaviour).
     */
    protected function body(Request $request): array
    {
        if ($request->isJson()) {
            $data = $request->json()->all();

            return is_array($data) ? $data : [];
        }

        $data = $request->request->all();

        return is_array($data) ? $data : [];
    }

    protected function ok($data, int $status = 200)
    {
        return response()->json($data, $status, [], JsonDatabase::JSON_FLAGS);
    }

    protected function fail(string $message, int $status)
    {
        return $this->ok(['error' => $message], $status);
    }

    /**
     * Load database.json and fill in missing defaults.
     */
    protected function normalizedDb(): array
    {
        return $this->db->loadNormalized();
    }

    protected function nowMs(): int
    {
        return (int) floor(microtime(true) * 1000);
    }

    protected function adminEmail(): string
    {
        return JsonDatabase::adminEmail();
    }

    protected function findUserIndex(array $db, string $email): int
    {
        return JsonDatabase::findUserIndex($db, $email);
    }

    protected function findUser(array $db, string $email): ?array
    {
        return JsonDatabase::findUser($db, $email);
    }

    /**
     * True when $value already belongs to an email, username or mobile of
     * another user. Login accepts all three as identifier, so they must stay
     * unique across users.
     */
    protected function identifierTaken(array $db, string $value, ?int $exceptIdx = null): bool
    {
        $needle = strtolower(trim($value));
        if ($needle === '') {
            return false;
        }
        foreach (($db['users'] ?? []) as $i => $u) {
            if ($exceptIdx !== null && (int) $i === $exceptIdx) {
                continue;
            }
            foreach (['email', 'username', 'mobile'] as $field) {
                $current = strtolower(trim((string) ($u[$field] ?? '')));
                if ($current !== '' && $current === $needle) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Only uploaded files and http(s) links are accepted as chat attachments.
     */
    protected function isSafeFileUrl($url): bool
    {
        if (empty($url)) {
            return true;
        }
        if (!is_string($url)) {
            return false;
        }

        return (bool) preg_match('#^(/uploads/[A-Za-z0-9._-]+|https?://[^\s]+)$#i', $url);
    }

    /**
     * Index of the first item whose $key equals $value (strict, like === in JS).
     */
    protected function findIndexBy(array $items, string $key, $value): int
    {
        foreach ($items as $i => $item) {
            if (is_array($item) && ($item[$key] ?? null) === $value) {
                return (int) $i;
            }
        }

        return -1;
    }

    /**
     * Notification entry in the user panel format.
     */
    protected function notification(string $text, string $type = 'info', ?string $id = null, string $prefix = 'nt-'): array
    {
        return [
            'id' => $id ?? $prefix . $this->nowMs(),
            'text' => $text,
            'type' => $type,
            'read' => false,
            'date' => JsonDatabase::nowStamp(),
        ];
    }

    /**
     * Prepend a notification to the user with this email (if the user exists).
     */
    protected function notifyUser(array &$db, string $email, string $text, string $type = 'info'): void
    {
        $idx = $this->findUserIndex($db, $email);
        if ($idx === -1) {
            return;
        }
        if (!isset($db['users'][$idx]['notifications']) || !is_array($db['users'][$idx]['notifications'])) {
            $db['users'][$idx]['notifications'] = [];
        }
        array_unshift($db['users'][$idx]['notifications'], [
            'id' => 'n-' . $this->nowMs() . '-' . JsonDatabase::jsRandom(),
            'text' => $text,
            'type' => $type,
            'read' => false,
            'date' => JsonDatabase::nowStamp(),
        ]);
    }

    /**
     * Simple fixed-window rate limiter stored in the cache (works across requests).
     */
    protected function allowRate(string $key, int $limit, int $windowSeconds = 60): bool
    {
        $cacheKey = 'rl:' . md5($key);
        $count = (int) cache()->get($cacheKey, 0);
        if ($count >= $limit) {
            return false;
        }
        cache()->put($cacheKey, $count + 1, $windowSeconds);

        return true;
    }
}
