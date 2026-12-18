<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateLivreRequest extends FormRequest
{public function authorize(): bool
{
    return true;
}

public function rules(): array
{
    // PATCH : on ne valide que les champs envoyés ("sometimes")
    // PUT : tous les champs sont obligatoires
    $p = $this->isMethod('patch') ? 'sometimes|' : '';

    return [
        'titre'    => $p . 'required|string|max:255',
        'auteur'   => $p . 'required|string|max:150',
        'prix'     => $p . 'required|numeric|min:0',
        'quantite' => $p . 'required|integer|min:0',
    ];
}
}
