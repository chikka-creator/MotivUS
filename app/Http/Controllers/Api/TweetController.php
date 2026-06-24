<?php
 
 namespace App\Http\Controllers\Api;
 
 use App\Http\Controllers\Controller;
 use App\Models\Tweet;
 use App\Models\Media;
 use Illuminate\Http\Request;
 use Illuminate\Support\Facades\Storage;
 
 class TweetController extends Controller
 {
     public function index(Request $request)
     {
         return Tweet::with(['user:id,name,email', 'media', 'originalTweet.user'])
             ->withCount(['likes', 'replies', 'retweets'])
             ->latest()
             ->paginate(20);
     }
 
     public function store(Request $request)
     {
         $request->validate([
             'content' => 'nullable|string|max:280',
             'media.*' => 'nullable|file|mimes:jpg,jpeg,png,mp4,mov|max:20480',
             'reply_to_id' => 'nullable|exists:tweets,id',
             'retweet_id' => 'nullable|exists:tweets,id',
         ]);
 
         if (!$request->content && !$request->retweet_id && !$request->hasFile('media')) {
             return response()->json(['message' => 'Tweet cannot be empty'], 422);
         }
 
         $tweet = Tweet::create([
             'user_id' => $request->user()->id,
             'content' => $request->content,
             'reply_to_id' => $request->reply_to_id,
             'retweet_id' => $request->retweet_id,
         ]);
 
         if ($request->hasFile('media')) {
             foreach ($request->file('media') as $file) {
                 $path = $file->store('tweets', 'public');
                 $type = str_contains($file->getMimeType(), 'video') ? 'video' : 'image';
                 
                 Media::create([
                     'tweet_id' => $tweet->id,
                     'file_path' => $path,
                     'media_type' => $type,
                 ]);
             }
         }
 
         if ($request->reply_to_id) {
             $parent = Tweet::find($request->reply_to_id);
             if ($parent && $parent->user_id !== $request->user()->id) {
                 \App\Models\Notification::create([
                     'user_id' => $parent->user_id,
                     'from_user_id' => $request->user()->id,
                     'type' => 'reply'
                 ]);
             }
         }
 
         return response()->json(
             $tweet->load(['user:id,name,email', 'media', 'originalTweet.user'])
                   ->loadCount(['likes', 'replies', 'retweets']), 
             201
         );
     }
 
     public function destroy(Tweet $tweet)
     {
         if ($tweet->user_id !== auth()->id()) {
             return response()->json(['message' => 'Unauthorized'], 403);
         }
 
         // Delete media files from storage
         foreach ($tweet->media as $medium) {
             Storage::disk('public')->delete($medium->file_path);
         }
         
         $tweet->media()->delete();
         $tweet->delete();
 
         return response()->json(['message' => 'Tweet deleted successfully']);
     }

     public function like(Tweet $tweet, Request $request)
     {
         $like = $tweet->likes()->where('user_id', $request->user()->id)->first();
         
         if ($like) {
             $like->delete();
             return response()->json(['message' => 'Unliked', 'liked' => false]);
         }

         $tweet->likes()->create(['user_id' => $request->user()->id]);
         
         if ($tweet->user_id !== $request->user()->id) {
             \App\Models\Notification::create([
                 'user_id' => $tweet->user_id,
                 'from_user_id' => $request->user()->id,
                 'type' => 'like'
             ]);
         }

         return response()->json(['message' => 'Liked', 'liked' => true]);
     }

     public function retweet(Tweet $tweet, Request $request)
     {
         $retweet = Tweet::where('user_id', $request->user()->id)
                         ->where('retweet_id', $tweet->id)
                         ->first();

         if ($retweet) {
             $retweet->delete();
             return response()->json(['message' => 'Unretweeted', 'retweeted' => false]);
         }

         Tweet::create([
             'user_id' => $request->user()->id,
             'retweet_id' => $tweet->id,
         ]);

         if ($tweet->user_id !== $request->user()->id) {
             \App\Models\Notification::create([
                 'user_id' => $tweet->user_id,
                 'from_user_id' => $request->user()->id,
                 'type' => 'retweet'
             ]);
         }

         return response()->json(['message' => 'Retweeted', 'retweeted' => true]);
     }

     public function show(Tweet $tweet)
     {
         $tweet->load(['user:id,name,email', 'media', 'originalTweet.user'])
               ->loadCount(['likes', 'replies', 'retweets']);
               
         $replies = Tweet::where('reply_to_id', $tweet->id)
               ->with(['user:id,name,email', 'media', 'originalTweet.user'])
               ->withCount(['likes', 'replies', 'retweets'])
               ->latest()
               ->get();
               
         return response()->json([
             'tweet' => $tweet,
             'replies' => $replies
         ]);
     }
 }

