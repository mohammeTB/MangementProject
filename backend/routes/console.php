<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('tasks:check-deadlines')->dailyAt('09:00')->weekdays();

Schedule::command('app:pay-salaries')->lastDayOfMonth('00:00')->withoutOverlapping();