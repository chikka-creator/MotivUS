<?php
 
 namespace App\Models;
 
 use Illuminate\Database\Eloquent\Model;
 use Illuminate\Database\Eloquent\Relations\BelongsTo;
 
 class Media extends Model
 {
     protected $fillable = ['tweet_id', 'file_path', 'media_type'];
 
     public function tweet(): BelongsTo
     {
         return $this->belongsTo(Tweet::class);
     }
 }

