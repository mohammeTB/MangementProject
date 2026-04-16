<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProjectPaidNotification extends Notification
{
    use Queueable;
    protected $project;
    protected $client;
    /**
     * Create a new notification instance.
     */
    public function __construct($project, $client)
    {
        $this->project = $project;
        $this->client = $client;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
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
        return [
            'project_id' => $this->project->id,
            'title'      => '💰 New Income Received',
            'message'    => "The project '{$this->project->name}' has been paid by client: {$this->client->name}.",
            'amount'     => $this->project->budget,
            'type'       => 'finance'
        ];
    }
}
