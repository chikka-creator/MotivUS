<?php
 
 namespace App\Http\Controllers\Api;
 
 use App\Http\Controllers\Controller;
 use App\Models\Tweet;
 use Illuminate\Http\Request;
 
 class ExploreController extends Controller
 {
     public function index(Request $request)
     {
         $query = $request->query('q');
         
         if ($query) {
             return Tweet::with(['user:id,name,email', 'media', 'originalTweet.user'])
                 ->withCount(['likes', 'replies', 'retweets'])
                 ->where('content', 'like', "%{$query}%")
                 ->latest()
                 ->paginate(20);
         }
 
         return Tweet::with(['user:id,name,email', 'media', 'originalTweet.user'])
             ->withCount(['likes', 'replies', 'retweets'])
             ->latest()
             ->paginate(20);
     }
 }

