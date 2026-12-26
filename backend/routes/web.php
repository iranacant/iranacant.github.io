<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
| The React app is built into backend/public (index.html + assets) by the
| build script. Every non-API path falls back to that index.html so client
| side routing keeps working, exactly like the old Express SPA fallback.
*/

Route::get('/{any?}', function () {
    $index = public_path('index.html');
    if (!is_file($index)) {
        return response(
            'Frontend build not found. Run "npm run build" in the project root first.',
            503
        )->header('Content-Type', 'text/plain; charset=utf-8');
    }

    return response()->file($index, ['Cache-Control' => 'no-cache']);
})->where('any', '(?!api(?:/|$)).*');
