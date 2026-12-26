<?php

namespace App\Http\Controllers;

use App\Services\JsonDatabase;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    // ─── Tickets ────────────────────────────────────────────────────────────

    public function tickets()
    {
        $db = $this->db->load();

        return $this->ok(array_values($db['tickets'] ?? []));
    }

    public function createTicket(Request $request)
    {
        $body = $this->body($request);
        $ticket = $body['ticket'] ?? null;
        if (empty($ticket)) {
            return $this->fail('اطلاعات تیکت ارسال نشده است.', 400);
        }

        $db = $this->db->load();
        if (!isset($db['tickets']) || !is_array($db['tickets'])) {
            $db['tickets'] = [];
        }
        array_unshift($db['tickets'], $ticket);
        $this->db->save($db);

        return $this->ok(['success' => true, 'ticket' => $ticket]);
    }

    public function ticketMessage(Request $request, string $id)
    {
        $body = $this->body($request);
        $text = $body['text'] ?? '';
        $sender = $body['sender'] ?? '';
        if (empty($text) || empty($sender)) {
            return $this->fail('متن پیام و فرستنده الزامی است.', 400);
        }

        $db = $this->db->load();
        $idx = $this->findIndexBy($db['tickets'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('تیکت مورد نظر یافت نشد.', 404);
        }

        $newMessage = [
            'id' => 'm-' . JsonDatabase::jsRandom(),
            'sender' => $sender,
            'text' => $text,
            'createdAt' => JsonDatabase::timeShort(),
        ];
        if (!isset($db['tickets'][$idx]['messages']) || !is_array($db['tickets'][$idx]['messages'])) {
            $db['tickets'][$idx]['messages'] = [];
        }
        $db['tickets'][$idx]['messages'][] = $newMessage;
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => $newMessage, 'ticket' => $db['tickets'][$idx]]);
    }

    public function ticketStatus(Request $request, string $id)
    {
        $body = $this->body($request);
        $db = $this->db->load();
        $idx = $this->findIndexBy($db['tickets'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('تیکت مورد نظر یافت نشد.', 404);
        }

        if (!empty($body['status'])) {
            $db['tickets'][$idx]['status'] = $body['status'];
        }
        if (array_key_exists('assessedValueUsd', $body)) {
            $db['tickets'][$idx]['assessedValueUsd'] = $body['assessedValueUsd'];
        }
        if (array_key_exists('adminComment', $body)) {
            $db['tickets'][$idx]['adminComment'] = $body['adminComment'];
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'ticket' => $db['tickets'][$idx]]);
    }

    // ─── Formulas ───────────────────────────────────────────────────────────

    public function formulas()
    {
        $db = $this->db->load();

        return $this->ok($db['formulas'] ?? []);
    }

    public function updateFormulas(Request $request)
    {
        $body = $this->body($request);
        $formulas = $body['formulas'] ?? null;
        if (!is_array($formulas) || empty($formulas)) {
            return $this->fail('فرمول معتبر نیست.', 400);
        }

        $db = $this->db->load();
        $db['formulas'] = $formulas;
        $this->db->save($db);

        return $this->ok(['success' => true, 'formulas' => $db['formulas']]);
    }

    // ─── Marketplace ────────────────────────────────────────────────────────

    public function marketplace()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['marketplace'] ?? []));
    }

    public function createListing(Request $request)
    {
        $body = $this->body($request);
        $db = $this->db->load();
        $price = (float) ($body['price'] ?? 0);
        $newListing = [
            'id' => 'ACC-' . random_int(100, 999),
            'title' => $body['title'] ?? '',
            'titleEn' => $body['titleEn'] ?? '',
            'game' => $body['game'] ?? '',
            'price' => $price,
            'owner' => $body['owner'] ?? '',
            'details' => !empty($body['details']) ? $body['details'] : new \stdClass(),
            'priceHistory' => !empty($body['priceHistory']) ? $body['priceHistory'] : [['date' => JsonDatabase::today(), 'price' => $price]],
        ];
        if (!isset($db['marketplace']) || !is_array($db['marketplace'])) {
            $db['marketplace'] = [];
        }
        $db['marketplace'][] = $newListing;
        $this->db->save($db);

        return $this->ok(['success' => true, 'listing' => $newListing]);
    }

    public function updateListingPrice(Request $request, string $id)
    {
        $body = $this->body($request);
        $price = (float) ($body['price'] ?? 0);
        $db = $this->db->load();
        $idx = $this->findIndexBy($db['marketplace'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Listing not found', 404);
        }

        $db['marketplace'][$idx]['price'] = $price;
        if (!isset($db['marketplace'][$idx]['priceHistory']) || !is_array($db['marketplace'][$idx]['priceHistory'])) {
            $db['marketplace'][$idx]['priceHistory'] = [];
        }
        $db['marketplace'][$idx]['priceHistory'][] = ['date' => JsonDatabase::today(), 'price' => $price];
        $this->db->save($db);

        return $this->ok(['success' => true, 'listing' => $db['marketplace'][$idx]]);
    }

    // ─── Deals ──────────────────────────────────────────────────────────────

    public function deals(Request $request)
    {
        $email = $request->query('email');
        $db = $this->db->load();
        if (!isset($db['deals']) || !is_array($db['deals'])) {
            $db['deals'] = [];
        }
        if ($email) {
            $userEmail = strtolower((string) $email);
            if ($userEmail === $this->adminEmail()) {
                return $this->ok(array_values($db['deals']));
            }
            $filtered = array_values(array_filter($db['deals'], fn ($d) =>
                strtolower((string) ($d['buyerEmail'] ?? '')) === $userEmail
                || strtolower((string) ($d['sellerEmail'] ?? '')) === $userEmail
            ));

            return $this->ok($filtered);
        }

        return $this->ok(array_values($db['deals']));
    }

    public function createDeal(Request $request)
    {
        $body = $this->body($request);
        $buyerEmail = $body['buyerEmail'] ?? '';
        $sellerEmail = $body['sellerEmail'] ?? '';
        $title = $body['title'] ?? '';
        $price = $body['price'] ?? null;
        if (empty($buyerEmail) || empty($sellerEmail) || empty($title) || empty($price)) {
            return $this->fail('مشخصات خریدار، فروشنده، مبلغ و عنوان معامله الزامی است.', 400);
        }

        $db = $this->db->load();
        $dealId = 'DEAL-' . random_int(1000, 9999);
        $newDeal = [
            'id' => $dealId,
            'buyerEmail' => strtolower(trim((string) $buyerEmail)),
            'sellerEmail' => strtolower(trim((string) $sellerEmail)),
            'title' => $title,
            'game' => !empty($body['game']) ? $body['game'] : 'واسطه آنلاین',
            'price' => (float) $price,
            'originalPrice' => (float) $price,
            'status' => 'Pending',
            'timeline' => [[
                'status' => 'Pending',
                'date' => JsonDatabase::nowStamp(),
                'title' => 'ثبت اولیه معامله و نوبت واسطه‌گری',
                'titleEn' => 'Initial trade booking registered',
            ]],
            'offers' => [],
            'chat' => [[
                'id' => 'ch-' . JsonDatabase::jsRandom(),
                'sender' => 'system',
                'text' => 'کانال گفتگوی امن خریدار و فروشنده با موفقیت باز شد.',
                'createdAt' => JsonDatabase::timeShort(),
            ]],
        ];

        if (!isset($db['deals']) || !is_array($db['deals'])) {
            $db['deals'] = [];
        }
        array_unshift($db['deals'], $newDeal);

        $this->notifyUser($db, (string) $buyerEmail, 'یک معامله جدید به شناسه ' . $dealId . ' برای شما ایجاد شد. وارد پنل سفارشات شوید.');
        $this->notifyUser($db, (string) $sellerEmail, 'یک معامله جدید به شناسه ' . $dealId . ' با عنوان فروش اکانت برای شما ثبت گردید.');
        $this->db->save($db);

        return $this->ok(['success' => true, 'deal' => $newDeal]);
    }

    public function dealChat(Request $request, string $id)
    {
        $body = $this->body($request);
        $db = $this->db->load();
        $idx = $this->findIndexBy($db['deals'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Deal not found', 404);
        }

        $newMessage = [
            'id' => 'ch-' . JsonDatabase::jsRandom(),
            'sender' => $body['sender'] ?? '',
            'text' => $body['text'] ?? '',
            'createdAt' => JsonDatabase::timeShort(),
        ];
        $db['deals'][$idx]['chat'][] = $newMessage;
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => $newMessage, 'deal' => $db['deals'][$idx]]);
    }

    public function proposeOffer(Request $request, string $id)
    {
        return $this->createOffer($this->body($request), $id);
    }

    private function createOffer(array $body, string $id)
    {
        $userEmail = (string) ($body['userEmail'] ?? '');
        $amount = $body['amount'] ?? 0;

        $db = $this->db->load();
        $idx = $this->findIndexBy($db['deals'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Deal not found', 404);
        }

        if ($userEmail === '') {
            return $this->fail('اطلاعات فرستنده پیشنهاد نامعتبر است.', 400);
        }

        $newOffer = [
            'id' => 'of-' . random_int(1000, 9999),
            'userEmail' => strtolower(trim($userEmail)),
            'amount' => (float) $amount,
            'status' => 'Pending',
            'date' => JsonDatabase::nowStamp(),
        ];
        array_unshift($db['deals'][$idx]['offers'], $newOffer);

        $sellerEmail = (string) ($db['deals'][$idx]['sellerEmail'] ?? '');
        $uIdx = $this->findUserIndex($db, $sellerEmail);
        if ($uIdx !== -1) {
            array_unshift($db['users'][$uIdx]['notifications'], [
                'id' => 'n-' . $this->nowMs(),
                'text' => 'پیشنهاد قیمت جدیدی به مبلغ ' . JsonDatabase::num($amount) . ' دلار برای معامله ' . $id . ' ثبت شد.',
                'type' => 'info',
                'read' => false,
                'date' => JsonDatabase::nowStamp(),
            ]);
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'offer' => $newOffer, 'deal' => $db['deals'][$idx]]);
    }

    public function respondOffer(Request $request, string $id, string $offerId)
    {
        $body = $this->body($request);
        $status = (string) ($body['status'] ?? '');
        $db = $this->db->load();
        $idx = $this->findIndexBy($db['deals'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Deal not found', 404);
        }

        $oIdx = $this->findIndexBy($db['deals'][$idx]['offers'] ?? [], 'id', $offerId);
        if ($oIdx === -1) {
            return $this->fail('Offer not found', 404);
        }

        $this->applyOfferResponse($db, $idx, $oIdx, $status);
        $this->db->save($db);

        return $this->ok(['success' => true, 'deal' => $db['deals'][$idx]]);
    }

    /**
     * Compatibility endpoint used by the dashboard: POST /api/deals/{id}/offer
     */
    public function proposeOfferLegacy(Request $request, string $id)
    {
        $body = $this->body($request);
        $body['userEmail'] = $body['userEmail'] ?? ($body['proposedBy'] ?? '');

        return $this->createOffer($body, $id);
    }

    /**
     * Compatibility endpoint used by the dashboard: POST /api/deals/{id}/offer/action
     */
    public function respondOfferLegacy(Request $request, string $id)
    {
        $body = $this->body($request);
        $action = strtolower((string) ($body['action'] ?? ''));
        $status = $action === 'accept' || $action === 'accepted' ? 'Accepted' : 'Rejected';

        $db = $this->db->load();
        $idx = $this->findIndexBy($db['deals'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Deal not found', 404);
        }

        $oIdx = -1;
        foreach (($db['deals'][$idx]['offers'] ?? []) as $i => $o) {
            if (($o['status'] ?? '') === 'Pending') {
                $oIdx = $i;
                break;
            }
        }
        if ($oIdx === -1) {
            return $this->fail('Offer not found', 404);
        }

        $this->applyOfferResponse($db, $idx, $oIdx, $status);
        $this->db->save($db);

        return $this->ok(['success' => true, 'deal' => $db['deals'][$idx]]);
    }

    private function applyOfferResponse(array &$db, int $dealIdx, int $offerIdx, string $status): void
    {
        $db['deals'][$dealIdx]['offers'][$offerIdx]['status'] = $status;
        $buyerEmail = (string) ($db['deals'][$dealIdx]['buyerEmail'] ?? '');
        $buyerIdx = $this->findUserIndex($db, $buyerEmail);

        if ($status === 'Accepted') {
            $acceptedPrice = $db['deals'][$dealIdx]['offers'][$offerIdx]['amount'];
            $db['deals'][$dealIdx]['price'] = $acceptedPrice;
            $db['deals'][$dealIdx]['timeline'][] = [
                'status' => $db['deals'][$dealIdx]['status'] ?? 'Pending',
                'date' => JsonDatabase::nowStamp(),
                'title' => 'پیشنهاد تخفیف قیمت توافقی به مبلغ ' . JsonDatabase::num($acceptedPrice) . ' دلار پذیرفته شد.',
                'titleEn' => 'Discount proposal of $' . JsonDatabase::num($acceptedPrice) . ' accepted.',
            ];
            if ($buyerIdx !== -1) {
                array_unshift($db['users'][$buyerIdx]['notifications'], [
                    'id' => 'n-' . $this->nowMs(),
                    'text' => 'تبریک! پیشنهاد تخفیف قیمت شما برای معامله ' . ($db['deals'][$dealIdx]['id'] ?? '') . ' مورد تایید فروشنده قرار گرفت. قیمت جدید: ' . JsonDatabase::num($acceptedPrice) . ' دلار',
                    'type' => 'success',
                    'read' => false,
                    'date' => JsonDatabase::nowStamp(),
                ]);
            }
        } else {
            if ($buyerIdx !== -1) {
                array_unshift($db['users'][$buyerIdx]['notifications'], [
                    'id' => 'n-' . $this->nowMs(),
                    'text' => 'متاسفانه پیشنهاد قیمت شما برای معامله ' . ($db['deals'][$dealIdx]['id'] ?? '') . ' توسط فروشنده رد شد.',
                    'type' => 'warning',
                    'read' => false,
                    'date' => JsonDatabase::nowStamp(),
                ]);
            }
        }
    }

    // ─── Maintenance ────────────────────────────────────────────────────────

    public function maintenanceStatus()
    {
        $db = $this->normalizedDb();

        return $this->ok(['isUnderMaintenance' => (bool) ($db['siteSettings']['isUnderMaintenance'] ?? false)]);
    }
}
