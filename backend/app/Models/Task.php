<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = [
        'name','description','deadline','status','employee_id','project_id','chef_id',
    ];
    protected $casts = [
        'deadline' => 'date',
        'status' => 'string',
    ];
    public function employee(){
        return $this->belongsTo(User::class,'employee_id');
    }
    public function project(){
        return $this->belongsTo(Project::class);
    }
    public function chef(){
        return $this->belongsTo(User::class,'chef_id');
    }
    public function messages(){
        return $this->hasMany(Message::class);
    }
}
