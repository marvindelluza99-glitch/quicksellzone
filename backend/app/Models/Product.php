<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Product extends Model {
    protected $guarded = [];
    protected $appends = ["image_url"];
    public function category() { return $this->belongsTo(Category::class); }
    public function getImageUrlAttribute() { return $this->image ? asset("storage/".$this->image) : null; }
}
