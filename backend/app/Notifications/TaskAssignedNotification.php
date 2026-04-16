<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class TaskAssignedNotification extends Notification
{
    use Queueable;

    protected $task;

    public function __construct($task)
    {
        $this->task = $task;
    }

    public function via($notifiable)
    {
        return ['database', 'mail'];
    }

    public function toDatabase($notifiable)
    {
        return [
            'task_id'    => $this->task->id,
            'title'      => $this->task->name,
            'project'    => $this->task->project->name,
            'deadline'   => $this->task->deadline,
            'message'    => "You have been assigned a new task: " . $this->task->name
        ];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('New Task Assigned - ' . $this->task->title)
            ->line('You have a new task in project: ' . $this->task->project->name)
            ->line('Description: ' . $this->task->description)
            ->line('Deadline: ' . $this->task->deadline)
            ->action('View Task', url('/dashboard/tasks'))
            ->line('Good luck with your work!');
    }
    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return[
            'message'=>'You have a new task '.$this->task->name.' in project: '.$this->task->project->name,
        ] ;
    }
}
