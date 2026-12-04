# Avis client et points fidélité — V40

## Fonctionnement
- Le formulaire d'avis apparaît dans l'espace client lorsqu'une demande atteint le statut `completed`.
- Le client choisit une note de 1 à 5 étoiles et peut ajouter un commentaire (1 000 caractères maximum).
- Un seul avis par demande est conservé ; un avis existant est affiché en lecture seule.
- Chaque avis envoyé ajoute 10 points au compteur local. Les points sont informatifs uniquement : ils ne représentent ni une remise ni une somme d'argent et ne sont pas utilisables au paiement.

## Stockage et limites
- Les avis sont conservés dans le `localStorage` du navigateur sur l'appareil utilisé.
- Ils ne sont ni envoyés au réparateur, ni publiés, ni synchronisés entre appareils ou navigateurs.
- L'affichage du compteur est filtré par les identifiants des demandes du compte client actuellement chargé.
- Effacer les données du site dans le navigateur peut supprimer les avis et les points. Il n'existe pas de sauvegarde serveur dans cette version.

## Pour une fidélisation réellement partagée
Une future version nécessiterait un stockage serveur, des règles d'accès, une politique de modération et des conditions de récompense explicites. Cela impliquerait de modifier Supabase, ce qui n'est pas autorisé dans le périmètre actuel.
