<?php
 
 namespace App\Http\Controllers\Api;
 
 use App\Http\Controllers\Controller;
 use Illuminate\Http\Request;
 use Illuminate\Support\Facades\DB;
 
 class MessageController extends Controller
 {
     public function index(Request $request)
     {
         return \App\Models\Message::with(['sender:id,name', 'receiver:id,name'])
             ->where(function($q) use ($request) {
                 $q->where('sender_id', $request->user()->id)
                   ->orWhere('receiver_id', $request->user()->id);
             })
             ->latest()
             ->paginate(20);
     }

     public function store(Request $request)
     {
         $request->validate([
             'receiver_id' => 'required|exists:users,id',
             'message' => 'required|string|max:1000',
         ]);

         $message = \App\Models\Message::create([
             'sender_id' => $request->user()->id,
             'receiver_id' => $request->receiver_id,
             'message' => $request->message,
         ]);

         return response()->json($message->load(['sender:id,name', 'receiver:id,name']), 201);
     }
 }

