<?php
 
 namespace App\Models;
 
 use Illuminate\Database\Eloquent\Model;
 use Illuminate\Database\Eloquent\Relations\BelongsTo;
 use Illuminate\Database\Eloquent\Relations\HasMany;
 
 class Tweet extends Model
 {
     protected $fillable = ['user_id', 'content', 'reply_to_id', 'retweet_id'];
 
     protected $appends = ['is_liked_by_user', 'is_retweeted_by_user'];
 
     public function user(): BelongsTo
     {
         return $this->belongsTo(User::class);
     }
 
     public function media(): HasMany
     {
         return $this->hasMany(Media::class);
     }
 
     public function likes(): HasMany
     {
         return $this->hasMany(Like::class);
     }
 
     public function replies(): HasMany
     {
         return $this->hasMany(Tweet::class, 'reply_to_id');
     }
 
     public function retweets(): HasMany
     {
         return $this->hasMany(Tweet::class, 'retweet_id');
     }
 
     public function originalTweet(): BelongsTo
     {
         return $this->belongsTo(Tweet::class, 'retweet_id');
     }
 
     public function getIsLikedByUserAttribute(): bool
     {
         if (!auth()->check()) return false;
         return $this->likes()->where('user_id', auth()->id())->exists();
     }
 
     public function getIsRetweetedByUserAttribute(): bool
     {
         if (!auth()->check()) return false;
         return $this->retweets()->where('user_id', auth()->id())->exists();
     }
 }
