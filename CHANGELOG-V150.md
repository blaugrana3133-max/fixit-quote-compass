# RepairNow V150 — Acquisition et campagnes

- Ajout d'un générateur de liens de campagne UTM dans le tableau de croissance de l'administration.
- Paramètres configurables : destination, source, support et nom de campagne.
- Validation stricte des URL HTTP(S) et normalisation des valeurs UTM.
- Reconnaissance et catégorisation des paramètres UTM présents sur la page courante.
- Conservation des paramètres déjà présents dans l'URL de destination.
- Limite explicitement affichée : aucune source n'est encore persistée avec une demande, donc les conversions par canal ne sont pas calculables.
- Aucune migration, nouvelle table, écriture Supabase, modification Stripe ou ajout d'outil tiers.
