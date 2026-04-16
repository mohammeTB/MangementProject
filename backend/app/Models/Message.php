<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = [
        'message',
        'is_read',
        'project_id',
        'task_id',
        'receiver_id',
        'sender_id',
    ];
    protected $casts = [
        'is_read' => 'boolean',
    ];
    public function sender(){
        return $this->belongsTo(User::class,'sender_id');
    }
    public function receiver(){
        return $this->belongsTo(User::class,'receiver_id');
    }
    public function project(){
        return $this->belongsTo(Project::class);
    }
    public function task(){
        return $this->belongsTo(Task::class);
    }
}
