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

**La traduction française des versets : Muhammad Hamidullah** (son choix, 2026-11-29, entre les trois de l'API de quran.com :
Hamidullah id 31, Rachid Maach id 779, Montada Islamic Foundation id 136). Aucune traduction n'est écrite par l'IA : elle
entre au registre par id, téléchargée depuis l'API, créditée et jamais retouchée, comme Sahih International. **Licence** :
aucune n'est écrite, ni par le Complexe du Roi Fahd (qui en a publié la révision) ni par quran.com ; QuranEnc, qui l'héberge,
demande seulement qu'aucune publicité déplacée ne l'accompagne. Même statut que Sahih International : à revoir avant toute
monétisation (la question juridique se traite plus tard, son choix pour ses projets). Les sous-titres français de **la
narration** sont à nous : écrits avec le script, validés par le propriétaire.

**La voix anglaise : Algieba** (étiquette `D`, notre narrateur ; son choix à l'écoute, 2026-11-29, entre Algieba, Charon et
Sulafat : `content/voice-test/110-tiktok-voice-casting.txt`, run 46269125664 de `voice-test`, 3 requêtes). Le même narrateur
sur toutes les chaînes.

## Le format (les leçons)

| Leçon | Règle de la chaîne |
| --- | --- |
| Tout se joue dans les 3 premières secondes | Première image : une question en anglais sur ce qui touche ce public, lisible d'un coup, son sous-titre français dessous |
| Ils aiment le Coran à la première seconde | La récitation arrive tôt (vers 5 s), traduction anglaise en grand |
| La rémunération exige une minute | 61 à 75 s, jamais moins de 61 |
| Ils ne comprennent pas l'égyptien | Narration en anglais (voix de synthèse déclarée, comme ailleurs) |
| Pas de commentaire | Une vraie question ouverte à la fin, jamais « commentez » (règle du quiz, skill `write-hook`) |

**Une exception aux règles obligatoires, pour TikTok et toute version en anglais** (son choix, 2026-11-29 : « exception
pour tiktok et la version anglophone, seul le verset du quran reste récité en arabe ») : **le sens d'un hadith est dit par
le narrateur**, au lieu de sa lecture en arabe par une vraie voix, que ce public ne comprend pas. Toujours au discours
indirect (« The Prophet ﷺ told us that… », jamais les paroles du Prophète ﷺ dites comme les siennes), le sens exact et rien
de plus, collé à la traduction anglaise publiée du registre, la référence et ce texte anglais à l'écran (et le jugement
d'al-Albani pour Tirmidhi). Les versets du Coran restent récités en arabe par un vrai récitateur.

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
| Maryam sous le palmier | neuf | 19:23 (« j'aurais voulu mourir avant cela ») puis 19:26 (« mange, bois et que ton œil se réjouisse », le jeûne de la parole) ; Maryam n'est jamais dessinée (le palmier, le ruisseau, la nuit) |

Refaire une vidéo validée : ses sources, son clip et ses dessins restent ; le script est réécrit en anglais pour TikTok
selon les leçons, et redevient à valider (une réplique changée redevient à valider).

**Les étapes**, chacune avec le mot du propriétaire :

1. ~~La traduction française des versets et la voix anglaise~~ : Hamidullah et Algieba (2026-11-29, ci-dessus).
2. ~~Les quatre scripts en anglais, avec leurs sous-titres français~~ : `docs/scripts/tiktok-pilot.md`, validés par lui
   le 2026-11-29 (à reconfirmer avant la voix) ; les sources de Maryam (19:23-26, son tafsir) restent à mettre au registre.
3. La voix (une requête par vidéo), le rendu en 9:16 signé `@quran.words.daily` (la langue de la narration et des
   sous-titres, un réglage du fichier : `docs/model.md`), le contrôle sur planches. **Fait pour Abou Lahab, Younous et
   « كنود » le 2026-11-29** : voix Algieba (run 46282894885 de `voice-test`, 3 requêtes, répliques reconfirmées par lui),
   chaque phrase retrouvée dans sa prise ; 75,0 s, 61,2 s et 61,4 s (`kanud-en` tient son dernier écran 3 s). **Peu de
   texte à l'écran** (son choix du même jour, « une phrase à la fois ») : une phrase de la voix à la fois en grand, son
   sous-titre français sur une ligne ; pendant un verset, l'arabe et l'anglais seuls ; les crédits sur le dernier écran
   et dans la légende. **Puis, sur les premiers rendus (run 46284130559), sa demande** : « add the translation of the verse
   in French also » : pendant un verset, l'arabe, l'anglais en grand et le français (Hamidullah) dessous ; Hamidullah dans
   les crédits. Les légendes TikTok des quatre vidéos **validées par lui le 2026-11-29**. Maryam : 19:23 puis 19:26 (son
   choix, même jour : les réponses reposent sur as-Sa'di à propos de 19:26), **environ 80 s gardés** et **son dessin
   validé** (le palmier à contre-jour sous la lune, le ruisseau et les dattes, l'aube), sa voix un autre jour.
4. Les vidéos validées par lui (Abou Lahab, Younous, « كنود » et leurs couvertures, le 2026-11-29 ; fichiers publics :
   `page-tiktok`). **Envoyées en brouillon TikTok chaque jour à 11 h, heure de France, tant qu'il y a du stock** (sa
   demande et ses choix du 2026-11-29) : quran-reels (`themes` avec `page: tiktok`, `config/themes-tiktok.yaml`) lit
   `docs/retention/calendar-tiktok.md` et l'envoie dans la boîte TikTok, **directement, sans la vérification de Meta**
   (sa décision du même jour : « remove the check in meta, publish directly to draft TikTok ») ; **il le publie depuis
   l'application**, avec la légende de la page « À publier ». À partir du lundi 30 novembre ; un jour sans ligne n'envoie
   rien.
   **Le même compte reçoit aussi, à partir du lundi 7 décembre, le reel du du'a de 18 h en brouillon** (choix du
   propriétaire, 2026-12-06 : « Avec TikTok aussi », contre l'avis de la session : des récitations en arabe, que TikTok
   montrait à l'Europe 2 à 4 s ; quran-reels, `also: [tiktok]` du créneau du soir). Le pilote se juge sur les vidéos en
   anglais seules.
5. La mesure : ses captures TikTok à 48 h et à 7 jours (skill `record-stats`), contre 1,9 à 3,8 s regardées et 0 à 2,7 %
   vues en entier. **Réussite : le temps regardé au moins doublé.** Sinon, la langue n'était pas le problème.
   **Jugé à la revue du 2026-12-06** (relevé du dimanche du dépôt stats, à âge égal) : +37 % de temps regardé, pas le
   double du critère. Son choix (question à choix, « Rien de neuf, juger le 20 ») : rien de nouveau en anglais après le
   stock (la dernière vidéo le 14 décembre) ; les accroches anglaises (« Short 10 » à « 15 », du 9 au 14) se jugent à la
   revue du 20 décembre, qui décide la suite de la chaîne (`docs/insights.md` de quran-reels, « À la revue du dimanche
   20 décembre »).
   **À la revue du 2026-12-20** : les accroches anglaises font 604 vues et 3,4 s regardées (n = 4), contre 636 vues et
   3,8 s pour les sept premières : rien n'en sort. Ses choix (questions à choix) : TikTok ne reçoit plus que les brouillons
   du du'a (19 h depuis le 21 décembre), et, sur la recommandation de la session (« Tester 3 sketches validés »), **un
   essai sans production : les trois shorts de « تخيّل لو… » tels quels, en égyptien sous-titré en anglais**, signés
   `@quran.words.daily`, en brouillon à 11 h les 23, 24 et 25 décembre (`calendar-tiktok.md`) ; vidéos et légendes TikTok
   validées par lui le 2026-12-21. TikTok donne ≈ 600 vues à chaque vidéo quelle qu'en soit la forme ; les sketches, en
   tête partout ailleurs (1 218 vues en médiane sur YouTube), n'y avaient jamais été essayés. Jugé à la revue du 3 janvier
   (`trials` de quran-reels) : nettement au-dessus des ≈ 600 vues (le double), des versions anglaises des sketches en
   valent la peine ; sinon, la forme n'y change rien non plus.

**La limite** : la voix gratuite (10 requêtes par jour, partagées avec book-vs-science qui en prend 3) permet 3 à 5 vidéos
TikTok par semaine au plus.
