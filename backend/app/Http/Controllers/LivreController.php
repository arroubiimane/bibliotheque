<?php

namespace App\Http\Controllers;
use App\Models\Livre;
use App\Http\Requests\StoreLivreRequest;
use App\Http\Resources\LivreResource;
use Illuminate\Http\Request;
use App\Http\Requests\UpdateLivreRequest;

class LivreController extends Controller
{
    // 3.a : consulter tous les livres
public function index()
{
    return LivreResource::collection(Livre::all());
}

// 3.b : consulter un livre (404 si inexistant)
public function show($id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json(['message' => 'Livre introuvable'], 404);
    }

    return new LivreResource($livre);
}

// 3.c : ajouter un livre (201)
public function store(StoreLivreRequest $request)
{
    $livre = Livre::create($request->validated());

    return (new LivreResource($livre))->response()->setStatusCode(201);
}
// 4.a et 4.b : modification complète (PUT) ou partielle (PATCH)
public function update(UpdateLivreRequest $request, $id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json(['message' => 'Livre introuvable'], 404);
    }

    $livre->update($request->validated());

    return new LivreResource($livre);
}

// 4.c : suppression (404 si inexistant)
public function destroy($id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json(['message' => 'Livre introuvable'], 404);
    }

    $livre->delete();

    return response()->json(['message' => 'Livre supprimé'], 200);
}
}
