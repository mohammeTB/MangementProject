<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    //(done)
    public function login (Request $request){
        $validated = $request->validate([
            'email'=>'required|email',
            'password'=>'required',
        ]);
        $user = User::with('role')->where('email',$validated['email'])->first();
        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json(['message' => 'Invalid Credentials'], 401);
        }
        if ($user->status === 'fired') {
            return response()->json([
                'message' => "Your account is deactivated. Contact HR."
            ], 403);
        }
        $user->tokens()->delete();
        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json([
            'user'=>[
                'name'=>$user->name,
                'email'=>$user->email,
                'status'=>$user->status,
                'role'=>$user->role->name,
            ],
            'token'=>$token,
            'message'=>'Logged In Successfully'
        ],200);
    }
    public function logout(Request $request){
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message'=>'Logged Out Successfully'],200);
    }
}
