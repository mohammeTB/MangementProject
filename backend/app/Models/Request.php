<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Request extends Model
{
    protected $fillable = [
        'sender_id','receiver_id','reason','status','payload','type'
    ];
    protected $casts = [
        'payload' => 'array',
        'type' => 'string',
        'status' => 'string',
    ];
    public function sender(){
        return $this->belongsTo(User::class,'sender_id');
    }
    public function receiver(){
        return $this->belongsTo(User::class,'receiver_id');
    }
}
