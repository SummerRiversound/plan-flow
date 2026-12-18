# Plan Flow

Plan Flow tient un tableau de plan en direct pour chaque agent. Le tableau montre à quoi sert le travail, les étapes du chemin avec les points de contrôle en dessous, l'étape où en est l'agent et les étapes que vous seul pouvez confirmer. Vous pouvez passer d'un agent à l'autre et voir quand même où en est chacun.

## Ce que vous voyez

- **Le panneau du plan.** Ouvrez-le depuis la pastille Plan Flow au-dessus du champ de saisie d'un agent tant que son plan a du travail en cours, et à tout moment depuis l'Explorer ou avec « Ouvrir Plan Flow » dans le Command Center. Avant le premier plan, le panneau indique quand il apparaît. Chaque étape est une carte reliée à la suivante par une ligne ; les étapes qui se déroulent en même temps sont côte à côte. L'étape où en est l'agent est ouverte, les étapes finies se replient et une barre de progression compte les étapes terminées.
- **Les étapes à vérifier.** Une étape qui vous attend (un choix, quelque chose à essayer sur un appareil, une approbation) est marquée à vérifier et comptée en haut du panneau.
- **Un compteur sur la ligne de l'espace de travail.** Un espace de travail dont l'agent a un plan inachevé montre combien de ses étapes sont terminées, par exemple `3/8`.

## Comment ça marche

1. Quand le tour d'un agent se termine, le plugin lit ce tour dans la chronologie de l'agent : votre demande, chaque appel d'outil sur une ligne et la réponse de l'agent.
2. Un petit modèle (Claude Haiku) met le tableau à jour à partir de cela : il commence un plan pour un travail en plusieurs étapes, marque les étapes terminées et suit le travail quand il change de direction.
3. Un modèle plus grand (Claude Sonnet) remanie le plan à partir d'un court journal de toute la session quand le petit modèle a laissé le tableau inchangé après du travail, ou quand l'agent reste inactif trois minutes après un tour de travail. Il corrige les statuts, ajoute le travail fait qui n'apparaissait pas et nomme ce qui reste.

Une question, une discussion ou un travail en une seule étape laissent le tableau tel quel.

## Installation

- Claude Code doit être installé et connecté sur la machine qui exécute le daemon Paseo, sous la commande `claude`. Chaque appel de modèle passe par lui, quel que soit le fournisseur utilisé par l'agent lui-même.
- Paseo 0.17.5 ou plus récent. Testé sur macOS.
- Il n'y a aucun réglage.

## Données et coûts

- Après chaque tour, le plugin envoie le texte de ce tour à Anthropic via Claude Code, avec le compte Claude de l'agent (le compte qu'un plugin de comptes a attribué à cet agent, sinon le compte avec lequel Claude Code est connecté sur la machine du daemon) : votre demande, la réponse de l'agent, les commandes et fichiers qu'il a utilisés et le début de ce que certains outils ont renvoyé. Un appel de remaniement envoie de la même façon un court journal de toute la session.
- Ces appels s'exécutent sans outils, sans vos réglages de Claude Code, sans skills ni serveurs MCP et sans session enregistrée.
- Ils sont facturés à ce compte Claude et comptent dans ses limites d'utilisation. Un appel du petit modèle coûte une fraction de centime. Les appels du modèle plus grand s'arrêtent pour un agent une fois qu'ils atteignent 2 $.
- Les tableaux sont enregistrés sur la machine du daemon, dans `plugin-data/plan-flow/` à l'intérieur du dossier Paseo du daemon (`~/.paseo` par défaut).

## Limites

- Sans la commande `claude` sur la machine du daemon, aucun plan n'est dessiné.
- Quand un appel de modèle ne donne pas de réponse, par exemple parce que le compte a atteint une limite d'utilisation, le panneau dit ce qui n'a pas marché et quoi faire, par exemple installer Claude Code ou attendre que la limite se réinitialise, affiche dessous la raison donnée par Claude Code et garde le dernier plan jusqu'à ce qu'un appel réponde. Après trois appels échoués d'affilée sur un compte, ses appels sont suspendus pendant 15 minutes.
- Les agents en arrière-plan n'ont pas de plan.
- Un appel de remaniement lit les 2 000 entrées les plus récentes de la chronologie d'une session, donc les tours les plus anciens d'une très longue session ne sont pas lus.
- Le plan suit la langue dans laquelle vous écrivez.
