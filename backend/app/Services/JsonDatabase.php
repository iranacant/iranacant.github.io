<?php

namespace App\Services;

/**
 * File-backed database that keeps the original database.json format and data.
 * This is the Laravel port of the loadDatabase/saveDatabase helpers from the
 * old Node/Express server. Defaults and seed data live in DatabaseSchema.
 */
class JsonDatabase
{
    public const JSON_FLAGS = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;

    public string $path;

    private DatabaseSchema $schema;

    public function __construct(?string $path = null)
    {
        $this->path = $path ?: (string) config('iran.db_path');
        $this->schema = new DatabaseSchema();
    }

    public function load(): array
    {
        if (!is_file($this->path)) {
            $db = $this->initial();
            $this->save($db);

            return $db;
        }

        $raw = $this->readRaw();
        if ($raw === null || trim($raw) === '') {
            return $this->initial();
        }

        $data = json_decode($raw, true);

        return is_array($data) ? $data : $this->initial();
    }

    /**
     * Load the database and fill in missing defaults (saves when changed).
     */
    public function loadNormalized(): array
    {
        $db = $this->load();
        $this->normalize($db);

        return $db;
    }

    public function save(array $db): void
    {
        $json = json_encode($db, self::JSON_FLAGS | JSON_PRETTY_PRINT);
        if ($json === false) {
            $json = '{}';
        }
        $dir = dirname($this->path);
        if (!is_dir($dir)) {
            @mkdir($dir, 0777, true);
        }

        $handle = @fopen($this->path, 'cb');
        if ($handle === false) {
            @file_put_contents($this->path, $json, LOCK_EX);

            return;
        }

        try {
            flock($handle, LOCK_EX);
            ftruncate($handle, 0);
            rewind($handle);
            fwrite($handle, $json);
            fflush($handle);
            flock($handle, LOCK_UN);
        } finally {
            fclose($handle);
        }
    }

    /**
     * Port of normalizeDatabase() from server.ts. Saves when defaults were added.
     */
    public function normalize(array &$db): bool
    {
        $dirty = $this->schema->normalize($db);
        if ($dirty) {
            $this->save($db);
        }

        return $dirty;
    }

    public static function adminEmail(): string
    {
        return (string) config('iran.admin_email', 'jasadra749@gmail.com');
    }

    public static function findUserIndex(array $db, string $email): int
    {
        $needle = self::cleanEmail($email);
        foreach (($db['users'] ?? []) as $i => $u) {
            if (self::cleanEmail($u['email'] ?? '') === $needle) {
                return (int) $i;
            }
        }

        return -1;
    }

    public static function findUser(array $db, string $email): ?array
    {
        $idx = self::findUserIndex($db, $email);

        return $idx === -1 ? null : $db['users'][$idx];
    }

    private function readRaw(): ?string
    {
        $handle = @fopen($this->path, 'rb');
        if ($handle === false) {
            return null;
        }

        try {
            flock($handle, LOCK_SH);
            $raw = stream_get_contents($handle);
            flock($handle, LOCK_UN);
        } finally {
            fclose($handle);
        }

        return $raw === false ? null : $raw;
    }

    private function initial(): array
    {
        return $this->schema->initial(
            (string) config('iran.super_admin_email', ''),
            (string) config('iran.super_admin_password', ''),
        );
    }

    // ─── Helpers that match the JavaScript behaviour used by the old server ───

    public static function nowStamp(): string
    {
        return gmdate('Y-m-d H:i');
    }

    public static function today(): string
    {
        return gmdate('Y-m-d');
    }

    public static function nowIso(): string
    {
        $t = microtime(true);
        $sec = (int) floor($t);
        $ms = (int) floor(($t - $sec) * 1000);

        return gmdate('Y-m-d\TH:i:s', $sec) . sprintf('.%03dZ', $ms);
    }

    public static function timeShort(): string
    {
        return gmdate('H:i');
    }

    public static function faTime(): string
    {
        $en = gmdate('H:i:s');

        return str_replace(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'], $en);
    }

    public static function num($n): string
    {
        return number_format((float) $n);
    }

    public static function jsRandom(): string
    {
        return (string) (mt_rand() / mt_getrandmax());
    }

    public static function sha256(string $value): string
    {
        return hash('sha256', $value);
    }

    public static function verifyPassword($plain, $hashOrPlain): bool
    {
        $plain = (string) $plain;
        $hashOrPlain = (string) $hashOrPlain;
        if ($hashOrPlain === $plain) {
            return true;
        }

        return $hashOrPlain === hash('sha256', $plain);
    }

    public static function cleanEmail($value): string
    {
        return strtolower(trim((string) $value));
    }

    public static function escapeText($value): string
    {
        $text = strip_tags((string) $value);
        $text = preg_replace('/<[^>]*>/', '', $text) ?? $text;

        return mb_substr($text, 0, 4000);
    }

    /**
     * Remove secrets (password hash, OTP, reset flag) before a user record is
     * sent to a client.
     */
    public static function withoutPassword(array $user): array
    {
        unset($user['password'], $user['tempOtp'], $user['tempOtpIssuedAt'], $user['canResetPassword']);

        return $user;
    }
}
