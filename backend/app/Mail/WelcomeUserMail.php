<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeUserMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;
    public $user;
    public $password;
    public $type;
    /**
     * Create a new message instance.
     */
    public function __construct($user,$password=null,$type=null)
    {
        $this->user = $user;
        $this->password = $password;
        $this->type = $type;
    }
    public function build()
    {
        if($this->type == 'termination'){
            return $this->subject('Termination contract!')
                    ->html("
                        <h1>Hello {$this->user->name}!</h1>
                        <p>Your request accepted. You can now present in the office to continue the procedures.</p>
                    ");
        }
        return $this->subject($this->user->name.' '.$this->user->email.' '.$this->password);
    }
    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Welcome User Mail',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'view.name',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
