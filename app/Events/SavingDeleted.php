<?php

namespace App\Events;

use App\Models\Saving;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class SavingDeleted
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $saving;

    public function __construct(Saving $saving)
    {
        $this->saving = $saving;
    }

    public function broadcastOn(): Channel
    {
        return new Channel('savings');
    }

    public function broadcastWith(): array
    {
        return [
            'saving' => $this->saving,
        ];
    }
}
