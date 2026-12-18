# Plan Flow

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Deutsch](README.de.md) | **Français**

Un mod [Claude Code](https://claude.com/claude-code) qui montre le plan du travail que Claude est en train de faire, directement dans Claude Code. Un petit modèle propre au mod observe la session de côté et organise le travail en étapes, tâches et points de contrôle, et vous le voyez avancer : un arbre en direct au-dessus du prompt pendant le travail, et un organigramme dans un tiroir latéral quand vous voulez la vue d'ensemble.

![L'arbre du plan au-dessus du prompt : les étapes, les tâches en dessous et l'étape en cours avec ce qu'elle fait](docs/images/en/band.png)

## Démarrage rapide

Dans le prompt d'une session Claude Code :

```text
/plugin marketplace add https://github.com/SummerRiversound/plan-flow.git
/plugin install plan-flow@plan-flow
```

Demandez ensuite à Claude n'importe quelle tâche qui prend plus de quelques étapes. Un plan apparaît au-dessus du prompt en quelques secondes et suit le travail au fur et à mesure. Tapez `/flow` pour ouvrir l'organigramme.

## Plugin Paseo

Depuis la 0.3.0, Plan Flow est aussi un plugin [Paseo](https://paseo.sh). Il tient un tableau de plan en direct pour chaque agent, pour que vous puissiez passer d'un agent à l'autre et voir quand même où en est chacun : un panneau du plan que vous ouvrez depuis la pastille Plan Flow au-dessus du champ de saisie d'un agent tant que son plan a du travail en cours, ou à tout moment depuis l'Explorer ou avec « Ouvrir Plan Flow » dans le Command Center, et le nombre d'étapes terminées sur la ligne de l'espace de travail.

![Le panneau Plan Flow dans l'Explorer de Paseo, à côté de la conversation de l'agent, avec la pastille au-dessus du champ de saisie et le nombre sur la ligne de l'espace de travail](paseo/assets/desk.png)

Pour l'installer, ouvrez la liste des plugins de Paseo et cherchez « Plan Flow ». Il faut Paseo 0.17.5 ou plus récent et une commande `claude` connectée sur la machine qui exécute le daemon Paseo. [La présentation du plugin](paseo/OVERVIEW.fr.md) dit ce qu'il envoie et ce qu'il coûte.

## Ce que vous voyez

- **L'arbre au-dessus du prompt.** Le titre du plan, une ligne pâle sur le but du travail et une barre de progression, puis les étapes avec leurs tâches. L'étape en cours est en gras et montre une phrase sur ce qu'elle fait et pourquoi. Quand Claude vous attend (une question, une autorisation, ou un tour qui s'est terminé avec du travail restant et sans agents, workflows ou shells encore actifs en arrière-plan ; tant qu'ils tournent, la ligne le dit en texte normal), un `● En attente de votre réponse` bleu-violet s'affiche sous la barre de progression et l'étape en cours prend la même couleur. Les étapes terminées se replient sur une ligne, et l'arbre se limite à 10 lignes autour de l'étape en cours, pour ne jamais repousser votre conversation. Appuyez sur le titre (`▴`) pour le réduire au titre, à cette ligne et à la barre de progression, et à nouveau (`▾`) pour l'ouvrir. `Organigramme ▸` à droite ouvre le tiroir. Quand le plan est terminé, l'arbre se replie sur son titre, cette ligne et la barre de progression pleine, et reste jusqu'au début du plan suivant ; appuyez sur le titre pour l'ouvrir.
- **L'organigramme dans le tiroir.** `/flow` l'ouvre à côté de la conversation. Chaque étape est une boîte ; les étapes qui se déroulent en même temps sont côte à côte et se rejoignent en dessous. Les boîtes se déplient un niveau à la fois, et le tiroir suit l'étape en cours jusqu'à ce que vous fassiez défiler. Dans un tiroir étroit, ou avec `Vue en liste`, le même plan s'affiche sous forme de liste indentée. Dans l'app de bureau et dans l'éditeur, l'arbre et le tiroir utilisent la police de l'app : chaque étape est une carte arrondie reliée par des lignes, la barre de progression est une vraie barre, le tiroir défile tout seul et l'étape où en est Claude prend le focus.
- **Des liens vers ce que chaque étape a produit.** Une étape peut porter sa pull request, son issue, son commit, son artefact ou son fichier, affichés dans le tiroir sous des noms courts qui s'ouvrent d'un clic.
- **Les étapes que vous seul pouvez confirmer.** Certaines étapes ont besoin de vous : essayer quelque chose sur un téléphone, vous connecter, trancher une question. Elles attendent votre vérification sans retenir la progression, et sont listées ensemble sous la barre de progression. Appuyez sur l'une d'elles dans le tiroir pour la marquer `Vérifié`, ou appuyez sur `Discuter` pour commencer un message à son sujet dans le prompt.
- **Une note de clôture.** Quand toutes les étapes sont terminées, le tiroir se termine par le but du plan et la façon dont il a été atteint.

![L'organigramme dans le tiroir : des boîtes d'étape, deux branches qui avancent côte à côte, des liens sous les étapes qui les ont produits](docs/images/en/drawer.png)

## Comment le plan suit votre session

Le tableau suit le travail de toute la session, pas chaque message :

- Plus de travail sur la même tâche rejoint le plan en cours, sous l'étape qu'il prolonge ; une nouvelle étape n'est ajoutée que pour une nouvelle partie du travail.
- Un détour (par exemple, une correction de bug rapide en plein milieu) met le plan en cours de côté, et il revient quand le détour est fini. Les plans mis de côté sont en bas du tiroir ; appuyez sur l'un d'eux pour voir ses étapes.
- Tout recommencer annule le plan en cours.
- Une étape à refaire se rouvre et porte la marque `↺` jusqu'à ce qu'elle soit terminée.
- Le travail que Claude poursuit sans demander est une étape, y compris la revue, le merge ou la publication qui suivent la demande. Le travail après le plan qui attend votre feu vert ou quelqu'un d'autre (par exemple un merge que vous décidez, ou des commentaires de revue encore à venir) pend, pâle et en pointillé, après la dernière étape, deux au plus. Il ne compte pas dans la progression, devient une étape quand il commence et reste après la fin du plan.
- Une nouvelle tâche après un plan terminé commence un nouveau plan. Celui qui est terminé reste listé en haut du tiroir et nommé sur une ligne au-dessus du prompt, pour qu'un coup d'œil montre tout ce que la session a fait ; quand le travail y revient, il redevient le plan en cours.

Le planificateur du mod décide lequel de ces cas s'applique, à partir de vos messages, des appels que fait Claude et de ce que dit Claude. Après une réponse qui a suivi assez de travail, une copie de la conversation demande à Claude de concevoir le plan : l'objectif comme le résultat final que vous visez, les étapes comme tout le chemin jusque-là, et où en est chaque étape maintenant. La conversation de travail ne voit jamais le tableau : rien n'est ajouté à ce qu'elle lit, donc le mod ne change pas sa façon de travailler.

## Options

Réglez-les sur l'écran d'installation, ou plus tard dans `/config`.

| Option | Par défaut | Ce qu'elle fait |
| --- | --- | --- |
| `language` | `auto` | La langue de l'arbre, du tiroir et des notifications : `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `pt-BR`, `de` ou `fr`. `auto` suit le réglage de langue de Claude Code, puis la locale du système, puis l'anglais. |
| `autoShow` | activée | Affiche l'arbre dès qu'un plan commence. Désactivée, il n'apparaît qu'après que vous tapez `/flow`. |
| `enabled` | activée | Lance plan-flow dans chaque nouvelle session. Désactivée, une session démarre sans tableau et sans appel de modèle jusqu'à ce que vous tapiez `/flow on`. |
| `design` | activée | Après une réponse qui a suivi du travail et laissé le tableau inchangé, Claude remanie le plan dans un fork de la conversation et dit quelles étapes sont terminées. Désactivée, seul Haiku tient le tableau, ce qui coûte moins et suit le travail de moins près. |

`/flow off` désactive plan-flow dans la session en cours seulement : l'arbre et le tiroir disparaissent et aucun modèle n'est appelé. `/flow on` le réactive et rattrape ce qui s'est passé entre-temps. Le choix survit à `/reload-plugins`. `/flow status` indique s'il est activé ici et combien de jetons ses appels récents ont utilisés.

## L'essayer sans tâche

`/flow demo` parcourt des tableaux d'exemple : un plan avec des branches parallèles, un long plan, des étapes ajoutées et rouvertes, un détour, des étapes bloquées et ignorées, un plan terminé. `/flow demo next` passe au suivant et `/flow demo stop` termine. Votre propre tableau n'est pas touché.

## Ce qu'il lit et conserve

Le mod n'écrit aucun fichier et fonctionne uniquement par les hooks de Claude Code. Il n'ajoute aucun outil, ni rien à ce que lit Claude.

- **Conserve** le tableau de vos 100 sessions les plus récentes dans le stockage que Claude Code réserve à ce mod, pour qu'une session reprise retrouve son plan. Un tableau contient les titres des étapes, les détails, les notes et les liens écrits par Claude. À côté, pour les 20 sessions les plus récentes, se trouvent les 50 derniers appels de modèle du mod pour cette session (quand, quel appel, combien de temps il a pris, comment il s'est terminé, combien de jetons il a utilisés), pour pouvoir expliquer un tableau qui a cessé de changer.
- **Demande à un petit modèle (Haiku, avec un faible effort de réflexion) de tenir le tableau** : quand vous envoyez un message, tous les 6 appels qui changent quelque chose, une fois par minute pendant que Claude ne fait que lire, quand Claude dit quelque chose entre ses appels, quand Claude répond, et quand vous appuyez sur `↻` dans l'en-tête du tiroir, ce qui lui redonne ce qui s'est passé récemment pour vérifier le tableau ; pendant que Claude travaille, les consultations sont espacées d'au moins 20 secondes. Une consultation qui échoue est retentée une fois 15 secondes plus tard. Il envoie le tableau, votre message, une ligne par appel d'outil, y compris ceux d'un sous-agent (ce à quoi l'appel dit servir, le fichier qu'il touche ou le motif qu'il cherche, marqué s'il a échoué ; jamais le contenu des fichiers ni la sortie des commandes), une ligne par notification que reçoit Claude (une tâche en arrière-plan qui se termine), le début de ce que dit Claude entre ses appels et le début de la réponse de Claude. Ces appels passent par l'accès aux modèles de Claude Code, hors du coût total de la session, et prennent quelques milliers de jetons chacun, la plupart en cache.
- **Demande à une copie de la conversation de concevoir le plan** : seulement quand le tableau était à côté : après une réponse qui a suivi du travail, quand le petit modèle l'a regardée sans rien changer, et à la réponse suivante quand un plan revient après un détour. Une copie qui n'a pas répondu est redemandée à la réponse suivante après du travail. Une réponse sans appel d'outil derrière, comme l'explication d'une question, ne demande rien. La copie est la conversation même de la session, suivie du tableau et d'une question, exécutée sans outils ; sa réponse remanie le tableau, fixe quelles étapes sont terminées et ne va nulle part ailleurs. Elle tourne à côté des consultations du petit modèle, sans jamais les retenir ; le mod cesse de l'attendre au bout de deux minutes et écarte une réponse qui arrive après le remplacement du plan. Elle lit la conversation dans le cache de la session, donc chacune coûte à peu près autant qu'une requête de Claude lui-même.
- **Observe les appels d'outils** pour montrer ce que fait Claude (par exemple `Exécute Edit`) et pour les lignes ci-dessus. Il ne modifie ni ne refuse jamais un appel.
- **Lit** le réglage `language` de Claude Code et les variables d'environnement `LC_ALL`, `LC_MESSAGES` et `LANG`, seulement quand `language` vaut `auto`.
- **Vérifie s'il existe une version plus récente** : il liste le dossier où se trouve sa copie installée et, une fois par jour, lit `.claude-plugin/plugin.json` de ce dépôt sur raw.githubusercontent.com. Quand une copie plus récente est installée ou publiée, la ligne de titre du bandeau le signale. Définir `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` supprime la lecture réseau.
- **Remplit votre prompt** seulement quand vous appuyez sur `Discuter` sur une étape ; rien n'est envoyé tant que vous ne l'envoyez pas.

## Prérequis

Claude Code 2.1.318 ou plus récent, avec les mods (plugins de hooks de fonctions). Les mods sont en accès anticipé, et leur API peut changer d'une version à l'autre. L'arbre et le tiroir sont dessinés pour le terminal ; l'app de bureau et les extensions d'éditeur affichent les mêmes vues.

## Mettre à jour et désinstaller

```sh
claude plugin marketplace update plan-flow
claude plugin update plan-flow@plan-flow
claude plugin uninstall plan-flow@plan-flow
```

Une mise à jour s'applique après un redémarrage. Voir le [journal des modifications](CHANGELOG.md) pour ce que chaque version a changé.

## Développement

```sh
claude plugin validate .
claude plugin test .
claude --plugin-dir .
```

`tsconfig.json` étend `.claude-plugin/types/tsconfig.json`, que Claude Code écrit la première fois qu'il charge le mod depuis ce dossier ; lancez donc `claude --plugin-dir .` une fois avant de vérifier les types avec `tsc -p .`. L'apparence est décrite dans [DESIGN.md](DESIGN.md), et les publications suivent [RELEASING.md](RELEASING.md).

Pour voir comment le tableau a servi dans une vraie session, `bun scripts/review.ts` liste les sessions dont le tableau est enregistré, et `bun scripts/review.ts <session>` fait noter par Opus le dernier tableau que la personne a vu, selon la barre que son utilisateur a fixée en l'utilisant et les décisions de `.claude/CLAUDE.md`. Ajoutez `--replay` pour relancer le planificateur latéral sur la transcription de la session, appels des sous-agents compris, et noter aussi ce tableau, ce qui montre l'effet d'un changement des règles du planificateur sur la même session. La page liste aussi les appels de modèle enregistrés de la session. La page et les notes arrivent dans `.scratch/review/` ; les modèles sont appelés via `claude -p` avec votre propre connexion. `bun scripts/review-all.ts` note toutes les sessions enregistrées, cinq à la fois, et rassemble les notes dans `.scratch/review/index.html` ; `--limit N` ne prend que les N plus récentes et `--replay` est transmis tel quel.

## Soutien

Si Plan Flow vous aide, vous pouvez [m'offrir un café](https://ko-fi.com/riversound). Merci !

## Licence

[MIT](LICENSE)
