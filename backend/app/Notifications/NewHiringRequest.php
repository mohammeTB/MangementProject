<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewHiringRequest extends Notification
{
    use Queueable;
    protected $data;
    protected $type;
    /**
     * Create a new notification instance.
     */
    public function __construct($data, $type='admin_notification')
    {
        $this->data = $data;
        $this->type = $type;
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
        if ($this->type === 'welcome_user') {
            return [
                'title'   => 'Welcome to the team !',
                'message' => 'Your account has been successfully activated. You can now get started.',
                'type'    => 'welcome'
            ];
        }
        if ($this->type === 'project_negotiation') {
            return[
                'request_id' => $this->data->id,
                'message' => $this->data->payload['name'].' '.$this->data->reason,
                'applicant_email' => $this->data->payload['client_email'],
                'description' => $this->data->payload['description'],
                'duration' => $this->data->payload['duration'],
                'type' => 'negotiate_project',
            ];
        }
        if ($this->type === 'submit_update') {
            return [
                'request_id' => $this->data->id,
                'message' => $this->data->payload['name'].' '.$this->data->reason,
                'type'    => 'update_info'
            ];
        }
        if ($this->type === 'submit_leave') {
            return [
                'request_id' => $this->data->id,
                'message' => $this->data->payload['name'].' '.$this->data->reason,
                'start_date' => $this->data->payload['start_date'],
                'end_date' => $this->data->payload['end_date'],
                'type'    => 'leave'
            ];
        }
        if ($this->type === 'submit_termination') {
            return [
                'request_id' => $this->data->id,
                'message' => $this->data->payload['name'].' '.$this->data->reason,
                'type'    => 'termination'
            ];
        }
        if ($this->type === 'approve_update') {
            return [
                'message' => "Your request accepted. You can now update your info",
                'type'    => 'update_info'
            ];
        }
        if ($this->type === 'reject_update') {
            return [
                'message' => "Your request rejected. You can't update your info",
                'type'    => 'update_info'
            ];
        }
        if ($this->type === 'approve_leave') {
            return [
                'message' => "Your request accepted. You can now leave respecting the end date",
                'type'    => 'leave'
            ];
        }
        if ($this->type === 'reject_leave') {
            return [
                'message' => "Your request refused. You have work has to be done",
                'type'    => 'leave_terminate'
            ];
        }
        if ($this->type === 'register_client') {
            return [
                'request_id' => $this->data->id,
                'message' => "New client has registered",
                'applicant_name' => $this->data['name'],
                'applicant_email' => $this->data['email'],
                'type'    => 'register'
            ];
        }
        if ($this->type === 'reject_negotiate_project') {
            return [
                'message' => "Your request refused. If you need any update of this project you should present to the office.",
                'type'    => 'negotiate_project'
            ];
        }
        if ($this->type === 'client_refuse') {
            return [
                'message' => "Client refused the new price of project.",
                'type'    => 'negotiate_project'
            ];
        }
        if ($this->type === 'client_accept') {
            return [
                'message' => "Client accepted the new price of project.",
                'type'    => 'negotiate_project'
            ];
        }
        if ($this->type === 'negotiate_client') {
            return [
                'request_id' => $this->data->id,
                'message' => 'Admin has set a price for your project: ' . ($this->data->payload['name'] ?? ''),
                'suggested_price' => $this->data->payload['admin_suggested_price'] . ' DH',
                'note' => 'Admin suggests: ' . $this->data->payload['admin_suggested_price'] . ' DH. You can visit the office to discuss more.',
                'type' => 'negotiate_client'
            ];
        }
        if ($this->type === 'project_start') {
            return [
                'project_id' => $this->data->id,
                'message' => 'Great news! Your project "' . $this->data->name . '" has officially started.',
                'chef_name' => $this->data->chef->name ?? 'Assigned Manager',
                'status' => 'pending',
                'category' => $this->data->category,
                'type' => 'project_start'
            ];
        }
        if ($this->type === 'new_project_assigned') {
            return [
                'project_id'   => $this->data->id,
                'project_name' => $this->data->name,
                'client_name'  => $this->data->client->name ?? 'Client',
                'price'        => $this->data->price . ' DH',
                'deadline'     => $this->data->duration,
                'message'      => 'A new project has been assigned to you: ' . $this->data->name,
                'speciality'   => $this->data->type ?? 'General',
                'category' => $this->data->category,
                'type'         => 'new_project_assigned'
            ];
        }
        return [
            'request_id' => $this->data->id,
            'applicant_name' => $this->data->payload['name'],
            'applicant_email' => $this->data->payload['email'],
            'message' => 'Request hiring from' . $this->data->payload['name'],
            'cv' => $this->data->payload['cv_link'],
            'type' => 'hiring'
        ];
    }
}
