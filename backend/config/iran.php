<?php

return [

    /*
    | Path of the shared JSON database. By default this is the original
    | database.json in the project root (one level above backend/).
    */
    'db_path' => env('IRAN_DB_PATH') ?: dirname(base_path()) . DIRECTORY_SEPARATOR . 'database.json',

    // Main administrator / support desk account.
    'admin_email' => 'jasadra749@gmail.com',

    // Used only when database.json is missing and has to be seeded.
    'super_admin_email' => (string) env('SUPER_ADMIN_EMAIL', ''),
    'super_admin_password' => (string) env('SUPER_ADMIN_PASSWORD', ''),

    'exchange_rate_url' => 'https://api.exchangerate-api.com/v4/latest/USD',

    'google' => [
        'client_id' => trim((string) env('GOOGLE_CLIENT_ID', '')),
        'tokeninfo_url' => 'https://oauth2.googleapis.com/tokeninfo',
    ],

    'ai' => [
        'base_url' => rtrim((string) (env('AI_API_BASE') ?: 'https://api.gapgpt.app/v1'), '/'),
        'key' => trim((string) env('AI_API_KEY', '')),
        'model' => (string) (env('AI_MODEL') ?: 'gpt-4o-mini'),
    ],

    'payments' => [
        'blupay_pos_url' => 'https://blupay.me/pos/20b3dc52-abe9-4f73-9371-bd22d568f412',
    ],

];
