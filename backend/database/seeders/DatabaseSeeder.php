<?php

namespace Database\Seeders;

use App\Models\Finance;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $owner = Role::create(['name'=>'owner','base_salary'=>null]);
        $admin = Role::create(['name'=>'admin','base_salary'=>20000.00]);
        $chef = Role::create(['name'=>'chef','base_salary'=>10000.00]);
        $employee = Role::create(['name'=>'employee','base_salary'=>7000.00]);
        $client = Role::create(['name'=>'client','base_salary'=>null]);
        $userOwner = User::create([
            'name'=>'Mohammed Talibi',
            'email'=>'owner@gmail.com',
            'password'=>Hash::make('owner81'),
            'role_id'=>$owner->id,
            'salary'=>0,
        ]);
        User::create([
            'name'=>'Ahmed Admin',
            'email'=>'admin@gmail.com',
            'password'=>Hash::make('admin81'),
            'role_id'=>$admin->id,
            'salary'=>$admin->base_salary,
        ]);
        Finance::create([
            'description'=>'Capital of App',
            'amount'=>100000.00,
            'category'=>'capital',
            'type'=>'income',
            'user_id'=>$userOwner->id,
        ]);
    }
}
