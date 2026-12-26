<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AiController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CaseController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (prefixed with /api by Laravel)
|--------------------------------------------------------------------------
| These routes keep the exact same paths and payloads as the old Node.js
| server so the React front-end keeps working without any changes.
*/

// ─── Auth ───────────────────────────────────────────────────────────────────
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);
Route::get('/auth/users', [AuthController::class, 'users']);
Route::post('/auth/request-otp', [AuthController::class, 'requestOtp']);
Route::post('/auth/verify-otp', [AuthController::class, 'verifyOtp']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
Route::get('/auth/google/config', [AuthController::class, 'googleConfig']);
Route::post('/auth/google', [AuthController::class, 'googleLogin']);
Route::post('/auth/google/link', [AuthController::class, 'googleLink']);

// ─── Rates ──────────────────────────────────────────────────────────────────
Route::get('/rates', [AuthController::class, 'rates']);
Route::get('/online-rates', [AuthController::class, 'onlineRates']);

// ─── Users / Profile / Wallet ───────────────────────────────────────────────
Route::get('/users', [AuthController::class, 'publicUsers']);
Route::get('/users/{email}/profile', [UserController::class, 'show']);
Route::post('/users/{email}/profile/update', [UserController::class, 'update']);
Route::post('/users/{email}/profile/2fa', [UserController::class, 'toggle2fa']);
Route::post('/users/{email}/profile/change-password', [UserController::class, 'changePassword']);
Route::post('/users/{email}/wallet/deposit', [UserController::class, 'deposit']);
Route::post('/users/{email}/wallet/withdraw', [UserController::class, 'withdraw']);
Route::post('/users/{email}/notifications/read', [UserController::class, 'readNotifications']);
Route::post('/users/{email}/notifications/read-all', [UserController::class, 'readAllNotifications']);
Route::post('/users/{email}/notifications/{nid}/read', [UserController::class, 'readSingleNotification']);
Route::post('/users/{email}/orders/create', [UserController::class, 'createOrder']);
Route::post('/users/{email}/wishlist/toggle', [UserController::class, 'toggleWishlist']);
Route::get('/users/{email}/payments', [UserController::class, 'payments']);
Route::post('/users/{email}/payments', [UserController::class, 'createPayment']);

// ─── Admin: settings, games, managers ───────────────────────────────────────
Route::get('/admin/settings', [AdminController::class, 'settings']);
Route::post('/admin/settings/update', [AdminController::class, 'updateSettings']);
Route::get('/admin/games', [AdminController::class, 'games']);
Route::post('/admin/games/create', [AdminController::class, 'createGame']);
Route::post('/admin/games/{id}/update', [AdminController::class, 'updateGame']);
Route::post('/admin/games/{id}/delete', [AdminController::class, 'deleteGame']);
Route::get('/admin/managers', [AdminController::class, 'managers']);
Route::post('/admin/managers/create', [AdminController::class, 'createManager']);
Route::post('/admin/managers/{email}/update', [AdminController::class, 'updateManager']);
Route::post('/admin/managers/{email}/delete', [AdminController::class, 'deleteManager']);

// ─── Admin: chat ────────────────────────────────────────────────────────────
Route::get('/admin/chat/conversations', [AdminController::class, 'chatConversations']);
Route::get('/admin/chat/messages', [AdminController::class, 'chatMessages']);
Route::post('/admin/chat/send', [AdminController::class, 'chatSend']);
Route::post('/admin/chat/delete/{id}', [AdminController::class, 'chatDelete']);
Route::post('/admin/chat/edit/{id}', [AdminController::class, 'chatEdit']);
Route::post('/admin/chat/mark-read', [AdminController::class, 'chatMarkRead']);

// ─── Admin: users ───────────────────────────────────────────────────────────
Route::post('/admin/users/create', [AdminController::class, 'createUser']);
Route::post('/admin/users/{email}/action', [AdminController::class, 'userAction']);
Route::post('/admin/users/{email}/update', [AdminController::class, 'updateUser']);
Route::post('/admin/users/{email}/delete', [AdminController::class, 'deleteUser']);

// ─── Admin: broadcast, deals, query ─────────────────────────────────────────
Route::post('/admin/broadcast', [AdminController::class, 'broadcast']);
Route::post('/admin/broadcast-notification', [AdminController::class, 'broadcastNotification']);
Route::post('/admin/deals/{id}/status', [AdminController::class, 'dealStatus']);
Route::post('/admin/query', [AdminController::class, 'query']);

// ─── Admin: backups, gateway, payments, rbac, files, sms ────────────────────
Route::get('/admin/backups', [AdminController::class, 'backups']);
Route::post('/admin/backups/create', [AdminController::class, 'createBackup']);
Route::post('/admin/backups/{id}/delete', [AdminController::class, 'deleteBackup']);
Route::post('/admin/backups/{id}/restore', [AdminController::class, 'restoreBackup']);
Route::get('/admin/api-gateway/endpoints', [AdminController::class, 'endpoints']);
Route::post('/admin/api-gateway/endpoints/toggle', [AdminController::class, 'toggleEndpoint']);
Route::get('/admin/payments', [AdminController::class, 'payments']);
Route::post('/admin/payments/{id}/approve', [AdminController::class, 'approvePayment']);
Route::post('/admin/payments/{id}/reject', [AdminController::class, 'rejectPayment']);
Route::get('/admin/rbac/permissions', [AdminController::class, 'rbacPermissions']);
Route::post('/admin/rbac/permissions', [AdminController::class, 'updateRbacPermissions']);
Route::get('/admin/files/list', [AdminController::class, 'filesList']);
Route::get('/admin/sms/logs', [AdminController::class, 'smsLogs']);
Route::post('/admin/sms/send', [AdminController::class, 'smsSend']);

// ─── Admin: maintenance, logs, errors, monitoring ───────────────────────────
Route::post('/admin/toggle-maintenance', [AdminController::class, 'toggleMaintenance']);
Route::get('/admin/logs', [AdminController::class, 'logs']);
Route::post('/admin/logs/clear', [AdminController::class, 'clearLogs']);
Route::post('/admin/logs/add', [AdminController::class, 'addLog']);
Route::get('/admin/errors', [AdminController::class, 'errors']);
Route::post('/admin/errors/clear', [AdminController::class, 'clearErrors']);
Route::get('/admin/monitoring', [AdminController::class, 'monitoring']);

// ─── Content: maintenance, tickets, formulas, marketplace, deals ────────────
Route::get('/maintenance-status', [ContentController::class, 'maintenanceStatus']);
Route::get('/tickets', [ContentController::class, 'tickets']);
Route::post('/tickets', [ContentController::class, 'createTicket']);
Route::post('/tickets/{id}/message', [ContentController::class, 'ticketMessage']);
Route::post('/tickets/{id}/status', [ContentController::class, 'ticketStatus']);
Route::get('/formulas', [ContentController::class, 'formulas']);
Route::post('/formulas', [ContentController::class, 'updateFormulas']);
Route::get('/marketplace', [ContentController::class, 'marketplace']);
Route::post('/marketplace/create', [ContentController::class, 'createListing']);
Route::post('/marketplace/{id}/update-price', [ContentController::class, 'updateListingPrice']);
Route::get('/deals', [ContentController::class, 'deals']);
Route::post('/deals/create', [ContentController::class, 'createDeal']);
Route::post('/deals/{id}/chat', [ContentController::class, 'dealChat']);
Route::post('/deals/{id}/offers', [ContentController::class, 'proposeOffer']);
Route::post('/deals/{id}/offers/{offerId}/respond', [ContentController::class, 'respondOffer']);
// Compatibility aliases used by the dashboard component
Route::post('/deals/{id}/offer', [ContentController::class, 'proposeOfferLegacy']);
Route::post('/deals/{id}/offer/action', [ContentController::class, 'respondOfferLegacy']);

// ─── Realtime chat ──────────────────────────────────────────────────────────
Route::get('/chat/conversations', [ChatController::class, 'conversations']);
Route::get('/chat/messages', [ChatController::class, 'messages']);
Route::post('/chat/messages', [ChatController::class, 'send']);
Route::post('/chat/messages/{id}/edit', [ChatController::class, 'edit']);
Route::post('/chat/messages/{id}/delete', [ChatController::class, 'delete']);
Route::post('/chat/read', [ChatController::class, 'read']);
Route::get('/chat/stream', [ChatController::class, 'stream']);

// ─── Escrow cases ───────────────────────────────────────────────────────────
Route::get('/cases', [CaseController::class, 'index']);
Route::post('/cases', [CaseController::class, 'store']);
Route::get('/cases/{id}', [CaseController::class, 'show']);
Route::post('/cases/{id}/message', [CaseController::class, 'message']);
Route::post('/cases/{id}/message/{messageId}/edit', [CaseController::class, 'editMessage']);
Route::post('/cases/{id}/message/{messageId}/delete', [CaseController::class, 'deleteMessage']);
Route::post('/cases/{id}/read', [CaseController::class, 'read']);
Route::post('/cases/{id}/status', [CaseController::class, 'status']);
Route::post('/cases/{id}/manager', [CaseController::class, 'manager']);
Route::post('/cases/{id}/internal-notes', [CaseController::class, 'internalNote']);

// ─── AI assistant & uploads ────────────────────────────────────────────────
Route::get('/ai/status', [AiController::class, 'status']);
Route::post('/ai/chat', [AiController::class, 'chat']);
Route::post('/upload', [UploadController::class, 'upload']);
