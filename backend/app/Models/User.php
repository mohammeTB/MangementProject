<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;
    use HasApiTokens;
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'salary',
        'status',
        'role_id',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    public function role(){
        return $this->belongsTo(Role::class);
    }
    public function projectAsChef(){
        return $this->hasMany(Project::class,'chef_id');
    }
    public function projectAsClient(){
        return $this->hasMany(Project::class,'client_id');
    }
    public function tasks(){
        return $this->hasMany(Task::class,'employee_id');
    }
    public function contracts(){
        return $this->hasMany(Contract::class);
    }
    public function sentMessages(){
        return $this->hasMany(Message::class,'sender_id');
    }
    public function sentRequests(){
        return $this->hasMany(Request::class,'sender_id');
    }
    public function receivedMessages(){
        return $this->hasMany(Message::class,'receiver_id');
    }
    public function receivedRequests(){
        return $this->hasMany(Request::class,'receiver_id');
    }
    public function finances(){
        return $this->hasMany(Finance::class);
    }
    public function teams(){
        return $this->belongsToMany(Project::class,'project_user','employee_id','project_id')
                ->withPivot('role_in_project')
                ->withTimestamps();
    }
}
