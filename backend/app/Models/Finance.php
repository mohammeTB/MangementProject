<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Finance extends Model
{
    protected $fillable = [
        'amount',
        'description',
        'type',
        'category',
        'project_id',
        'user_id',
    ];
    protected $casts = [
        'type' => 'string',
        'category' => 'string',
        'amount' => 'decimal:2',
    ];
    public function user(){
        return $this->belongsTo(User::class);
    }
    public function project(){
        return $this->belongsTo(Project::class);
    }
}
