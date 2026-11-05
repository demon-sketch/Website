<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search', '');

        // Query data user dengan filter pencarian nama atau email
        $users = User::query()
            ->when($search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString(); // Mempertahankan query string saat navigasi halaman[cite: 60]

        return Inertia::render('users/index', [
            'users'      => $users,
            'filters'    => [
                'search' => $search,
            ],
            'totalUsers' => User::count(), // Mengirim total seluruh user[cite: 62]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('users/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
{
    $validated = $request->validate([
        'name' => [
            'required',
            'max:255',
        ],
        'email' => [
            'required',
            'email',
            'unique:users,email',
        ],
        'password' => [
            'required',
            'min:8',
        ],
        'role' => [
            'required',
            'in:admin,manager,user',
        ],
    ]);

    $validated['password'] = Hash::make($validated['password']);

    User::create($validated);

    Inertia::flash('toast', [
        'type' => 'success',
        'message' => 'User berhasil ditambahkan',
    ]);

    return redirect()->route('users.index');
}

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(User $user)
    {
        return Inertia::render('users/edit', [
            'user' => $user
        ]);
    }

    /**
     * Update the specified resource in storage.
     */

public function update(
    Request $request,
    User $user
) {
    $validated = $request->validate([
        'name' => [
            'required',
            'max:255'
        ],
        'email' => [
            'required',
            'email',
            Rule::unique('users')
                ->ignore($user->id)
        ],
        'role' => [
            'required',
            'in:admin,manager,user'
        ],
        'password' => [
            'nullable',
            'string',
            'min:8',
        ],
    ]);

    // Jika password diisi, hash password tersebut
    if ($request->filled('password')) {
        $validated['password'] = Hash::make($request->password);
    } else {
        // Hapus key password dari array agar tidak menimpa password lama dengan null
        unset($validated['password']);
    }

    $user->update($validated);

    return redirect()
        ->route('users.index')
        ->with(
            'success',
            'User berhasil diperbarui'
        );
}

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(
        User $user
    ) {
        if (
            $user->role === 'admin'
        ) {
            return redirect()
                ->back()
                ->with(
                    'error',

                    'Admin tidak boleh dihapus'
                );
        }
        $user->delete();
        return redirect()
            ->route('users.index')
            ->with(
                'success',
                'User berhasil dihapus'
            );
    }
}
