<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chef_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('client_id')->constrained('users')->cascadeOnDelete();
            $table->string('name');
            $table->text('description');
            $table->date('duration');
            $table->string('category')->nullable();
            $table->date('actual_end_date')->nullable();
            $table->integer('rating')->nullable()->default(0); //rate by client
            $table->enum('status',['pending','in_progress','review','completed','canceled'])->default('pending');
            $table->decimal('budget',12,2)->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
