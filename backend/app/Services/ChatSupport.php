<?php

namespace App\Services;

/**
 * Shared helpers for chat / escrow-case realtime features
 * (port of server/realtime.ts helpers).
 */
class ChatSupport
{
    public const ADMIN_ROLES = ['ADMIN', 'Super Admin', 'Admin', 'Support', 'Moderator', 'Finance', 'MANAGER'];

    public const EDIT_WINDOW_MS = 900000; // 15 minutes

    public static function isAdminRole(?string $role): bool
    {
        return in_array($role, self::ADMIN_ROLES, true);
    }

    public static function pairId(string $a, string $b): string
    {
        $parts = [$a, $b];
        sort($parts);

        return 'dm:' . implode('|', $parts);
    }

    public static function participantsOf(array $message): array
    {
        $people = array_filter([
            JsonDatabase::cleanEmail($message['sender'] ?? ''),
            JsonDatabase::cleanEmail($message['receiver'] ?? ''),
        ], fn ($e) => $e !== '');

        return array_values(array_unique($people));
    }

    public static function ensureMessageShape(array &$message): void
    {
        $sender = JsonDatabase::cleanEmail($message['sender'] ?? '');
        $receiver = JsonDatabase::cleanEmail($message['receiver'] ?? '');

        if (empty($message['conversationId']) && $sender !== '' && $receiver !== '') {
            $desk = JsonDatabase::adminEmail();
            $message['conversationId'] = ($sender === $desk || $receiver === $desk)
                ? 'support:' . ($sender === $desk ? $receiver : $sender)
                : self::pairId($sender, $receiver);
        }
        if (empty($message['userEmail'])) {
            $message['userEmail'] = $sender === JsonDatabase::adminEmail() ? $receiver : $sender;
        }
        if (empty($message['createdAtIso'])) {
            $message['createdAtIso'] = JsonDatabase::nowIso();
        }
        if (!array_key_exists('deleted', $message)) {
            $message['deleted'] = false;
        }
        if (!isset($message['readBy']) || !is_array($message['readBy'])) {
            $message['readBy'] = !empty($message['read']) ? [$receiver] : [];
        }
        if (empty($message['status'])) {
            $message['status'] = 'delivered';
        }
    }

    public static function visibleMessage(array $message): array
    {
        if (!empty($message['deleted'])) {
            $message['text'] = '';
            $message['fileUrl'] = null;
        }

        return $message;
    }

    public static function withDb(JsonDatabase $db): array
    {
        $data = $db->loadNormalized();
        if (!isset($data['chatMessages']) || !is_array($data['chatMessages'])) {
            $data['chatMessages'] = [];
        }
        if (!isset($data['cases']) || !is_array($data['cases'])) {
            $data['cases'] = [];
        }
        foreach ($data['chatMessages'] as &$m) {
            if (is_array($m)) {
                self::ensureMessageShape($m);
            }
        }
        unset($m);

        return $data;
    }

    public static function findUser(array $db, string $email): ?array
    {
        return JsonDatabase::findUser($db, $email);
    }

    public static function findUserIndex(array $db, string $email): int
    {
        return JsonDatabase::findUserIndex($db, $email);
    }

    public static function canAccessConversation(array $db, string $email, string $conversationId): bool
    {
        $email = JsonDatabase::cleanEmail($email);
        $user = self::findUser($db, $email);
        if (!$user || !empty($user['isBanned'])) {
            return false;
        }
        if (self::isAdminRole($user['role'] ?? '') && (str_starts_with($conversationId, 'support:') || str_starts_with($conversationId, 'dm:'))) {
            return true;
        }
        if ($conversationId === 'support:' . $email) {
            return true;
        }
        if (str_starts_with($conversationId, 'dm:')) {
            $parts = explode('|', substr($conversationId, 3));

            return in_array($email, $parts, true);
        }

        return false;
    }

    public static function otherParty(string $conversationId, string $email): string
    {
        if (str_starts_with($conversationId, 'support:')) {
            $owner = substr($conversationId, strlen('support:'));

            return $email === $owner ? JsonDatabase::adminEmail() : $owner;
        }
        if (str_starts_with($conversationId, 'dm:')) {
            $parts = explode('|', substr($conversationId, 3));
            foreach ($parts as $p) {
                if ($p !== $email) {
                    return $p;
                }
            }

            return $parts[0] ?? '';
        }

        return $conversationId;
    }

    public static function displayName(array $db, string $email): string
    {
        $user = self::findUser($db, $email);

        return ($user && !empty($user['username'])) ? $user['username'] : explode('@', $email)[0];
    }

    public static function defaultTimeline(): array
    {
        $stamp = JsonDatabase::nowStamp();

        return [
            ['key' => 'created', 'title' => 'ثبت پرونده', 'done' => true, 'date' => $stamp],
            ['key' => 'review', 'title' => 'بررسی واسط', 'done' => false, 'date' => ''],
            ['key' => 'payment', 'title' => 'پرداخت', 'done' => false, 'date' => ''],
            ['key' => 'delivery', 'title' => 'تحویل اکانت', 'done' => false, 'date' => ''],
            ['key' => 'done', 'title' => 'تکمیل', 'done' => false, 'date' => ''],
        ];
    }

    public static function caseParticipants(array $item): array
    {
        $people = [
            JsonDatabase::cleanEmail($item['buyerEmail'] ?? ''),
            JsonDatabase::cleanEmail($item['sellerEmail'] ?? ''),
            JsonDatabase::cleanEmail($item['manager'] ?? ''),
            JsonDatabase::adminEmail(),
        ];

        return array_values(array_filter($people, fn ($e) => $e !== ''));
    }

    public static function canAccessCase(array $db, array $item, string $email): bool
    {
        $email = JsonDatabase::cleanEmail($email);
        $user = self::findUser($db, $email);
        if (!$user || !empty($user['isBanned'])) {
            return false;
        }
        if (self::isAdminRole($user['role'] ?? '')) {
            return true;
        }

        return in_array($email, self::caseParticipants($item), true);
    }
}
