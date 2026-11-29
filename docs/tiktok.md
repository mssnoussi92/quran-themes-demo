# TikTok, une chaîne à part

**Décision du propriétaire, 2026-11-29** (revue de la semaine, questions à choix) : TikTok sort de la publication
automatique de quran-reels (reels et vidéos thématiques, quran-reels PR #136) et devient une chaîne à part, avec un
contenu fait pour son public : « on s'adapte pour le traiter comme une chaîne à part et on refait le travail avec les
leçons tirées, on crée du contenu spécifique ». Le compte reste `@quran.words.daily` (connexion gardée).

## Pourquoi

Ce que montrent ses captures (`docs/insights.md` de quran-reels, captures du 22 et du 29 novembre) :

- **TikTok montre nos vidéos à la région du compte, l'Europe**, quoi qu'on fasse : Royaume-Uni 26 à 54 %, puis Pays-Bas,
  Allemagne, Suède, Belgique ; la France 2,5 à 6 % (un reel à 36 %). Trois spectateurs sur quatre sont des femmes de 18 à 34
  ans ; 99 % ne nous suivent pas ; 95 à 98 % viennent de « Pour toi ». Rien n'a changé ces pays : ni la voix arabe (la
  bande-annonce), ni le lieu « Cairo », ni la légende tout en arabe (24 au 30 novembre), ni les hashtags arabes.
- **Ils aiment le Coran et partent** : 18 à 22 % des vues donnent un j'aime (117 pour 588 sur 97:1-5), au plus fort à 0:00
  ou 0:01 ; puis 2 à 4 s regardées en moyenne. TikTok montre une vidéo plus loin sur le temps regardé, pas sur les j'aime.
- **Ce qu'ils peuvent suivre retient un peu mieux** : les reels (récitation, traduction anglaise à l'écran) 2,7 à 3,6 s et
  0,8 à 2,7 % vues en entier ; les vidéos thématiques (narration en égyptien) 1,9 à 3,8 s et 0 à 0,7 %.
- **La rémunération** (Creator Rewards) ne compte que les vidéos d'au moins une minute, et demande 10 000 abonnés et
  100 000 vues sur 30 jours (43 abonnés et environ 33 000 vues par mois le 29 novembre) : la croissance d'abord, donc le
  temps regardé.

## Le public et la langue

Des musulmans d'Europe, surtout des femmes de 18 à 34 ans, qui ne comprennent pas l'arabe et aiment la récitation.
**Narration en anglais, sous-titres en français** (son choix, 2026-11-29 ; recommandation de la session : l'anglais seul, le
français ensuite et à part ; il a choisi les deux). La récitation reste en arabe, par un vrai récitateur (règle obligatoire) ;
le texte arabe du verset reste à l'écran, plus petit ; la traduction du verset en anglais (Sahih International, par id du
registre), en grand.

**À trancher avant le premier rendu** : la traduction **française des versets**. Aucune traduction n'est écrite par l'IA :
il faut une édition publiée, au registre par id, téléchargée depuis une API (comme Sahih International). Candidates à
vérifier (licence, présence sur l'API de quran.com) : Muhammad Hamidullah, Rachid Maach, Montada Islamic Foundation. Les
sous-titres français de **la narration** sont à nous : écrits avec le script, validés par le propriétaire.

## Le format (les leçons)

| Leçon | Règle de la chaîne |
| --- | --- |
| Tout se joue dans les 3 premières secondes | Première image : une question en anglais sur ce qui touche ce public, lisible d'un coup, son sous-titre français dessous |
| Ils aiment le Coran à la première seconde | La récitation arrive tôt (vers 5 s), traduction anglaise en grand |
| La rémunération exige une minute | 61 à 75 s, jamais moins de 61 |
| Ils ne comprennent pas l'égyptien | Narration en anglais (voix de synthèse déclarée, comme ailleurs) |
| Pas de commentaire | Une vraie question ouverte à la fin, jamais « commentez » (règle du quiz, skill `write-hook`) |

Le reste ne change pas : les règles obligatoires (`CLAUDE.md` : citations par id, vrai récitateur, politique des hadiths et
des tafsirs, aucun prophète ni personne connue dessinés, l'invisible jamais figuré), la validation du propriétaire avant
toute voix, les chiffres en 123.

## Le pilote (son choix, 2026-11-29)

Quatre vidéos, mesurées deux semaines :

| Vidéo | D'où | L'idée |
| --- | --- | --- |
| Abou Lahab | `lahab` (« سنريهم آياتنا » 1), refait | « One sentence could have disproved the Quran » : sa meilleure vidéo thématique sur YouTube (918 vues à 48 h, 62 % regardé) |
| Younous | `written` (le du'a 2), refait | « Inside the whale: who heard him? » : le du'a de la détresse |
| Le mot « كنود » | `kanud` (« كلمة من القرآن » 1), refait | « A word for people who count their losses and forget their blessings » |
| Maryam sous le palmier | neuf | 19:23-26 : « j'aurais voulu mourir avant cela », puis le ruisseau, les dattes, « mange, bois et que ton œil se réjouisse » ; Maryam n'est jamais dessinée (le palmier, le ruisseau, la nuit) |

Refaire une vidéo validée : ses sources, son clip et ses dessins restent ; le script est réécrit en anglais pour TikTok
selon les leçons, et redevient à valider (une réplique changée redevient à valider).

**Les étapes**, chacune avec le mot du propriétaire :

1. La traduction française des versets (ci-dessus) et la voix anglaise : quelques voix Gemini sur une même phrase de la
   narration, écoutées par lui (une requête par voix, workflow `voice-test`).
2. Les quatre scripts en anglais, avec leurs sous-titres français, et les sources de Maryam (19:23-26, son tafsir) : **à
   valider avant toute voix**.
3. La voix (une requête par vidéo), le rendu en 9:16 signé `@quran.words.daily` (la langue de la narration et des
   sous-titres devient un réglage du fichier : à faire dans `prepare.py` et `Trial.tsx`), le contrôle sur planches.
4. Les vidéos validées par lui, publiées par lui sur TikTok (rien d'automatique pour l'instant).
5. La mesure : ses captures TikTok à 48 h et à 7 jours (skill `record-stats`), contre 1,9 à 3,8 s regardées et 0 à 2,7 %
   vues en entier. **Réussite : le temps regardé au moins doublé.** Sinon, la langue n'était pas le problème.

**La limite** : la voix gratuite (10 requêtes par jour, partagées avec book-vs-science qui en prend 3) permet 3 à 5 vidéos
TikTok par semaine au plus.
