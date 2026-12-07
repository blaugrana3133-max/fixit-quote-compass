# Revue des performances RepairNow — V34

## Optimisation incluse

Le composant de conversation ne lance plus de polling en continu quand l'onglet est masqué. Au premier plan, les rafraîchissements sont séquentiels, espacés de 10 secondes et protégés contre le chevauchement si une requête prend plus longtemps que prévu. Le retour sur l'onglet déclenche une actualisation immédiate.

## Pourquoi

Les conversations peuvent être présentes plusieurs fois dans un espace client ou réparateur. Un intervalle permanent de 6 secondes par conversation pouvait multiplier les requêtes inutiles dans les onglets inactifs et superposer des appels lorsque le serveur répondait lentement.

## Vérification de performance à faire après déploiement

1. Dans Chrome, ouvrir Lighthouse sur la page d'accueil et sur `/devis` en mode mobile.
2. Enregistrer LCP, INP, CLS, TBT et poids JavaScript transféré.
3. Ouvrir une conversation, passer sur un autre onglet pendant au moins 30 secondes, puis revenir : les rafraîchissements doivent s'arrêter en arrière-plan et reprendre au retour.
4. Vérifier l'envoi et la réception de messages dans deux sessions de test.
5. Refaire les mesures sur le même appareil, réseau et profil navigateur pour comparer les résultats.

Aucun résultat Lighthouse n'est déclaré dans cette archive : il doit être mesuré sur l'URL de préproduction réelle.

## Passe V35 — découpage différé des outils professionnels

Les outils de diagnostic assisté et de communication d'intervention sont désormais chargés à la demande via `React.lazy` et `Suspense`, plutôt que d'être inclus directement dans le graphe initial du composant d'espace professionnel. Le module de communication est également différé pour le bouton de paiement de devis client. Les composants ne sont demandés que lorsque les conditions métier les affichent (intervention active et vérifiée, ou devis accepté à régler).

Objectif : réduire le JavaScript nécessaire au chargement initial des espaces client/réparateur et reporter le téléchargement de ces fonctionnalités jusqu'à leur utilisation. Le rendu fonctionnel et les appels métier restent inchangés ; aucun code Stripe ou Supabase n'a été modifié.

La réduction exacte du bundle et le gain de chargement doivent être confirmés par le build et Lighthouse sur la préproduction Lovable. Aucun gain chiffré n'est revendiqué sans ces mesures.

## Passe V116 — suspension des rafraîchissements en arrière-plan

Le chronomètre d'intervention et le tableau SLA utilisent maintenant `useVisibleInterval`. Les intervalles sont arrêtés lorsque le document devient invisible et redémarrés au retour, avec recalcul immédiat depuis les horodatages absolus. Cela évite les rendus périodiques inutiles dans les onglets inactifs sans fausser le temps écoulé.

L'export CSV du chronomètre neutralise aussi les valeurs qui pourraient être interprétées comme des formules dans un tableur et conserve l'URL Blob pendant un court délai après le clic de téléchargement.

Les gains CPU/batterie et les métriques Web Vitals doivent être mesurés dans un navigateur sur la préproduction. Aucun gain chiffré n'est déclaré dans cette version.
