<?php
 
 namespace App\Http\Controllers\Api;
 
 use App\Http\Controllers\Controller;
 use App\Models\User;
 use App\Models\Follow;
 use Illuminate\Http\Request;
 
 class UserController extends Controller
 {
     public function show(User $user)
     {
         return response()->json([
             'user' => $user,
             'tweets' => $user->tweets()
                              ->with(['user:id,name,email', 'media', 'originalTweet.user'])
                              ->withCount(['likes', 'replies', 'retweets'])
                              ->latest()
                              ->paginate(20),
             'followers_count' => $user->followers()->count(),
             'following_count' => $user->following()->count(),
             'is_following' => auth()->check() && Follow::where('follower_id', auth()->id())
                                    ->where('following_id', $user->id)
                                    ->exists(),
         ]);
     }
 
     public function suggestions(Request $request)
     {
         $userId = auth()->id();
         
         $suggestions = \App\Models\User::where('id', '!=', $userId)
             ->whereNotIn('id', function($query) use ($userId) {
                 $query->select('following_id')
                       ->from('follows')
                       ->where('follower_id', $userId);
             })
             ->inRandomOrder()
             ->take(3)
             ->get(['id', 'name', 'email']);
             
         return response()->json($suggestions);
     }
 
     public function follow(User $user, Request $request)
     {
         $followerId = auth()->id();
         
         if ($followerId === $user->id) {
             return response()->json(['message' => 'You cannot follow yourself'], 400);
         }
 
         $follow = Follow::firstOrCreate([
             'follower_id' => $followerId,
             'following_id' => $user->id,
         ]);
 
         if ($follow->wasRecentlyCreated) {
             \App\Models\Notification::create([
                 'user_id' => $user->id,
                 'from_user_id' => $followerId,
                 'type' => 'follow'
             ]);
         }
 
         return response()->json(['message' => 'Followed successfully']);
     }
 
     public function unfollow(User $user)
     {
         Follow::where('follower_id', auth()->id())
               ->where('following_id', $user->id)
               ->delete();
 
         return response()->json(['message' => 'Unfollowed successfully']);
     }
 }

