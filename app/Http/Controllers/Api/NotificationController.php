<?php
 
 namespace App\Http\Controllers\Api;
 
 use App\Http\Controllers\Controller;
 use Illuminate\Http\Request;
 use Illuminate\Support\Facades\DB;
 
 class NotificationController extends Controller
 {
     public function index(Request $request)
     {
         return DB::table('notifications')
             ->where('user_id', $request->user()->id)
             ->join('users', 'notifications.from_user_id', '=', 'users.id')
             ->select('notifications.*', 'users.name as from_user_name')
             ->latest()
             ->paginate(20);
     }
 }

