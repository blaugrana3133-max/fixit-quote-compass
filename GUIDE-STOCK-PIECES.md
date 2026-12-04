# Stock de pièces détachées — RepairNow V39

Le module de stock est réservé à l'espace réparateur vérifié. Il permet d'ajouter et modifier des références, d'ajuster les quantités, de définir un seuil minimum, de repérer les références faibles et d'exporter l'inventaire au format CSV.

## Limite importante de cette version

Pour respecter la consigne de ne pas modifier Supabase, l'inventaire est enregistré dans le `localStorage` du navigateur, sous une clé distincte par adresse e-mail professionnelle. Il n'est donc **pas synchronisé** entre appareils, navigateurs ou membres d'une même entreprise. Les données locales peuvent être perdues si le stockage du navigateur est effacé. L'export CSV est prévu pour permettre une sauvegarde manuelle.

Ne pas utiliser ce stockage local comme source unique pour une gestion de stock multi-utilisateur ou comptable. Une synchronisation centralisée nécessiterait une évolution ultérieure de l'architecture et une autorisation explicite de modifier le backend.
