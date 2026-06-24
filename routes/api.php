<?php
 
 use Illuminate\Http\Request;
 use Illuminate\Support\Facades\Route;
 use App\Http\Controllers\Api\AuthController;
 use App\Http\Controllers\Api\TweetController;
 use App\Http\Controllers\Api\UserController;
 use App\Http\Controllers\Api\ExploreController;
 use App\Http\Controllers\Api\NotificationController;
 use App\Http\Controllers\Api\MessageController;
 
 // Public routes
 Route::post('/register', [AuthController::class, 'register']);
 Route::post('/login', [AuthController::class, 'login']);
 Route::get('/tweets', [TweetController::class, 'index']);
 Route::get('/users/{user}', [UserController::class, 'show']);
 Route::get('/explore', [ExploreController::class, 'index']);
 
 // Protected routes
 Route::middleware('auth:sanctum')->group(function () {
     Route::post('/logout', [AuthController::class, 'logout']);
     Route::get('/user', function (Request $request) {
         return $request->user();
     });
     
     Route::post('/tweets', [TweetController::class, 'store']);
     Route::delete('/tweets/{tweet}', [TweetController::class, 'destroy']);
     Route::post('/tweets/{tweet}/like', [TweetController::class, 'like']);
     Route::post('/tweets/{tweet}/retweet', [TweetController::class, 'retweet']);
     Route::get('/tweets/{tweet}', [TweetController::class, 'show']);
     
     Route::get('/users/suggestions', [UserController::class, 'suggestions']);
     Route::post('/users/{user}/follow', [UserController::class, 'follow']);
     Route::post('/users/{user}/unfollow', [UserController::class, 'unfollow']);
     
     Route::get('/notifications', [NotificationController::class, 'index']);
     Route::get('/messages', [MessageController::class, 'index']);
     Route::post('/messages', [MessageController::class, 'store']);
 });

