<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UploadController extends Controller
{
    private const MAX_BYTES = 50 * 1024 * 1024;

    /** MIME type => stored extension. Only non-executable web types are allowed. */
    private const MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/webp' => 'webp',
        'video/mp4' => 'mp4', 'video/webm' => 'webm', 'video/ogg' => 'ogv',
        'audio/mpeg' => 'mp3', 'audio/ogg' => 'ogg', 'audio/wav' => 'wav', 'audio/webm' => 'weba',
        'application/pdf' => 'pdf', 'application/zip' => 'zip', 'application/x-rar-compressed' => 'rar',
        'application/vnd.rar' => 'rar', 'application/msword' => 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
        'text/plain' => 'txt',
    ];

    /** Safe fallback extensions taken from the file name when no data-URL MIME is sent. */
    private const SAFE_EXTENSIONS = [
        'jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'webm', 'ogv', 'mp3', 'ogg', 'wav',
        'pdf', 'zip', 'rar', 'doc', 'docx', 'txt',
    ];

    /**
     * Receives a base64 data URL (from the escrow case chat file input) and
     * stores it under public/uploads so the /uploads/<file> URL keeps working.
     */
    public function upload(Request $request)
    {
        $body = $this->body($request);
        $fileName = is_string($body['fileName'] ?? null) ? trim($body['fileName']) : 'file';
        $base64Data = is_string($body['base64Data'] ?? null) ? $body['base64Data'] : '';

        if ($base64Data === '') {
            return $this->fail('فایلی ارسال نشده است.', 400);
        }
        // Base64 is ~33% larger than the real file; reject early to avoid big allocations.
        if (strlen($base64Data) > (int) (self::MAX_BYTES * 1.4)) {
            return $this->fail('حجم فایل بیش از حد مجاز است.', 400);
        }

        $data = $base64Data;
        $mime = 'application/octet-stream';
        if (preg_match('#^data:([^;,]+)?;base64,(.*)$#s', $base64Data, $matches)) {
            $mime = $matches[1] ?: $mime;
            $data = $matches[2];
        }

        $decoded = base64_decode($data, true);
        if ($decoded === false) {
            return $this->fail('فایل ارسالی معتبر نیست.', 400);
        }
        if (strlen($decoded) > self::MAX_BYTES) {
            return $this->fail('حجم فایل بیش از حد مجاز است.', 400);
        }

        $ext = self::MIME_EXTENSIONS[$mime] ?? null;
        if ($ext === null) {
            $candidate = strtolower((string) pathinfo($fileName, PATHINFO_EXTENSION));
            $ext = in_array($candidate, self::SAFE_EXTENSIONS, true) ? $candidate : 'bin';
        }

        $dir = public_path('uploads');
        if (!is_dir($dir)) {
            @mkdir($dir, 0777, true);
        }
        $storedName = 'up-' . date('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.' . $ext;
        if (@file_put_contents($dir . DIRECTORY_SEPARATOR . $storedName, $decoded) === false) {
            return $this->fail('ذخیره فایل ناموفق بود.', 500);
        }

        return $this->ok([
            'success' => true,
            'url' => '/uploads/' . $storedName,
            'fileName' => $fileName,
            'type' => $mime,
            'size' => strlen($decoded),
        ]);
    }
}
