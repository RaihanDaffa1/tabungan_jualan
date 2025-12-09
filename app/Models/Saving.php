<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Saving extends Model
{
    use HasFactory;

    protected $fillable = [
        'date',
        'saver_name',
        'saving_type',
        'amount',
        'note',
        'created_by',
    ];
}
