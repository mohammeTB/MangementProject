<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'name',
        'description',
        'duration',
        'actual_end_date',
        'rating',
        'status',
        'category',
        'budget',
        'chef_id',
        'client_id',
        'is_paid',
    ];
    protected $casts = [
        'actual_end_date' => 'date',
        'rating' => 'integer',
        'budget' => 'decimal:2',
    ];
    public function client(){
        return $this->belongsTo(User::class,'client_id');
    }
    public function chef(){
        return $this->belongsTo(User::class,'chef_id');
    }
    public function tasks(){
        return $this->hasMany(Task::class);
    }
    public function finances(){
        return $this->hasMany(Finance::class);
    }
    public function messages(){
        return $this->hasMany(Message::class);
    }
    public function employees(){
        return $this->belongsToMany(User::class,'project_user','project_id','employee_id')
            ->withPivot('role_in_project')
            ->withTimestamps();
    }
}
