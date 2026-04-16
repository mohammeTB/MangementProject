<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Contract extends Model
{
    protected $fillable = [
        'monthly_salary',
        'start_date',
        'end_date',
        'type',
        'status',
        'speciality',
        'user_id',
    ];
    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'status' => 'string',
        'type' => 'string',
        'monthly_salary' => 'decimal:2',
    ];
    public function user(){
        return $this->belongsTo(User::class);
    }
}
