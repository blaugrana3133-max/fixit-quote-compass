# RepairNow V108 — moteur d'aide au raisonnement technique

## Ajouts
- Module pur `src/lib/repair-analysis.ts` pour calculer une résolution simple de la loi d'Ohm et la puissance dissipée à partir de deux grandeurs connues.
- Validation stricte des entrées : valeurs numériques finies, non négatives et cas mathématiques impossibles explicitement refusés.
- Triage de sécurité pour liquide, batterie gonflée, fumée/odeur de brûlé, échauffement anormal et équipement secteur/haute tension endommagé.
- Générateur de synthèse structurée qui sépare contrôles effectués, hypothèses non confirmées et alertes de sécurité.
- Tests statiques de régression V108.

## Limites
- Ces fonctions constituent une bibliothèque locale d'aide pédagogique ; elles ne sont pas un modèle IA, ne consultent pas les documentations constructeur et ne valident pas les réparations.
- Aucun test électrique réel, aucune instruction de mesure sur circuit alimenté et aucune intervention sur secteur/haute tension ne sont proposés.
- Aucune modification Supabase, aucun service externe, aucun secret et aucun déploiement.
