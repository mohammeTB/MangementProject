<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProjectReadyForReview extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    protected $project;
    protected $type;

    public function __construct($project,$type='project_review')
    {
        $this->project = $project;
        $this->type = $type;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database','mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->line('The introduction to the notification.')
            ->action('Notification Action', url('/'))
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        if($this->type==='accept_project'){
            return [
                'project_id'   => $this->project->id,
                'project_name' => $this->project->name,
                'message'      => "Your task accepted! In This Project '{$this->project->name}'.",
                'type'         => 'accept_project'
            ];
        }
        if($this->type==='refuse_project'){
            return [
                'project_id'   => $this->project->id,
                'project_name' => $this->project->name,
                'message'      => "Update: The chef has requested corrections for project '{$this->project->name}'. Please review your tasks based on the meeting notes.",
                'type'         => 'refuse_project'
            ];
        }
        if($this->type==='project_delivered_to_client'){
            return [
                'project_id' => $this->project->id,
                'title' => 'Project Completed!',
                'message' => "Dear {$notifiable->name}, your project '{$this->project->name}' is now completed and ready for your final review.",
            ];
        }
        return [
            'project_id'   => $this->project->id,
            'project_name' => $this->project->name,
            'message'      => "All tasks completed! Project '{$this->project->name}' is ready for review.",
            'type'         => 'project_review'
        ];
    }
}
