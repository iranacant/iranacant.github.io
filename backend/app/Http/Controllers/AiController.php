<?php

namespace App\Http\Controllers;

use App\Services\JsonDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiController extends Controller
{
    private const CONTEXT_MESSAGES = 16;

    private const MESSAGE_MAX_CHARS = 4000;

    private function apiBase(): string
    {
        return (string) config('iran.ai.base_url');
    }

    private function apiKey(): string
    {
        return (string) config('iran.ai.key');
    }

    private function model(): string
    {
        return (string) config('iran.ai.model');
    }

    public function status()
    {
        return $this->ok([
            'enabled' => $this->apiKey() !== '',
            'model' => $this->model(),
        ]);
    }

    public function chat(Request $request)
    {
        if ($this->apiKey() === '') {
            return $this->ok(['error' => 'AI_NOT_CONFIGURED'], 503);
        }

        try {
            $ip = $request->ip() ?: 'local';
            if (!$this->allowRate('ai:' . $ip, 20, 60)) {
                return $this->ok(['error' => 'AI_RATE_LIMIT'], 429);
            }

            $body = $this->body($request);
            $rawMessages = is_array($body['messages'] ?? null) ? $body['messages'] : [];
            $messages = [];
            foreach ($rawMessages as $m) {
                if (
                    is_array($m)
                    && in_array($m['role'] ?? '', ['user', 'assistant'], true)
                    && is_string($m['content'] ?? null)
                    && trim($m['content']) !== ''
                ) {
                    $messages[] = [
                        'role' => $m['role'],
                        'content' => mb_substr(trim($m['content']), 0, self::MESSAGE_MAX_CHARS),
                    ];
                }
            }
            $messages = array_slice($messages, -self::CONTEXT_MESSAGES);

            if (count($messages) === 0 || end($messages)['role'] !== 'user') {
                return $this->ok(['error' => 'AI_EMPTY_MESSAGE'], 400);
            }

            $db = $this->db->load();
            $clientRate = is_numeric($body['usdToTomanRate'] ?? null) ? (float) $body['usdToTomanRate'] : NAN;
            $usdToTomanRate = (is_finite($clientRate) && $clientRate >= 50000 && $clientRate <= 200000) ? $clientRate : 68500;

            $payload = [
                'model' => $this->model(),
                'messages' => array_merge(
                    [['role' => 'system', 'content' => $this->buildSystemPrompt($db, $usdToTomanRate)]],
                    $messages
                ),
                'temperature' => 0.5,
                'max_tokens' => 700,
            ];

            try {
                $response = Http::withToken($this->apiKey())
                    ->acceptJson()
                    ->timeout(45)
                    ->post($this->apiBase() . '/chat/completions', $payload);
            } catch (ConnectionException $e) {
                $isTimeout = str_contains(strtolower($e->getMessage()), 'timed out') || str_contains($e->getMessage(), 'cURL error 28');
                if ($isTimeout) {
                    return $this->ok(['error' => 'AI_TIMEOUT'], 504);
                }
                Log::warning('AI chat connection error: ' . $e->getMessage());

                return $this->ok(['error' => 'AI_UPSTREAM'], 502);
            }

            $data = $response->json();
            if (!$response->successful() || !is_array($data)) {
                Log::warning('AI upstream error: ' . $response->status());

                return $this->ok(['error' => 'AI_UPSTREAM'], 502);
            }
            $reply = trim((string) ($data['choices'][0]['message']['content'] ?? ''));
            if ($reply === '') {
                return $this->ok(['error' => 'AI_EMPTY_REPLY'], 502);
            }

            return $this->ok(['reply' => $reply, 'model' => $data['model'] ?? $this->model()]);
        } catch (\Throwable $err) {
            Log::warning('AI chat error: ' . $err->getMessage());

            return $this->ok(['error' => 'AI_UPSTREAM'], 502);
        }
    }

    private function buildSystemPrompt(array $db, float $usdToTomanRate): string
    {
        $f = $db['formulas'] ?? [];
        $rate = number_format(round($usdToTomanRate));
        $gameNames = [];
        foreach (($db['games'] ?? []) as $g) {
            if (is_array($g) && !empty($g['name'])) {
                $gameNames[] = $g['name'];
            }
        }
        $games = implode(', ', $gameNames);

        $lines = [
            'You are the AI assistant of the Iranian gaming-account marketplace "Iran Account" (ایران اکانت / ایران کالیبر), website iranaccount.ir.',
            'What the site does:',
            '- It prices gaming accounts. Some games use a formula; complex accounts are priced by a person after looking at screenshots.',
            '- It stands as a middleman (escrow coordinator) between buyer and seller. The site does NOT hold the money or the account: the two sides trade directly and we coordinate on Telegram or Rubika.',
            '- Support contacts: Telegram @iranacant, Telegram bot @iranacant_bot, Rubika @iranacant, Rubika bot @iranacant_bot, email support@iranaccount.ir.',
            $games !== ''
                ? '- Games stored in the site database: ' . $games . '. Main games: Call of Duty: Mobile, Clash of Clans, eFootball.'
                : '- Main games: Call of Duty: Mobile, Clash of Clans, eFootball.',
            'Current dollar rate used on the site: about ' . $rate . ' Toman per USD.',
            'Formula numbers on the site (the exact calculation runs on the "Account price" page and may change): COD level multiplier '
                . ($f['codLevelMultiplier'] ?? 0) . ', mythic skin multiplier ' . ($f['codMythicMultiplier'] ?? 0)
                . ', legendary skin multiplier ' . ($f['codLegendaryMultiplier'] ?? 0) . ', epic skin multiplier ' . ($f['codEpicMultiplier'] ?? 0)
                . ', battle-pass multiplier ' . ($f['codBpMultiplier'] ?? 0) . ', Damascus bonus ' . ($f['codDamascusBonus'] ?? 0)
                . ' USD; Clash of Clans base price for Town Hall 14/15/16: ' . ($f['cocThBasePrice_14'] ?? 0) . '/' . ($f['cocThBasePrice_15'] ?? 0) . '/' . ($f['cocThBasePrice_16'] ?? 0)
                . ' USD, hero multiplier ' . ($f['cocHeroMultiplier'] ?? 0) . ', wall multiplier ' . ($f['cocWallMultiplier'] ?? 0)
                . '. eFootball and unusual accounts are checked by a person.',
            'Rules:',
            '- Be short, clear and practical. Use short paragraphs and simple bullet lists. No emojis.',
            '- You may give a rough estimate range, but say clearly that the final price is set by the site formula or by a human reviewer.',
            '- Never invent site policies, guarantees or exact prices. If you do not know, say so and point to the Account price page, the middleman page or support.',
            '- Ask for the game, level, skins or Town Hall level when they help.',
            '- Never ask the user to send an account password or login data in chat, and warn them not to share it.',
            '- Reply in the same language the user writes in (Persian or English).',
        ];

        return implode("\n", $lines);
    }
}
