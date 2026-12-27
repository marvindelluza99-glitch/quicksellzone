<?php
namespace App\Http\Controllers;

use App\Models\Promo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PromoController extends Controller
{
    private function staff(Request $r) {
        abort_unless(in_array($r->user()->role, ['owner', 'admin']), 403, 'Staff only');
    }

    private function data(Request $r): array {
        $d = $r->validate([
            'title' => 'required|string|max:80',
            'message' => 'nullable|string|max:160',
            'badge' => 'nullable|string|max:20',
            'link' => ['nullable', 'string', 'max:255', 'regex:#^(/(?![/\\\\])|https?://)#'],
            'image' => 'nullable|image|max:2048',
            'starts_on' => 'nullable|date',
            'ends_on' => 'nullable|date' . ($r->filled('starts_on') ? '|after_or_equal:starts_on' : ''),
            'is_active' => 'required|boolean',
        ]);
        unset($d['image']);
        if ($r->hasFile('image')) {
            $d['image'] = $r->file('image')->store('promos', 'public');
        }
        return $d;
    }

    // Public: only promos that are switched on and within their dates (Philippine time).
    public function index() {
        $today = now('Asia/Manila')->toDateString();
        return Promo::where('is_active', true)
            ->where(fn ($q) => $q->whereNull('starts_on')->orWhereDate('starts_on', '<=', $today))
            ->where(fn ($q) => $q->whereNull('ends_on')->orWhereDate('ends_on', '>=', $today))
            ->latest('id')->get();
    }

    public function all(Request $r) {
        $this->staff($r);
        return Promo::latest('id')->get();
    }

    public function store(Request $r) {
        $this->staff($r);
        return Promo::create($this->data($r));
    }

    public function update(Request $r, Promo $promo) {
        $this->staff($r);
        $old = $promo->image;
        $promo->update($this->data($r));
        if ($old && $old !== $promo->image) Storage::disk('public')->delete($old);
        return $promo;
    }

    public function destroy(Request $r, Promo $promo) {
        $this->staff($r);
        if ($promo->image) Storage::disk('public')->delete($promo->image);
        $promo->delete();
        return ['ok' => true];
    }
}