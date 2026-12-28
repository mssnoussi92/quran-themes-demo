# Historique du projet

Ce que les sessions ont fait et ce que le propriétaire a décidé, dans l'ordre, tel que `CLAUDE.md` le portait
jusqu'au 2026-11-11. Sorti de `CLAUDE.md` ce jour-là avec son accord : ce fichier pesait 94 000 caractères, dont les
deux tiers étaient cet historique, relu par chaque session et par chaque sous-agent. Rien n'a été réécrit : les
sections ci-dessous sont recopiées mot pour mot.

**Comment s'en servir.** `CLAUDE.md` dit ce qu'une session doit savoir avant d'agir (le modèle, les règles, les
commandes, où on en est). Ici : pourquoi une chose est comme elle est, ce qui a été essayé, les chiffres. Une tâche
finie s'ajoute à la fin de « Tâches, dans l'ordre » (une entrée : ce qui était demandé, décidé, validé), jamais
dans `CLAUDE.md`. L'ancien circuit (épisodes en reels, VoiceTut, personnages, styles, workflow `render`) n'est décrit
qu'ici, dans `docs/design.md` et dans `docs/legacy/` : il sert à corriger une vidéo publiée avant le modèle.

## Objectif de la démo (ancien circuit, définition de « fini »)

Un reel `dua-01` en 9:16, rendu par GitHub Actions, qui contient :

1. une scène d'accroche avec un personnage du kit (assis, inquiet) et la narration en voix de synthèse ;
2. la carte du verset Ghafir 40:60, avec la **vraie récitation** d'Alafasy et les mots surlignés en rythme ;
3. des sous-titres anglais sur toute la durée ;
4. une carte de fin.

Pas de publication automatique depuis ce dépôt : le propriétaire publie à la main (voir « Publication et licence »).

**Objectif depuis le 2026-11-10** (propriétaire, après le premier essai sur Instagram) : **un film long, de moins de 10 min environ, et 4 à 6 shorts tirés de lui** ; le critère est **la rétention** et attirer des spectateurs. Les règles de production et les personnages des vidéos déjà faites ne sont pas des acquis : les remettre en cause et proposer mieux, chiffres à l'appui (`docs/retention.md` : ce qui est mesuré, ce qui est proposé, ce que le propriétaire doit trancher). Il a tranché le 2026-11-11 : le modèle ci-dessus ; ce qui suit vaut pour ce qui est déjà publié.

## Choix de l'ancien circuit, et ceux qui valent toujours

**Valent aussi dans le modèle** : la validation sur la seule parole du propriétaire, les exemples honnêtes, la voix déclarée, gratuit d'abord. **Propres à l'ancien circuit** : le rendu candidat et `promote`, les prises VoiceTut figées, le catalogue fermé de personnages, de fonds et de styles.

Le propriétaire (2026-11-11) : il a validé ce qui existe **par rapport aux options que les sessions lui ont montrées**, sans être convaincu à 100 % par les personnages ni par les styles ; ce dépôt a commencé comme une démo et continuer sur cette base est peut-être l'erreur ; tout outil se discute et se remplace s'il existe mieux (y compris payant). Pas de voix humaine, mais d'autres voix IA à essayer. Le style est à proposer, même s'il demande un grand chantier. **On continue le brainstorming avant de tout recréer** (`docs/retention.md`). Ce qui suit décrit donc ce qui est fait et vaut pour ce qui est déjà publié, pas ce qui doit rester.

- **Une seule validation, à la fin, sur les vidéos** (décision du propriétaire, 2026-11-08). Il décide au début le sujet et son format (skill `choose-format`) ; il reçoit le script avant la voix, pour information ; puis il regarde une seule fois le **rendu candidat** (workflow `render`, mode `candidate` : une release brouillon que lui seul voit, avec la liste « à vérifier » de `video/scripts/review.ts`) et répond « je valide » ou donne ses corrections. Ce « je valide » couvre tout : sources et lectures, script et traduction de chaque reel (`validated_by`), textes de publication (`publish.validated_by`), miniature, ordre de l'épisode entier, fonds nouveaux, prononciations nouvelles, prises. Il est inscrit par `scripts/finalize.py validate`, **seulement sur sa parole, jamais par l'IA** ; puis le workflow `promote` fait de ces mêmes vidéos la version finale `<épisode>-latest` (aucun nouveau rendu : il publie ce qu'il a vu ; `finalize.py check` refuse si autre chose qu'une validation a changé depuis le candidat). Toute modification d'une ligne retire le `validated_by` de son reel, même faite à sa demande.
- **Voix vérifiée, puis figée sur la parole du propriétaire.** VoiceTut ne dit jamais deux fois une phrase de la même façon : chaque prise est vérifiée par Claude (`listen.py --episode --save` : les mots, un son ajouté en fin de prise ; débuts de morceaux ; reprises), rangée comme **candidate** (`tools/audio/build.py --candidate`, FLAC + `takes.json`, `status: candidate`) et entendue par le propriétaire dans le rendu candidat (`--require-committed`) ; son « je valide » la fige telle quelle (`--lock`, même audio) ; une prise figée est toujours réutilisée. Le rendu final d'un épisode déjà validé exige des prises figées (`--require-locked`).
- **Exemples honnêtes.** Une scène inventée est présentée comme une scène type (« imagine… »), jamais comme une histoire vraie. Aucun chiffre sans source.
- **Voix déclarée.** La voix de synthèse est signalée comme générée par IA dans la description des vidéos (ligne fixe de `content/publish.yaml`, ajoutée à chaque description par `video/scripts/publish.ts`).
- **Open source et gratuit d'abord.** Remotion est gratuit pour un particulier (licence propre à Remotion, pas OSI). Le reste doit être libre (MIT, Apache 2.0, CC0, OFL). **Décision du propriétaire, 2026-11-11 : on commence gratuit** (rien de payé) ; des outils payants viendront améliorer quand une limite sera atteinte et que les vidéos rapporteront. Gratuit veut dire zéro dépense : un palier gratuit d'un service fermé compte, si ses conditions permettent de publier (confirmé par lui le même jour).
- **Catalogue fermé.** Modèles visuels, personnages, poses, expressions et fonds viennent de catalogues (`content/characters.yaml`, `content/backgrounds.yaml`, enums du schéma). Un épisode ne décrit jamais un dessin libre ; un nouveau personnage, une nouvelle pose ou un nouveau fond s'ajoute au catalogue et le propriétaire le valide sur la planche (`docs/characters.png`, `docs/backgrounds.png`) ou dans le rendu candidat, avec le reste (`validated_by` dans le catalogue).

## Tâches, dans l'ordre

1. **Test de voix.** ✅ **VoiceTut (égyptien), voix `Mohammed`**, choisie par le propriétaire le 2026-11-06 à l'écoute du brouillon de dua-01 (`content/policy.yaml`, `narration`) : `narration_language: ar-egy`, narration écrite en égyptien parlé. Le premier test de voix n'avait produit que SILMA (nom de voix inexistant, `Mohamed`), corrigé ; `voice-test` lit plusieurs voix VoiceTut par run.
2. **Récupération des sources.** ✅ `tools/sources/fetch.py` remplit `text_ar` / `text_en` depuis quran.com v4 (uthmani, Sahih International) et hadith-api, avec `origin` (URL exactes, jugements de hadith-api) et `url` (page de lecture). Il ne valide jamais : le propriétaire passe chaque source en `validated` lui-même ; une source validée dont le texte ou le jugement change redevient `proposed`. Numérotation des hadiths = `arabicnumber` de hadith-api ; un numéro à plusieurs narrations (Muslim) prend `ref.narration` et une lettre (`hadith.muslim.2679a`). `validate.py` refuse un texte sans `origin`, la CI lance `fetch.py --check`.
3. **Projet Remotion** ✅ `video/` (Remotion 4, React 19, TypeScript) : `Reel916` (un reel, props `reel`) et `Episode169` (toutes les scènes) lisent `public/data/<épisode>.json`, produit par `scripts/prepare.ts` depuis `content/` (textes pris du registre, source exclue ou inconnue = erreur). Polices Amiri Quran (versets), Amiri (arabe), Lora (anglais). Cartes **provisoires** et durées **estimées** d'après le texte (`duration.provisional`, mention « DRAFT » à l'écran) jusqu'à l'audio réel. MP4 H.264 yuv420p BT.709. Guillemets intérieurs d'un hadith à plusieurs paroles (Muslim 2735c) : corrigé en tâche 4.
4. **Modèles visuels** ✅ : ✅ audio (`tools/audio/build.py` : récitation d'Alafasy et temps des mots via `recitations/7/by_ayah?fields=segments`, narration VoiceTut ; `prepare.ts` prend les vraies durées et copie l'audio dans `public/audio/`), ✅ `ayah-card` (mot récité surligné, crédit du récitateur), ✅ `source-card` (paroles entre « », question intermédiaire en retrait, référence + jugement « Al-Albani: Sahih » ; sous-titre anglais = `excerpt_en` du registre, passage vérifié de `text_en`), ✅ `title-card` (entrée animée) ; ✅ `scene` (fonds et kit, tâche 5), ✅ **réponse écrite au rythme de la voix** (plan 0:21 de la vidéo de référence) : `title-card` à une phrase par ligne, coupée après « ، … . ؟ : » ; la première est là dès le début, chaque suivante apparaît 0,1 s avant que la voix la dise. Instants calculés par `tools/audio/build.py` dans la prise resserrée (`phrases` du manifeste) : les pauses de 0,1 s ou plus sont associées dans l'ordre aux coupures, la plus proche de la position attendue au prorata des lettres, la plus longue préférée ; recoupé avec Whisper sur dua-01. Une carte dont le texte ne correspond pas aux phrases de la prise s'affiche d'un bloc.
   - `ayah-card` : texte uthmani **exactement tel que publié**, ۞ compris (comme quran-reels). Référence par le **nom de la sourate**, pas son numéro (« سورة غافر · الآية ٦٠ », demande du propriétaire) : nom pris de quran.com par `fetch.py` (`origin.surah_ar`, `surah_en`), donnée de présentation qui ne retire pas la validation d'une source.
   - `source-card` (hadith) : **seulement les paroles du Prophète ﷺ**, extraites par une règle fixe : du premier au dernier guillemet `"` du `text_ar` (sans la chaîne de transmission ni le commentaire de Tirmidhi ; une question posée entre deux réponses reste, ex. Muslim 2735c). Rapporteur et référence en légende. Le registre garde le texte complet.
5. **Kit de personnages** ✅ (apparences validées par le propriétaire le 2026-11-06 sur `docs/characters.png`, `validated_by` dans le catalogue) : Open Peeps (Pablo Stanley, CC0) par `react-peeps` (MIT). `content/characters.yaml` donne l'apparence et le corps de chaque pose ; `video/src/characters/peeps.ts` les visages par humeur (bouche fermée / ouverte) et l'emprise mesurée de chaque corps (un corps non mesuré est refusé par `prepare.ts`, comme tout nom de pièce inconnu). Assis : un banc sous les hanches ; buste : grand, coupé par le bas de l'image. `talking: true` : bouche ouverte quand le volume (RMS sur 0,1 s) dépasse 0,08. Fonds dessinés en aplats (`video/src/backgrounds/`), catalogue `content/backgrounds.yaml` vérifié par `validate.py`.
- **Transitions** (demande du propriétaire, 2026-11-06) : **0,6 s** sans voix entre deux scènes (`TRANSITION_SECONDS`, `video/src/formats.ts`) : glissement depuis la gauche entre deux scènes `scene`, fondu enchaîné autour des cartes (la scène qui entre apparaît par-dessus), courbe ease in-out, pas de sous-titre pendant le mouvement ; la réplique précédente finit par ce silence, la voix suivante démarre à la fin du mouvement (surlignage du verset et bouche décalés d'autant, `AudioStart`). Chaque scène a son propre fond (opaque) : celle qui entre recouvre celle qui sort. Choisies par le propriétaire parmi quatre variantes de dua-01 (les nôtres à 0,3 s et 0,6 s, `@remotion/transitions` glissement/fondu et volet/iris à 0,6 s) ; écrites dans le projet, sans `@remotion/transitions`.
- **Rythme de la voix** (le propriétaire trouvait des blancs entre les phrases, 2026-11-06) : `tools/audio/build.py` garde la prise brute de VoiceTut (`<scène>.raw.wav`) et en dérive une version resserrée : 0,08 s avant, 0,06 s après, pauses internes ramenées à 0,18 s au plus (0,06 s après le son + 0,12 s avant le suivant, pour ne pas rogner l'attaque d'un « ق ») ; `prepare.ts` n'ajoute rien après une réplique (le blanc est la transition), 0,1 s après un verset, scène de 0,5 s au moins (une question d'un mot reste aussi visible pendant ses deux transitions) ; coupes franches (fondu d'entrée de 4 images). dua-01 : 53,4 s -> 43,8 s, plus long blanc 0,52 s.
- **Volume** (décision du propriétaire, 2026-11-09, idée reprise de skills de réalisation : lemo-opuscar, hyperframes, animate) : chaque morceau joué par la vidéo est mis au même niveau, **−16 LUFS** (`LEVEL`, `tools/audio/build.py` : gain d'après le volume mesuré EBU R128, puis limiteur à anticipation, plafond −1,9 dBFS, délai compensé : les temps des mots ne bougent pas ; une lecture d'archive.org est d'abord compressée), dans `<scène>.level.wav`, joué par `prepare.ts` ; un hadith lu par une vraie voix : introduction et lecteur réglés chacun de son côté. Mesuré avant sur la caverne : récitation de Tawfiq à −10/−11 LUFS (crêtes au-dessus de 0 dB), VoiceTut à −19, lectures à −24 et −27, soit des sauts de 13 à 17 dB dans un reel ; après : chaque morceau à −16 ± 0,6, kahf-01 à −16,3 LUFS, écart de 4,5 LU. −16 et pas −14 : à −14 le limiteur écraserait les crêtes de la voix d'environ 5 dB. Ce qu'écoutent les vérifications (`<scène>.wav`, prises brutes, FLAC) ne change pas ; `render.yml` imprime le volume de chaque vidéo. **Les 8 épisodes rendus avant le nivelage refaits en `final` le 2026-11-10** (accord du propriétaire ; runs 34 à 41, mêmes prises figées, mêmes durées à la seconde) : un reel mesuré par épisode avant et après, de −21,0 à −11,7 LUFS avant, de −16,2 à −16,5 après ; tawakkul-03 : écart entre passages doux et forts de 18,3 à 2,9 LU.
6. **Workflow `render.yml`** (écrit) : à la main (épisode, reel ou `all`, voix, `draft`) ; `all` rend l'épisode entier en 16:9 (`<épisode>-16x9.mp4`, YouTube) et en 9:16 (`<épisode>-9x16.mp4`, demande du propriétaire, 2026-11-07), et chaque reel en 9:16 (Facebook, Instagram, TikTok), dans la pré-release `<épisode>-latest` ; vérifie les sources (`validate.py --release`, sauf brouillon), produit l'audio (`tools/audio/build.py`, VoiceTut en CPU, lignes déjà synthétisées reprises du cache), rend `Reel916` et publie le MP4 dans la pré-release `<reel>-latest`, avec en notes les textes de publication de chaque vidéo (voir « Publication et licence »). VoiceTut : ≈ 5 min pour la 1re phrase, ≈ 1,5 min ensuite (4 vCPU). **Trois étapes depuis le 2026-11-09** (le rendu faisait 93 % du temps d'un run, et le 16:9, le 9:16 et les reels pèsent à peu près autant : kahf en papier, 2 h dans un seul job) : `audio` (les vérifications, l'audio produit une seule fois, les données de l'épisode avec les vraies durées, passées en artefact), `render` (un job par rendu : `16x9`, `9x16`, `reels` avec la miniature ; un seul pour un reel), `release` (les vidéos de tous les rendus et les notes). tawakkul entier : 6 min 56 au lieu de 11 min 26 (runs 31 et 26) ; un reel seul : ≈ 4 min au lieu de 2 à 3 min 30 (deux jobs de plus à démarrer). Un rendu qui échoue se relance seul (« Re-run failed jobs »), les vidéos restent 7 jours en artefact, et seul `release` peut écrire dans le dépôt. Un brouillon (`draft`) va dans sa propre pré-release `<épisode|reel>-draft` : il n'écrase plus les vidéos validées de `<…>-latest`. Un candidat ou un brouillon s'arrête sur une erreur de `validate.py` (avant, `tee` masquait son code de sortie et seuls les avertissements étaient montrés). `validate.yml` tourne sur les PR et sur `main` (plus à chaque push de branche : 43 runs sur 191 revérifiaient un commit déjà vérifié) et lance `tests/`. **Styles : les quatre sont dessinés depuis le 2026-11-10** (`flat`, `paper`, `chalk`, `illumination` ; tâche 17), chacun seulement dans les lieux que `content/backgrounds.yaml` lui donne (`styles`) : `validate.py` refuse une scène dans un lieu que son style ne dessine pas.
7. **Suite de l'épisode Du'a** (demande du propriétaire, 2026-11-06 : l'épisode complet pour YouTube, découpé en reels pour Facebook et TikTok) : reels **dua-02 à dua-05** écrits d'après le plan de `docs/design.md` (une idée reçue par reel, puis la conclusion), **à valider** ; nouvelle source `hadith.tirmidhi.3573` (proposée, à la place d'Ahmad) ; `excerpt_en` ajoutés aux hadiths cités. Narrateur récurrent (`narrator`, buste, fond uni) qui annonce chaque idée reçue ; carte de nom pour Ayyub. Une réplique identique à une prise figée (même texte, même voix) reprend cette prise (`take_from` dans le manifeste) : « قال ربنا سبحانه وتعالى: » garde la prise validée. Sous-titres anglais longs découpés en morceaux de 14 mots au plus (phrases, puis virgules, avant une citation ou « and / or / but »), calés sur l'audio : narration sur ses propres phrases, hadith à partir de son début dans la prise, verset au prorata des mots récités. Sous un hadith de Tirmidhi, le jugement exact d'al-Albani (« Hasan Sahih »). **Validés par le propriétaire le 2026-11-07** (scripts, traduction, voix, Tirmidhi 3573) ; prises figées.
   - **Versions complètes sans « اللي جاي »** (demande du propriétaire, 2026-11-07) : `reel_only_end` (`{ar, en}`, phrases entières à la fin de la réplique) est dit seulement dans le reel ; les versions complètes (`reel: null`, `selectScenes`) coupent la prise 0,12 s avant cette phrase (instants `phrases` du manifeste), et retirent le texte de la carte et le sous-titre. Même prise, aucune nouvelle synthèse. Utilisé d'abord pour « أولها في الجاي » (dua-01) et « ده اللي جاي » (dua-02, dua-03), remplacés ensuite par l'appel à suivre « تابعنا عشان تعرف (أولها) » dans les trois épisodes (demande du propriétaire, 2026-11-07) ; « دي الأخيرة » (dua-04) reste.
   - **Prononciation** : `say_ar` = ce que lit la voix quand il faut l'écrire autrement que l'écran, mêmes mots (`validate.py` : mot pour mot ; diacritiques, ponctuation et jusqu'à deux lettres par mot peuvent différer, décision du propriétaire le 2026-11-07 : « تبت » lu « توبت » ; méthode et écritures connues : skill `voice-spelling`, `content/pronunciation.yaml`). « عادة » (hook-4) : le ت ne se prononce pas (demande du propriétaire, 2026-11-07), lu « عاده ». « قريب » (near-near) : un vrai ق, pas « أريب » à l'égyptienne (même jour) : vocalisé « قَرِيب », VoiceTut le lit comme en arabe classique (Whisper : « قريب » sur 2 prises sur 2, contre « أريب » sans voyelles ou avec « قَرِيبٌ »). Ces deux nouvelles prises, approuvées par le propriétaire, sont figées (2026-11-07).
   - **Hadiths lus par une vraie voix** (demande du propriétaire, 2026-11-07 : enregistrements d'archive.org acceptés, Bukhari, Muslim ou Tirmidhi) : champ `recording` d'une source du registre (lecteur, page et fichier archive.org, `start`/`end` des paroles affichées, `heard` = ce qu'entend Whisper, licence, statut `proposed` puis `validated` + `validated_by` après écoute du propriétaire ; `validate.py` compare `heard` aux mots de la carte et exige un enregistrement validé pour un rendu final). `tools/audio/build.py` télécharge le fichier, coupe l'extrait une fois (`build/audio/<épisode>/readings/`, jamais commité ; `atrim` + `asetpts`, fondus de 20/40 ms) et assemble la scène (`mix`) : l'introduction coupée dans la prise figée (« النبي صلى الله عليه وسلم قال: »), 0,25 s de pause, le lecteur ; la carte affiche « Reading: <lecteur> ». Trouvés (2026-11-07) : Bukhari 6340, un fichier par hadith (`bukhari_audiobook`, Abu Malik Ibn Abd'Azeez as-Salafi al-Asqalane) ; Muslim 2679a dans la lecture complète de Ryadussalihin.org (`ar_Moslem_Reading_16`, fichier 49 = livre du dhikr et du du'a) ; Tirmidhi 2139, 3247 et 3573 lus par Yusuf ibn Nuh Ahmad (`yna-audiobook-arabic-sunan-altirmidhi`, fichiers par numéros). Aucune licence indiquée sur ces éléments. **Les cinq enregistrements validés par le propriétaire à l'écoute (2026-11-07)**, écarts de 3573 et fin de 2139 compris. 3573 : Whisper entend « بإثم », « مسلمون », « يدعو » là où le registre a « بمأثم », « مسلم », « يدع » (à l'écoute). Recherche : sondes de 40 s aux positions estimées, puis fenêtres serrées transcrites par Whisper (`large-v3-turbo`), frontières au creux de l'enveloppe sonore.
   - **Minutage des morceaux, version 2** : poids de la durée des pauses divisé par deux (0,5) : dans la prise de Muslim 2679a, la pause après « قال: » paraissait coupée en deux par le bruit de fond et la version 1 coupait 4 s trop tard (sous-titre de l'introduction affiché trop longtemps dans dua-02). Vérifié avec Whisper sur 13 répliques : aucune autre carte ne change.
   - **Débuts de morceaux vérifiés** (2026-11-07) : `tools/audio/listen.py --phrases <épisode>` compare l'estimation de `build.py` aux mots de Whisper (« !! » = écart ; aucune des deux n'a toujours raison : Whisper dérive dans les pauses bruitées, l'estimation sur les lignes dites à un rythme inégal) ; chaque écart qui compte se tranche à l'enveloppe (`--envelope`), puis `build.py --set-phrases <scène>=<début>,…` range les débuts vérifiés avec la prise figée (`takes.json`, `phrases`) et ils remplacent l'estimation ; sur une prise pas encore figée, ils restent dans le manifeste, liés à son fichier brut (une reprise les efface), et passent dans `takes.json` quand la prise est figée (2026-11-07). Corrigés ainsi : Tirmidhi 3573 (answer-hadith-2 : la coupe avant le lecteur tombait 1 s trop tard, la voix de synthèse disait « ما على الأرض مسلم » avant lui) et near-recap (« مش » à 1,20 s, « وعمره » à 3,88 s). `listen.py --episode <épisode>` réécoute chaque prise (et chaque mix, introduction et lecteur à part) et liste ce que Whisper entend autrement.
8. **Épisode Patience** (demande du propriétaire, 2026-11-07) : `content/episodes/sabr.yaml`, reels **sabr-01 à sabr-05** (la promesse, trois idées reçues : « le patient ne pleure pas », « la patience, c'est attendre sans rien faire », « je ne suis pas patient de nature », la conclusion), plan dans `docs/design.md` ; 9 sources (2:155, 12:86, 2:153, 2:250, 39:10 ; Muslim 2999 et 2664, Bukhari 1303 et 1469), les 4 hadiths lus par de vrais lecteurs d'archive.org (Muslim : Ryadussalihin.org, fichiers 54 et 47 ; Bukhari : Abu Malik, un fichier par hadith). **Tout validé par le propriétaire le 2026-11-07** : sources, lectures, script et traduction, prises (figées), textes de publication, miniature ; durée gardée (épisode 5:04, reels 0:41 à 1:09). Une réplique identique à une prise figée d'un **autre épisode** reprend cette prise (`take_from` « dua/<scène> ») : « قال ربنا سبحانه وتعالى: », « تاني فكرة غلط… », « تالت فكرة غلط… ». Prononciation corrigée à l'écoute du propriétaire (2026-11-07), en `say_ar` : « بِتُصْبُر » (btoṣbor), « اُصْبُر » (oṣbor), « البُشْرَى » (al-boshra), « مَبْيِعَيَّطْش » ; ces quatre prises, choisies par le propriétaire. Débuts vérifiés : hook-3 (« وصعبة » 1,44 s), why (« خير؟ » 1,40 s). Miniature : close-up, Salma, « ٣ أفكار غلط / عن الصبر ».
9. **Épisode Repentir** (demande du propriétaire, 2026-11-07, thème suivant la patience) : `content/episodes/tawba.yaml`, reels **tawba-01 à tawba-05** (la promesse, trois idées reçues : « mes péchés sont trop nombreux », « j'ai rechuté, c'est fini », « je me repentirai plus tard », la conclusion), plan dans `docs/design.md` ; 9 sources (42:25, 39:53, 4:110, 4:17, 25:70 gardé seul malgré le « إلا » initial, choix du propriétaire ; Bukhari 6309 et 6307, Tirmidhi 3540 et 2499), les 4 hadiths lus par de vrais lecteurs (Bukhari : Abu Malik ; Tirmidhi : Yusuf ibn Nuh Ahmad). **Tout validé par le propriétaire le 2026-11-07** : sources, lectures, script et traduction, prises (figées), textes de publication, miniature (close-up, Amir, fond uni : la rue rendait le titre difficile à lire). « تبت » est lu « توبت » par la voix (« tobt » ; les voyelles seules restaient « tibt », mesuré au F2), l'écran garde « تبت » ; « ذنب » reste « zanb » (choix du propriétaire). **Appel à suivre** (demande du propriétaire) : les fins des reels 01 à 03 disent « تابعنا عشان تعرف (أولها) » au lieu de « اللي جاي » (`reel_only_end`, absent des versions complètes) ; même changement ensuite dans le du'a et la patience (dua-01 à 03, sabr-01 à 03 : nouvelles lignes et prises validées par le propriétaire, prises figées).

10. **Épisode Le piège des comparaisons** (choix du propriétaire, 2026-11-07) : `content/episodes/muqarana.yaml`, reels **muqarana-01 à muqarana-05** (l'accroche et Bukhari 6446, trois idées reçues : « qui a plus est plus aimé de Dieu » 89:15-17 et Muslim 2564c, « ce qu'ils ont est mieux » 20:131 et Tirmidhi 2513, « toute comparaison est mauvaise » Bukhari 73 et 83:26, la conclusion sur la gratitude 14:7), plan dans `docs/design.md`. Tirmidhi 2513 à la place de Muslim 2963c (la carte aurait montré une remarque d'Abu Mu'awiya). Les 4 hadiths lus par de vrais lecteurs (Bukhari 73 : fichier `0074.mp3`, numérotation du lecteur décalée). Titre « فخ المقارنات » (demande du propriétaire). **Tout validé par le propriétaire le 2026-11-07** ; prises figées.
11. **Épisode La confiance en Dieu** (choix du propriétaire, 2026-11-07) : `content/episodes/tawakkul.yaml`, reels **tawakkul-01 à tawakkul-05** (l'accroche et Tirmidhi 2344, les oiseaux ; trois idées reçues : « le tawakkul, c'est ne rien faire » Tirmidhi 2517 et 67:15, « avoir peur, c'est avoir une foi faible » 20:67-68 avec Moussa sur une carte de nom et Bukhari 6369, « je dois tout porter seul » 33:3 et Tirmidhi 3426 ; la conclusion 25:58), plan dans `docs/design.md`. 33:3 et Tirmidhi 3426 à la place de 3:173 (début de phrase) et Bukhari 4563 (parole d'Ibn Abbas) ; 25:58 plutôt que 65:3 (début de phrase). Tirmidhi 2517 : la question de l'homme dite par la narration, la lecture commence par « قال ». Voix : « ولّا » (« ou ») dans la question. **Tout validé par le propriétaire** (2026-11-07 et 2026-11-08, lectures et prises à l'écoute) ; prises figées.
12. **Épisode Moussa et al-Khadir** (idée du propriétaire, 2026-11-08, d'après un cours en égyptien qu'il a partagé ; avant الخشوع) : `content/episodes/khidr.yaml`, l'histoire d'Al-Kahf 18:60-82 centrée sur la sagesse de l'épreuve et du décret, plan dans `docs/design.md`. Reels **khidr-01 à khidr-05** : le voyage et la condition (18:65-70), puis un événement et son explication par reel (le bateau, Bukhari 3401, 18:71-73 et 18:79 ; le garçon, 18:74-76 et 18:80-81 ; le mur, 18:77 et 18:82), la leçon (Bukhari 122, 64:11). **Après chaque événement raconté, son verset récité** (règle du propriétaire, 2026-11-08) : la narration le dit d'abord en égyptien, au plus près des mots du verset (« مش قلتلك إنك مش هتقدر تصبر معايا؟ », puis 18:72), sans jamais faire dire le texte coranique à la voix de synthèse ; après chacune des trois sagesses (vite, des années après, pas ici-bas), un exemple de vie en scène type (le train manqué, le travail refusé, l'être cher perdu) ; 2:216 dans la conclusion (demandes du propriétaire, 2026-11-08) ; reels d'environ 2 min. Les versets qui se suivent ne font qu'une ligne dans les textes de publication (« Surah Al-Kahf (18:71-82) », `publish.ts`). Trois nouveautés, choix du propriétaire :
   - **Ordre propre à l'épisode entier** (`whole` de l'épisode, `parts` : titre et scènes) : le voyage, les trois événements sans explication (et 18:78, seulement là), puis le secret de chacun, puis la leçon ; chaque partie est un chapitre YouTube (`wholeParts`, `video/src/scenes.ts`). Une scène sans `reel` n'est dite que dans l'épisode entier ; une scène d'un reel absente de `whole` n'est dite que dans son reel (les liaisons « السر؟ الخضر قاله بعدين: »). Validé à part : `whole.validated_by` ; `validate.py --release --whole <épisode>` (render.yml, `reel: all`).
   - **Extrait d'un hadith trop long** (`excerpt_ar` du registre, avec son `excerpt_en`) : la carte et le lecteur disent ce passage des paroles du Prophète ﷺ au lieu de tout ce qui est entre guillemets ; recopié de `text_ar` (script), `validate.py` vérifie qu'il en fait partie. Bukhari 3401 (le moineau) et 122 (« يرحم الله موسى… »), lus par Abu Malik (fichiers `3401.mp3` et `0123.mp3`).
   - **Fonds de l'histoire** (`confluence`, `sea-boat`, `sea-bird`, `road`, `village-wall`, `wall-treasure`, `video/src/backgrounds/Story.tsx`) : des lieux, jamais une personne ; Moussa et al-Khadir en cartes de nom, le garçon jamais montré.
   **Tout validé par le propriétaire le 2026-11-08** : 22 sources (18:65-82, 2:216, 64:11, Bukhari 3401 et 122) et les deux lectures d'Abu Malik, scripts et traduction, ordre de l'épisode entier (`whole.validated_by`), textes de publication, miniature, les six fonds de l'histoire ; prises figées (56). Voix : « قَتَلُه », « قَتَلْت » (`content/pronunciation.yaml`), « اتكشفت » à la place de « بانت », que VoiceTut ne dit pas. Reels de 1:25 à 2:00, épisode entier 9:04.
13. **Épisode Dhul-Qarnayn** (demande du propriétaire, 2026-11-08, aussitôt après khidr) : `content/episodes/qarnayn.yaml`, l'histoire d'Al-Kahf 18:83-98 centrée sur ce qu'on fait de la force et du succès que Dieu donne, plan dans `docs/design.md`. Reels **qarnayn-01 à qarnayn-05** : qui il est et la force donnée (18:83-85), le couchant et le levant (18:86-91, la justice, Dieu sait), le barrage demandé et l'argent refusé (18:92-95), le fer et le cuivre, « رحمة من ربي » (18:96-98), « إن شاء الله » (Tirmidhi 3153, extrait jusqu'à « إن شاء الله », lu par Yusuf ibn Nuh Ahmad, Whisper entend « كأشد » pour « كأمثل » ; 18:23-24). Mêmes règles que khidr (verset après chaque événement raconté, exemple de vie après chaque leçon, promesse dans l'accroche) ; l'épisode entier dit les reels dans l'ordre. Quatre fonds nouveaux (`sunset-spring`, `sunrise-plain`, `mountain-pass`, `iron-dam`, `Story.tsx`) : des lieux, Dhul-Qarnayn en carte de nom. Coupes de Tawfiq : il enchaîne « فأتبع سببا » et « حتى » (18:85-86, 89-90, 92-93), coupé au creux avant « حتى ». **Tout validé par le propriétaire le 2026-11-08** : 19 sources, scripts et traduction, textes de publication, miniature, les quatre fonds, puis à l'écoute des brouillons la lecture de Tirmidhi 3153 (« كأشد » compris) et les prises (43, figées). Reels de 1:14 à 2:12, épisode entier 7:38.
14. **Épisode الخشوع** (premier de l'ordre validé, 2026-11-09) : `content/episodes/khushu.yaml`, format `misconceptions` avec un exemple de vie après chaque phrase à retenir, plan dans `docs/design.md`. Reels **khushu-01 à khushu-05** : l'accroche (se souvenir en priant de ce qu'on avait oublié, Bukhari 608 en extrait), trois idées reçues (« je m'égare, ma prière ne sert à rien » Muslim 2203a ; « c'est pour les gens pieux » 2:45-46 et Muslim 228 ; « c'est pleurer » 23:1-2 et Bukhari 751), la conclusion (57:16). Les quatre hadiths lus par de vrais lecteurs (Bukhari : Abu Malik ; Muslim : Ryadussalihin.org, fichiers 03 et 40) ; coupes de Tawfiq réglées à la main sur 2:45/2:46 et 23:2. Nouveau fond `mosque`. Voix : « مبعيطش » sans voyelles (« مش بعيط » entendu « بعيد »), « مش ليا أنا » (un son ajouté après « زيي »), « عليا », et quatre écritures (`content/pronunciation.yaml`). Script envoyé au propriétaire pour information ; **tout validé par le propriétaire le 2026-11-09** sur le rendu candidat (run 29) : 9 sources et 4 lectures, scripts et traduction, textes de publication, miniature, fond, écritures ; prises figées (38). Reels de 0:38 à 1:29, épisode entier 4:30. **Histoires à traiter plus tard** (recherche du 2026-11-08, gardée à la demande du propriétaire, rien n'est commencé) : la liste, avec passages, durées de récitation, angles et sources, est dans `docs/themes.md` (les deux dernières histoires d'Al-Kahf d'abord, puis Younous, les propriétaires du jardin, Qaroun, Soulayman, Youssouf, les gens de la fosse, la vache, et trois histoires racontées par le Prophète ﷺ), avec une fiche de format chacune (tâche 15). **Ordre validé par le propriétaire (2026-11-08)** : الخشوع, les gens de la caverne, « دعوات في الشدة » (collection), الشكر (Bukhari 3464), l'homme aux deux jardins, الإخلاص (Bukhari 2272).
15. **Formats d'épisode** (proposés le 2026-11-08, **validés par le propriétaire le même jour**) : catalogue fermé `docs/formats.md`, choisi avant le script avec le skill `choose-format` et noté dans l'épisode (`format`, exigé par le schéma) : `misconceptions` (les cinq premiers épisodes ; désormais avec un exemple de vie après la phrase à retenir), `story-suspense` (khidr), `story-linear` (qarnayn), `collection`, `text-explained`, `two-paths`, `practical`. Jamais le même format trois épisodes de suite. Rôles de scène `event` (ce qui s'est passé, puis son verset ou son hadith), `lesson` (la leçon, notre ligne), `example` (scène type de vie) ; `validate.py` avertit, dans les reels pas encore validés, quand un événement n'a pas sa preuve avant la leçon, une leçon pas d'exemple, ou qu'il manque un temps du format (khidr et qarnayn rebalisés, aucune réplique changée ; la leçon du levant de qarnayn-02, sans exemple, validée telle quelle). **La qualité avant la durée** (décision du propriétaire) : aucune durée imposée à un reel, seule la limite d'Instagram (3 min) ; au-delà de 90 s, une relance au milieu (question d'un mot) peut être proposée, jamais une coupe pour la durée. Fiches de format des histoires gardées : `docs/themes.md`. La leçon du levant a reçu son exemple (east-life-1 et 2, demande du propriétaire) : qarnayn-02 revalidé par le propriétaire le 2026-11-08, sur le rendu candidat (premier essai du circuit de la tâche 16). **Narration égyptienne vérifiée sans le propriétaire** (sa demande, 2026-11-08) : `content/dialect.yaml` (mots d'arabe standard et leur équivalent égyptien, signalés par `validate.py` hors citations « »), le hook `scripts/episode-hook.sh` (après chaque modification d'un épisode), et `listen.py --episode`, qui repère aussi les sons ajoutés en fin de prise.

16. **Une seule validation, à la fin** (demande du propriétaire, 2026-11-08 : « enlever ma validation… je valide seulement à la fin après le release ») : voir « Choix actuels, tous à rediscuter ». Prises candidates (`build.py --candidate`, `--require-committed`), écoute enregistrée (`listen.py --save`, `checks.json`), rendu candidat en release brouillon avec la liste « à vérifier » (`render.yml` mode `candidate`, `review.ts`, notes finales `publish.ts --as-validated`), validation inscrite d'un coup (`scripts/finalize.py validate`, essayée sur une copie de khidr dévalidée : registre, prises et validations retrouvés à l'identique), puis `promote.yml` (depuis `main`) qui vérifie (`finalize.py check`) et publie les vidéos mêmes du candidat. Fonds : `validated_by` dans `content/backgrounds.yaml` (les dix fonds des histoires). Prononciations nouvelles : `decided: { by: proposed }` jusqu'au « je valide ». Le propriétaire reçoit le script avant la voix, pour information (son choix). Premier essai : qarnayn (l'exemple du levant, qarnayn-02) : rendu candidat (run 28), « je valide » du propriétaire le 2026-11-08, `finalize.py validate` (qarnayn-02 et deux prises figées), puis `promote`.
17. **Styles visuels** (le propriétaire trouvait le rendu limité et répété : mêmes trois personnages, salle d'attente et rue dans les neuf premiers épisodes, une carte de texte une scène sur deux ; idées reprises des skills lemo-opuscar et animate, sans leur code) : planche de quatre styles sur trois plans de la caverne (`StyleLab`, `video/src/styles/`), puis **décision du propriétaire du 2026-11-09** : le style suit le format (`docs/styles.md`, `style:` de l'épisode, vérifié par `validate.py`) : **papier découpé** pour les histoires, **craie** pour les idées reçues, **enluminure** pour les collections et les textes expliqués, le style des neuf premiers (`flat`) pour le pratique et les deux chemins, l'aquarelle en réserve ; la carte du verset garde sa mise en page partout. Le papier découpé (`video/src/styles/paper/` : lieux en couches de papier pour le 9:16 et le 16:9, silhouettes sans visage des personnages, `paper_poses` dans `content/characters.yaml`, cartes sur feuille de papier sombre devant un paysage de papier) commence avec la caverne, qui attend ce style pour son rendu candidat ; nouveaux lieux du quotidien (bureau, chambre à l'aube, rue égyptienne au crépuscule, café le soir) et nouveaux personnages (Youssef, Hoda, Karim), à valider avec le reste : la liste « à vérifier » (`review.ts`) les montre, `finalize.py validate` inscrit `paper_validated_by` sur les lieux et silhouettes en papier vus dans le rendu candidat. **Craie et enluminure construites le 2026-11-10** (accord du propriétaire : « les construire ») sans épisode, chacune un kit (`video/src/styles/kit.ts`, `kits.ts` ; `chalk/`, `illumination/`) : fond derrière les cartes, scène (les lieux en couches de `paper/places.ts`, dessinés à la craie ou peints dans un arc de manuscrit), cadre du verset et du hadith (le texte, dessiné par `cards.tsx`, n'est jamais filtré : mot récité en jaune à la craie, en vermillon dans le manuscrit), narration écrite à la main (ruqaa à la craie, phrase par phrase, l'idée fausse barrée puis effacée, la leçon soulignée ; cartouche doré dans le manuscrit), miniature avec le sujet en grand. Craie : les figures Open Peeps tracées à la craie, à l'échelle du lieu, caméra rapprochée ; enluminure : silhouettes sans visage. Nouveaux lieux en couches : `waiting-room`, `mosque` (`paper/places.ts`, pour les personnes Open Peeps : `Place.person`). Prop `style` des compositions : voir un reel dans un autre style que celui de son épisode, pour un aperçu seulement (skill `add-style`). **Rien n'est validé** : aucun épisode n'est encore écrit dans ces styles ; le propriétaire voit les lieux de chaque style dans le premier rendu candidat qui les emploie (`chalk_validated_by`, `illumination_validated_by`, écrits par `finalize.py validate`).
18. **Épisode Les gens de la caverne** (deuxième de l'ordre validé, 2026-11-09) : `content/episodes/kahf.yaml`, format `story-linear`, style `paper` (le premier), plan dans `docs/design.md`, fiche dans `docs/themes.md`. Reels **kahf-01 à kahf-05** : la fuite et leur du'a (Muslim 809a en ancre, 18:9-10), leur foi (18:13-14, 18:16), la caverne et le sommeil (18:17-18), le réveil, la pièce et la découverte (18:19-21, relance « وبعدين؟ », Bukhari 6324 au réveil), la conclusion (18:22, 18:25-26, 18:10 redit). Les jeunes ne sont jamais montrés : la caverne, la lumière, le chien. Voix : « آمَنُوا », « صحيو » (et « صِحْيُو »), « قَوْمُهُم » (entendu « أمهم »), « يِمِين ». **Tout validé par le propriétaire le 2026-11-09** sur le rendu candidat (run 30, 2 h de rendu en papier) ; prises figées (37). Reels de 1:03 à 2:32, épisode entier 8:48, −16,2 LUFS.
19. **Premier essai sur Instagram, et reel qui tient seul** (2026-11-10) : le propriétaire a publié khidr-01 en « essai reel » (montré aux non-abonnés) le 2026-11-09 : 118 vues (112 non-abonnés), **taux d'accroche 26,4 %** (part des vues qui passent les 3 premières secondes), **durée de vue moyenne 8 s sur 2:00**, 1 j'aime, 2 enregistrements, aucun partage, aucun abonné. Il n'est satisfait ni de l'accroche, ni du script, ni des styles de scène, ni du récit. Ce que montre la chronologie du reel (`video/scripts/frames.ts`) posée sur sa courbe de rétention : la première image est la salle d'attente, un personnage immobile, une question générale et aucun texte en grand ; 19 s d'accroche avant le premier fait de l'histoire, dont trois cartes de texte d'affilée de 0:06 à 0:18, là où la courbe tombe le plus vite ; la promesse de 0:09 (« trois choses… et le secret ») n'est pas tenue dans le reel, qui finit sur « تابعنا عشان تعرف أولها » ; 57 s de récitation sur 120, pendant lesquelles la courbe ne plonge pas : ceux qui restent écoutent les versets. Limites : 118 vues (31 personnes ont passé 3 s), aucun reel de comparaison, public de la page inconnu (narration en égyptien, sous-titres anglais). **Essai** : `content/episodes/khidr-solo.yaml`, reel `khidr-solo-01` (le bateau, pour quelqu'un qui n'a rien vu d'autre) : il ouvre sur l'événement (« سفينة شالتهم ببلاش… وواحد منهم خرقها! ليه؟ ») dessiné (nouveau fond `sea-boat-holed`, le bateau percé vu de près) et écrit en grand sur l'image dès la première image (`visual.caption: big` d'une scène sans personnage, `SceneCaption` : une phrase par bandeau, au rythme de la voix, la dernière en jaune) ; la promesse (« والسر في آية من سورة الكهف ») est tenue dans le reel : le secret (18:79) commence à 0:34 au lieu de 1:17 dans khidr-02, durée 1:11 au lieu de 1:55 ; pas d'appel à suivre dit, la fin est la phrase à retenir (« لما حاجة تتكسر في حياتك… افتكر السفينة »). Trois répliques nouvelles (prises candidates), les sept autres reprennent les prises figées de khidr-02 ; le moineau (Bukhari 3401) et 18:72-73 restent dans khidr-02 et l'épisode entier. Style plat : les lieux du bateau ne sont pas dessinés en papier (alerte de `validate.py`, voulue). **Rien n'est validé ni décidé** : le propriétaire regarde l'essai, puis tranche (ce reel en essai sur Instagram, les deux autres événements écrits de la même façon, khidr redessiné en papier, l'appel à suivre, le public visé). Méthode reprise dans le skill `write-hook`.
20. **Tout remis à plat pour la rétention** (demande du propriétaire, 2026-11-10 : règles et personnages ne sont pas des acquis ; objectif, un film long de moins de 10 min et 4 à 6 shorts) : proposition dans `docs/retention.md`, **rien n'est décidé**. Mesuré sur le film long de khidr (9:08) : 51 % du temps est un verset sur une carte sombre, 71 % du texte sur fond sombre, 19,5 % un dessin, 7 % une personne dessinée, 9 % le silence des 82 transitions, 5 % la formule dite dix fois ; le bateau est percé à 2:23, le premier secret dit à 5:14 ; aucun son hors des voix. Sur les 45 reels : 20 s'ouvrent sur la même image (une personne assise dans la salle d'attente), 28 finissent sur l'appel à suivre. Proposé, par ordre d'effet attendu : le film écrit d'abord et les shorts recoupés de lui (plus de reels-chapitres) ; le verset récité sur sa scène au lieu de la carte ; « une question, le verset, le sens » au lieu de raconter puis réciter ; la voix continue sur les changements d'image ; l'ouverture à froid ; un essai de voix humaine ; plus de personnages à visage ; un seul style maison ; une ambiance sonore sous la narration, jamais sous une récitation. Gardé : citations par id, jamais de synthèse sur le Coran, personne de connu dessiné, politique des hadiths, validation unique. Prototype dans le code, employé par aucun épisode : un `ayah-card` qui a un `background` récite le verset sur sa scène, assombrie (style plat). Pilote proposé : khidr refait (film d'environ 7 min, six shorts). Le propriétaire tranche d'abord le public et la langue, la voix, le style maison.
21. **Brainstorming du 2026-11-11** (le propriétaire : quatre règles obligatoires seulement, tout le reste et tous les outils se rediscutent ; pas de voix humaine, d'autres voix IA à essayer ; le style est à proposer ; on ne recrée rien avant d'avoir fini de comparer) : `docs/retention.md`, « Mise à jour du 2026-11-11 ». Chiffres de sa chaîne YouTube (cinq jours d'activité : 9 000 vues, environ 20 s par vue sur des récitations ; Algérie 11,6 %, Maroc 8,8 %, Ouzbékistan 7,7 %, **Égypte 6,5 %**, Irak, Syrie, Indonésie… ; 66 abonnés) ; il n'a pas décidé si les films iront sur les pages des récitations (`quran-reels`, cloné en lecture dans `/home/user/mssnoussi92/quran-reels` pendant cette session). Recherche : les meilleures voix arabes sont payantes et coûtent 0,14 à 0,64 $ les dix minutes (Gemini 3.8 Flash TTS, ElevenLabs Eleven v4, Cartesia Sonic 3.6) ; aucun modèle libre proche, commercial et rapide sur CPU ; doute sur la licence de VoiceTut (affiné d'un modèle CC-BY-NC) ; l'égyptien est peu mesuré, l'arabe standard bien mieux. Images : ce qui fait le plus de vues dans la niche est généré par IA (Towards Eternity), c'est aussi le plus risqué (YouTube, fatwa de Dar al-Ifta) ; Remotion n'est pas le problème. **Recommandé, rien de décidé** : narration en arabe standard simple, une voix payante choisie à l'oreille, une image « nuit et or » dans la famille des récitations (essai dessiné par le code : `docs/retention/nuit-et-or-*.jpg`, `style-frame.py`), relevée ensuite par des planches peintes par un modèle d'images et animées par le code ; un dépôt neuf pour les films quand la direction sera choisie (il reprend le registre des sources, les coupes de récitation, le nivelage et les tests des quatre règles ; celui-ci reste l'archive). Avant tout chantier, trois comparaisons : la voix à l'aveugle (il faut des clés d'API, par le formulaire sécurisé), le style sur un même plan (le générateur d'images du connecteur Figma est payant en crédits : seulement avec son accord), puis 45 secondes montées.
22. **Décisions du 2026-11-11, suite** : le propriétaire accepte la cinquième règle obligatoire (jamais l'invisible figuré) et tranche : **on commence gratuit**, le payant viendra quand une limite sera atteinte et que les vidéos rapporteront. Conséquences (`docs/retention.md`, « Gratuit d'abord ») : la voix est le maillon faible du gratuit, donc le film s'appuie sur la récitation et garde une narration courte ; voix gratuites à comparer : palier gratuit de Gemini 3.8 Flash TTS (clé gratuite, textes utilisés par Google pour améliorer ses produits, conditions de publication à confirmer), palier gratuit d'Azure (0,5 M de caractères par mois, voix neurales), modèles libres sur CPU (Supertonic 3, OpenRAIL-M avec mention « généré par une machine » ; Chatterbox Multilingual, MIT) ; images gratuites : ce que le code dessine (« nuit et or ») et des vidéos de nature libres, comme `quran-reels`. Reporté au jour où les vidéos rapportent : voix payantes, planches peintes par un modèle d'images, image-vers-vidéo. Le propriétaire a donné son accord pour installer les deux modèles libres, confirmé « zéro dépense, paliers gratuits compris », et choisi de mettre la clé Google dans un secret du dépôt GitHub, `GEMINI_API_KEY` (comme dans `quran-reels`) : `tools/tts/gemini.py`, entrée `gemini_voices` du workflow `voice-test` (`voicetut_speakers: none` pour ne pas lancer VoiceTut). Comparaison en cours (`docs/retention.md`, « Comparaison des voix gratuites » : lettres, moteurs, ce qu'entend Whisper) : Supertonic 3 et Chatterbox V3 ont dit les cinq phrases dans la session ; Gemini par le workflow (run 10, le secret est en place). Le propriétaire, à l'écoute : Supertonic « très mauvais » ; Chatterbox prononce sans faute mais trop vite et mécanique ; VoiceTut bonne, prononciation imparfaite. Envoyés ensuite : Chatterbox ralenti et plus expressif, et trois voix de Gemini dans les deux langues ; son choix reste à venir. La transcription par Whisper ne dit pas si une voix est bonne (elle donnait Supertonic sans faute).
23. **Voix choisie à l'écoute** (propriétaire, 2026-11-11) : les meilleures sont **Gemini 3.8 Flash TTS en égyptien, voix `Algieba` et `Sadaltager`** (D et E de la comparaison) ; la narration reste donc en égyptien (la session recommandait l'arabe standard, il a tranché à l'oreille). **VoiceTut `Mohammed` reste la voix de secours** si le palier gratuit de Gemini devient payant ; sa prononciation se corrige par l'écriture du texte (`say_ar`, skill `voice-spelling` : « sabr » ou « sibr », les voyelles o et u, parfois « ou »). Conditions de Gemini lues (`docs/retention.md`, « Décisions sur la voix ») : rien n'interdit de publier, les textes du palier gratuit servent à Google, les limites du palier gratuit ne se lisent que dans Google AI Studio ; donc **peu de requêtes : une par séquence de plusieurs phrases, jamais une par phrase**. Rien n'est encore branché sur les épisodes : `content/policy.yaml` et `tools/audio/build.py` disent toujours VoiceTut. Style : trois pistes gratuites sur le même plan envoyées au propriétaire (dessiné « nuit et or », vraie vidéo de mer et typographie, la vraie mer avec la silhouette dessinée dessus), son avis est attendu avant de monter 45 secondes d'essai.
24. **Essai monté du modèle proposé** (2026-11-11 ; `docs/retention.md`, « L'essai monté ») : le propriétaire retient **la vraie mer filmée avec la silhouette dessinée dessus**, veut **les deux voix D et E** dans l'essai, et **n'aime pas « شالتهم »** (remplacé par « ركّبوهم السفينة ببلاش » ; à éviter dans les scripts à venir). Le short du bateau est monté ainsi : `content/trial/boat.yaml` (une question, le verset, le sens), composition `Trial916` (`video/src/trial/` : la mer en fond, le bateau percé et les navires du roi en silhouettes, les versets 18:71 et 18:79 récités sur la scène, la voix continue), `tools/trial/prepare.py` (une seule prise de narration par voix, recoupée sur ses pauses) et `tools/trial/clip.py` (le clip de mer, Pixabay 22183, hors dépôt : la vidéo ne se rend que dans une session). **Le palier gratuit de Gemini donne 10 requêtes par jour** (retour à minuit, heure du Pacifique) : une prise par voix et par short, jamais plus ; `tools/tts/gemini.py` et le workflow gardent désormais les prises faites quand une requête est refusée. Envoyé au propriétaire : l'essai avec la voix de secours VoiceTut (1:03) ; les versions D et E attendent le retour du quota (rappel programmé dans la session, 2026-11-11 08:10 UTC). Rien n'est validé ni reconstruit ; les épisodes existants ne changent pas.
25. **Avis du propriétaire sur l'essai** (2026-11-11 ; `docs/retention.md`, « Avis du propriétaire sur l'essai ») : **image et rythme bons** ; script pas assez attirant, **surtout la leçon de la fin** ; l'histoire parle du qadar (tout ce qu'on voit comme un mal n'en est pas un) ; **développer la leçon avec un bon exemple, finir en annonçant le suivant**. Version 2 du script de l'essai (`content/trial/boat.yaml`, environ 1:30) : promesse tournée vers le spectateur, puis après 18:79 le sens, la phrase profonde (« موسى شاف الخرق… وما شافش الملك »), un exemple en scène type, la phrase à retenir, l'annonce du deuxième cas sans « تابعنا ». Proposé par la session, **le propriétaire n'a pas encore tranché** : dire « تلات مواقف » plutôt que « أنواع القدر » (lecture de prédicateurs, pas un classement sourcé), l'exemple du médecin, et rendre le suivant trouvable (numéro, vidéo associée sur YouTube). Les voix D et E disent cette version au retour du quota.
26. **Tenir un film dans le quota gratuit de Gemini** (demande du propriétaire, 2026-11-11 ; `docs/retention.md`, « Tenir un film entier dans le quota gratuit ») : 10 requêtes par jour, **par projet Google** (pas par clé), chaque modèle a son compteur, aucune durée maximale par requête documentée. Règles : **une seule voix** (D ou E, à choisir sur l'essai) ; **une requête par chapitre**, jamais par phrase ; les shorts recoupés dans les prises du film, leurs répliques propres dans une seule requête ; les corrections en lot, une requête ; le texte figé avant Gemini (brouillons à la lecture ou avec VoiceTut) ; une prise faite est gardée (FLAC) et jamais redemandée. Budget : un film et cinq shorts = 7 à 8 requêtes. Outils : `tools/audio/align.py` (chaque phrase retrouvée dans une longue prise par ses mots, Whisper et alignement lettre à lettre ; `tools/trial/prepare.py` s'en sert), `gemini.py --max-requests` (4 par défaut) et les entrées `gemini_model`, `gemini_max_requests` du workflow `voice-test`. Jamais plusieurs projets Google pour multiplier le quota.
27. **Réponse du propriétaire sur la version 2** (2026-11-11) : il la garde et change deux choses. **« اتكسرت » ne lui plaît pas** (remplacé par « كل حاجة وحشة حصلتلك في حياتك » et « اللي خسرناه » ; à éviter dans les scripts à venir, comme « شالتهم »). **La fin dit un appel à suivre** : « تابعنا عشان تعرف بقية القصة », en dernière phrase, après l'annonce du deuxième cas ; `Trial916` affiche alors le nom de la page en grand sous la phrase. La phrase de fin de la version 1, retirée par la version 2, revient à sa demande sans le mot : « لما حاجة وحشة تحصلك… افتكر السفينة ». La suite promise doit donc exister quand ce short sera publié. Sa capture de la page des limites de Google AI Studio : 60 requêtes par minute, 100 par jour, modèle non indiqué (le refus du run 11 disait 10 par jour pour `gemini-3.8-flash-tts`) : sa seconde capture, pour Gemini 3.8 Flash TTS, confirme **10 requêtes par jour**, environ 3 par minute, 10 000 jetons d'entrée par minute. **Ce qui distingue les trois histoires, c'est comment la sagesse se dévoile** (vite, peut-être jamais ici-bas, des années après) : la fin de chaque short doit le dire (« الحكمة اتكشفت بسرعة »), et l'annonce du suivant est bâtie dessus (« هنا الحكمة اتكشفت بسرعة… بس في الموقف التاني… ناس اتوجعوا… ويمكن عمرهم ما عرفوا الحكمة »).
28. **Les deux histoires suivantes, sans voix** (demande du propriétaire, 2026-11-11 : préparer scènes et scripts, les voix plus tard ; `docs/retention.md`, « Les deux histoires suivantes ») : `content/trial/boy.yaml` (le garçon, 18:74 et 18:80-81 ; l'accroche part des parents, le verset dit l'acte, la garde de khidr-03 reste mot pour mot, personne n'est montré : la maison sous la lune, une fenêtre allumée puis deux) et `content/trial/wall.yaml` (le mur, 18:77 et 18:82 ; le village éteint, le mur qui penche puis redressé, la lueur du trésor ; « كام جدار اتبنى في حياتك… وإنت مش داري؟ »), textes des voix `content/voice-test/21-trial-boy.txt` et `22-trial-wall.txt`. Clips déjà approuvés pour quran-reels (Pixabay 29238 et 190332). **Brouillon sans voix** : `tools/trial/prepare.py --trial <id> --draft --clip <clip>` (voix « X », narration muette minutée d'après sa longueur, vraie récitation), puis des images fixes de `Trial916` ; `Trial916` dessine une histoire par essai (`video/src/trial/Boat.tsx`, `Home.tsx`, `Wall.tsx`), affiche un verset long par pages. Durées estimées : 1:41, 1:52, 2:06 (longues : resserrer les pauses de la voix). **Rien n'est validé** ; le propriétaire lit les scripts et regarde les images.
29. **Une seule voix : D** (décision du propriétaire, 2026-11-11, pour ne pas doubler les requêtes Gemini) : **Gemini 3.8 Flash TTS, voix `Algieba`, en égyptien**. E (`Sadaltager`) n'est plus enregistrée (pas écartée pour sa qualité) ; VoiceTut `Mohammed` reste la voix de secours. Les trois shorts de l'essai coûtent 3 requêtes (une par texte : `content/voice-test/20`, `21`, `22`). `content/policy.yaml` et `tools/audio/build.py` disent toujours VoiceTut : rien n'est branché sur les épisodes.
30. **Script des trois shorts validé par le propriétaire** (2026-11-11, « je valide le script ») : `script_validated` dans `content/trial/boat.yaml`, `boy.yaml`, `wall.yaml` (les répliques seulement : ni la voix, ni les images, ni les textes de publication). **Film long proposé, pas validé** (`content/trial/film.yaml`, `docs/retention.md`, « Le film long ») : environ 8:10, six chapitres (les trois situations, la condition 18:67-70, le bateau, le garçon, le mur, pourquoi on ne le voit pas avec 2:216 et le moineau) ; chaque histoire avec son secret (premier secret vers 2:10), l'ordre du Coran en autre possibilité, mêmes prises ; les prises des shorts reprises réplique par réplique, une seule requête de plus pour les 12 répliques propres au film (`content/voice-test/23-trial-film.txt`) ; le montage 16:9 reste à construire. **Miniatures proposées** : `TrialCover916` (couverture 9:16 d'un short, `cover` de son YAML) et `TrialThumb169` (vignette YouTube du film, `thumbnail` de `film.yaml`, données par `tools/trial/prepare.py --film`) ; `video/src/trial/Cover.tsx`.
31. **Film validé, montage 16:9, rappel d'abonnement** (2026-11-11, « je valide et tu peux commencer le montage ») : la structure du film (chaque histoire avec son secret), ses répliques nouvelles et les titres des miniatures sont validés par le propriétaire (`script_validated` et `thumbnail.validated` de `content/trial/film.yaml`) ; ni la voix ni le montage ne le sont. **Montage** : `TrialFilm169` (`video/src/trial/Film.tsx`), données par `tools/trial/prepare.py --film` (`tools/trial/film.py` : `--draft`, ou `--voice D --takes content/trial/takes`) après la préparation des trois shorts ; le dessin d'un côté, le texte de l'autre, un clip par histoire, le chapitre en haut à gauche, les répliques des shorts recoupées dans leurs prises ; brouillon de 8:00. **Rappel d'abonnement** (proposé à sa demande) : le nom de la page, en haut à droite, devient 4 secondes un bouton « اشترك · Subscribe » avec une cloche, qui se remplit d'or (« مشترك ✓ ») ; deux passages (`subscribe: true` : après la première leçon, vers 2:30, et sur la dernière phrase), jamais sur un verset, un hadith ou la garde, jamais dans les 30 premières secondes ; 12 secondes d'image calme à la fin pour l'écran de fin de YouTube.
32. **Fini dans la nuit sur l'autorisation du propriétaire** (2026-11-11 : « je t'autorise de terminer les vidéos avec tes recommandations ; 3 shorts + film + thumbnail + title et description ») : `docs/retention.md`, « La nuit du 2026-11-11 ». Les quatre prises de la voix D sont dans `content/trial/takes/` (4 requêtes ; le compteur du palier gratuit n'est pas strict : une requête refusée « pour la journée » est passée quelques minutes après). `prepare.py` **resserre les pauses de la voix** (0,5 s au plus dans une réplique, 0,7 s entre deux). Durées : bateau 1:33, garçon 1:47, mur 2:04, film 7:47. Rendus dans `video/out/essai/` (hors dépôt) : les trois shorts, le film, et les shorts signés du nom TikTok de la page (prop `platform` de `Trial916`). **Textes de publication** proposés : `publish` des fichiers de l'essai, `tools/trial/publish.py` -> `docs/retention/publication-moussa-khidr.md`. **Livré dans la conversation le 2026-11-11 au matin** : les trois shorts, le film (−16,2 LUFS ; une traduction qui sortait de l'image à 0:19 corrigée, `sub.rows`), les quatre miniatures, le fichier des textes, puis les trois shorts signés pour TikTok (`@quran.words.daily`). Les vidéos ne sont dans aucune release : pour les refaire, les commandes en tête de `tools/trial/prepare.py` et `tools/trial/film.py`, dans une session (clips Pixabay hors dépôt, environ 4 images par seconde). (Validé depuis : tâche 33.)
33. **Essai validé, ambiance sonore ajoutée** (2026-11-11, « je valide et je suis d'accord sur ta remarque pour le son hors voix ») : `validated` des quatre fichiers de l'essai, inscrit sur sa parole : la voix D sur les vidéos entières, les montages, le rappel d'abonnement, couvertures et vignette, titres et descriptions. **Ambiance sous la narration, jamais sous un verset ni un hadith** (`tools/trial/ambience.py`, `ambience` de chaque short ; `docs/retention.md`, « Validation du propriétaire et ambiance sonore ») : un enregistrement de terrain par image, de BigSoundBank (Joseph Sardin, CC0, hors dépôt : `build/trial/ambience/`) : petites vagues (bateau), campagne le soir avec grillons (garçon), vent dans un arbre (mur) ; nappe à −36 LUFS (20 LU sous la voix), à zéro pendant chaque récitation (l'outil s'arrête sinon), fabriquée par `prepare.py` et `film.py` et jouée par `Trial916` et `TrialFilm169`. Les sept vidéos livrées l'ont reçue sans nouveau rendu (`ambience.py --mix`, image identique au bit près) : `video/out/essai/…-ambience.mp4`. **Ambiance validée par le propriétaire le même jour** (second « je valide », sur les vidéos reçues avec la nappe ; `ambience` dans `validated`) : **l'essai Moussa et al-Khadir est entièrement validé**, les vidéos finales sont les `…-ambience.mp4` (dans la conversation, aucune release) ; il les publie à la main avec `docs/retention/publication-moussa-khidr.md`. (Décidé depuis : tâche 34.)
34. **Le modèle devient la règle, skills et outils adaptés** (2026-11-11 ; le propriétaire : « pas de souci pour l'histoire annoncée, je vais gérer les publications ; les épisodes doivent être réécrits en suivant ce modèle, création de nouvelles scènes et scripts améliorés, avec ambiance ; adapte et améliore les skills pour d'autres sessions ») : section « Le modèle » en tête de ce fichier, référence `docs/model.md` (champs, chaîne, réglages, les 21 clips approuvés pour quran-reels, les trois ambiances, les manques des outils). **Skills** : `new-theme`, `write-hook`, `narration-takes`, `release-render` réécrits pour le modèle ; `new-scene` nouveau (clip, dessin, ambiance), à la place d'`add-style` ; `choose-format`, `voice-spelling`, `find-hadith-recording` adaptés ; les cinq anciens dans `docs/legacy/skills/`. Changement de fond : **le script est validé par le propriétaire avant la voix** (une prise ne se retouche pas, dix requêtes par jour). **Outils** : un film a un id (`prepare.py --film <id>`, prop `film` de `TrialFilm169` et `TrialThumb169`, `publish.py --film` ; noms des vidéos et du fichier de textes pris du fichier du film : `files`, `publish.out`, `cover.file`, `thumbnail.file`) : le film validé ressort identique à l'octet près ; `tools/trial/check.py` (format, durée contre le minutage, volume, planches de 16 images choisies dans le minutage). **Dit au propriétaire, sans décision de sa part** : les skills ne suffisent pas, les outils ont été faits pour une histoire (six manques, `docs/model.md`) ; ordre proposé : Dhul-Qarnayn puis la caverne, les idées reçues après avoir comblé les manques 1 et 2.
35. **Le du'a d'abord** (propriétaire, 2026-11-11 : « oui les styles deviennent de l'archive ; je veux maintenant réadapter l'épisode du thème du'a car c'est différent, et après on complète les outils avec les leçons à retenir ») : la session s'est rangée à son ordre (le cas difficile apprend plus qu'une seconde histoire, six épisodes sur huit lui ressemblent), avec deux réserves dites : un outil au moins doit venir avec le du'a, et la difficulté est l'image, une idée reçue ne donnant rien à dessiner. **Fiche proposée, rien n'est décidé** (`docs/themes.md`, « Fiche : le du'a dans le modèle ») : mesuré sur l'épisode publié, 64 s de récitation en tout, 12 s et 0 s dans deux reels sur trois, des images qui étaient des personnes ; recommandé : chaque idée reçue brisée par l'appel d'un prophète dans l'ordre d'Al-Anbiya (Ayyoub 21:83-84, Younous 21:87-88 et 37:143-144, Zakariya 19:4 et 21:89-90), les hadiths validés en seconde preuve, trois shorts et un film d'environ 7 min ; chevauchement avec la collection « دعوات في الشدة » à trancher ; huit versets nouveaux, donc l'outil qui fait lire le registre au modèle vient avant le rendu. Quatre décisions attendues du propriétaire.
36. **Le du'a, script et scènes** (2026-11-11, « ok go with your recommendations » : les trois appels d'Al-Anbiya, le film remplace la collection « دعوات في الشدة », les hadiths dans chaque short, Tirmidhi 3505 à la fin du deuxième) : `content/trial/asked.yaml` (Ayyoub, « أنا راضي… مش هدعي »), `written.yaml` (Younous, « كله مكتوب »), `waited.yaml` (Zakariya, « دعيت وما حصلش »), `dua.yaml` (le film), textes de voix `content/voice-test/30` à `33`. Registre : huit versets (21:84, 21:87-88, 37:143-144, 21:89-90, 19:4) et Tirmidhi 3505 avec sa lecture, tous **proposés** ; trois coupes de récitation posées à la main. Script lisible `docs/scripts/dua.md` (`tools/trial/script.py` : répliques nouvelles et reprises, sources, durées estimées, calé à 6 s près sur le premier film) : 1:51, 2:03, 2:00, film 7:40 ; une idée par short (Tirmidhi 3573 et 13:39 dans le film seulement). Vérifié dans les tafsirs d'al-Sa'di, d'al-Muyassar et d'Ibn Kathir : « ذِكره لربنا », jamais « son du'a seul ». **Deux manques comblés** : une source se lit dans le registre (`tools/trial/sources.py` ; le premier film garde son ancien chemin et ressort inchangé), un short joue un hadith lu (`reading:`). Dessins `video/src/trial/Dua.tsx` (maison éteinte puis éclairée, queue du grand poisson et lueur sous l'eau, lieu de prière et sa lampe), brouillons envoyés. **Rien n'est validé** : le propriétaire lit le script ; aucune requête de voix avant son « je valide le script ».
37. **Corrections du propriétaire sur le script du du'a** (2026-11-11) : « مضرب المثل في الصبر » refusé ; **tous les mots du silence** pour « ne pas demander » à changer (« اللي سكت », « مسكّتانا », « بتسكّتنا ») ; « شاب » seul se lit « jeune » ; **« الدعاء عبادة » à dire aussi**. Fait (`content/trial/asked.yaml`, `written.yaml`, `waited.yaml`, `dua.yaml`, textes de voix 30 à 33, `docs/scripts/dua.md`) : l'accroche du premier short devient le proverbe (« بنقول يا صبر أيوب… وهو نفسه دعا ربنا يشيل عنه البلاء! », sans « : » après « بنقول », qui laissait ce seul mot sur la première image) ; « ساب الدعاء », « بتبعدنا عن الدعاء » (titre du film : « الدعاء… تلات أفكار غلط بتبعدك عنه ») ; « راسه شابت » (ouverture du film, fin et couverture du troisième short) ; « الدعاء هو العبادة » : d'abord mis dans chaque short par une réplique de la session, ce que le propriétaire a corrigé (tâche 39) ; un hadith de quelques mots s'écrit en grand (`ReadingText`). Durées : tâche 39. Mots refusés ajoutés au skill `write-hook`. **Rien n'est validé** : le propriétaire relit le script corrigé ; aucune requête de voix avant son « je valide le script ».
38. **Chercher le clip qui sert le plan** (propriétaire, 2026-11-11, d'accord avec le point faible signalé : le troisième short du du'a reprenait la lune du garçon ; « c'est ça l'objectif : il faut chercher des clips qui marchent avec notre plan et les préparer »). La liste des 21 clips approuvés pour quran-reels devient l'endroit où regarder d'abord, plus une limite ; un clip nouveau est toujours montré au propriétaire avant d'être employé. **Outil** : `tools/trial/clip.py --search` (plusieurs requêtes ; écarte ce que Pixabay marque généré par IA ou de basse qualité, le trop court, le trop petit, les mots-clés qui nomment une personne ; planche des premières images), `--look <n>` (un clip entier sur 16 images), `clip.take` du short (`from`, `seconds`, `height`, `pingpong` : le passage gardé, réduit, à l'endroit puis à l'envers pour boucler sans saut), appliqué par `--trial`. **Fait pour le troisième short** : 28 requêtes, environ 1 500 clips, dix regardés d'un bout à l'autre ; retenu, **approuvé par le propriétaire** (« parfait », même jour) : un ciel étoilé, Pixabay 14955 (adege, Dolomites, accéléré ; 12,5 s avant les nuages, en aller-retour), le lieu de prière et sa lampe sous les étoiles ; dans le film, la montagne reste, assombrie, sous le texte. Skill `new-scene` (étape 1 réécrite), `docs/model.md` (« Clips filmés », champ `take`). Le script corrigé du du'a attend toujours son « je valide le script ».
39. **« الدعاء هو العبادة » une seule fois, à sa place** (propriétaire, 2026-11-11 : « parfait, sauf… je voulais l'ajouter dans le bon emplacement et la bonne story, non le dupliquer partout ; je trouve la structure du film parfaite »). Les trois répliques ajoutées par la session (« الدعاء عبادة… » dans chaque short) sont retirées. Reste : le hadith lui-même (Tirmidhi 3247, 1,5 s, lecture validée), lu une fois dans les shorts, dans le premier (`asked` : c'est la réponse à « je suis satisfait, je ne demande pas »), après « الدعاء مش اعتراض… الدعاء احتياج » et avant Muslim 2679a (« وقال كمان: ») ; le film ne change pas (il le lit dans son chapitre « الدعاء عبادة »). Durées estimées 1:54, 2:04, 2:02, film 7:41 (brouillons : 1:56, 2:08, 2:04, 7:49). Leçon dans le skill `write-hook` : une chose à ajouter va une fois, au bon endroit. Le clip étoilé du troisième short est approuvé (« parfait »). Fait en attendant, sans rien qui dépende de sa réponse : `tools/trial/publish.py` lit le registre pour un film sans `verses` (le premier film ressort identique à l'octet près), compte les hadiths des shorts, a un `--draft` avant la voix ; sous un hadith de Tirmidhi, le jugement d'al-Albani tel qu'inscrit, à l'écran et dans les textes (`tools/trial/sources.py`, comme sur les anciennes cartes). **Le script n'est pas encore validé** : aucune requête de voix avant son « je valide le script ».
40. **Script du du'a validé, voix faite** (propriétaire, 2026-11-11 : « je valide le script ») : `script_validated` dans `asked`, `written`, `waited`, `dua`. Quatre requêtes de voix (run 15 de `voice-test`, une par texte, aucune refusée : 4 des 10 du jour), prises dans `content/trial/takes/` ; chaque phrase retrouvée par `align.py` (les écarts de Whisper sont des graphies égyptiennes). Durées avec la voix : 1:49, 2:04, 1:57, film 7:36. **Coupe corrigée** : dans la prise du film, aucun silence n'était trouvé entre « النبي صلى الله عليه وسلم قال: » et « بس فيه تلات أفكار… » (le souffle de la pause, relevé par le nivelage, passait au-dessus du seuil), et la coupe serait tombée dans « قال » ; `tools/audio/align.py` cherche maintenant la pause à des seuils plus hauts quand il n'y a pas de silence (règle 3 de `prepare.py`). Le premier film, validé avec la règle 2, la garde (fichiers qui nomment `verses`) et ressort identique.
41. **Contrôle automatique des fichiers du modèle, et premier essai d'un sous-agent** (2026-11-11 ; le propriétaire demandait quoi faire pendant les rendus et s'il fallait des sous-agents). `tools/trial/rules.py` (`--film <id>`, `--all`, `--draft`, `--root`), dans la CI (`validate.yml`) et testé (`tests/test_trial_rules.py`, 13 tests sur une copie cassée du vrai contenu) : refuse un id hors registre, un hadith hors politique, une lecture sans enregistrement, un verset sans coupe, **la voix de synthèse qui dit 4 mots de suite d'un verset ou d'un hadith cité**, un texte de voix qui diffère des répliques, un `reuse` cassé, un champ absent ; avertit des mots refusés (`content/wording.yaml`, nouveau : les mots du tableau du skill `write-hook` en données), de l'arabe standard, d'une première phrase d'un mot, de ce qui n'est pas validé ; rappelle ce qu'aucun code ne contrôle (personne dessinée, invisible figuré, première image, son de la voix). Écrit par un sous-agent (modèle moins cher, dans un worktree, sur un cahier des charges précis), relu ligne à ligne par la session, qui a corrigé trois choses (seuil de la première image, avertissement sur des fichiers déjà validés, versets comparés aussi dans leur écriture courante). **Avis donné au propriétaire** : sous-agents pour le travail indépendant, spécifié et vérifiable par un test ; pas pour le script, les sources ni les images ; la première économie de tokens est d'alléger ce fichier (l'historique des tâches en fait les deux tiers). Trois décisions lui sont posées : alléger `CLAUDE.md`, rendre dans GitHub Actions (clé Pixabay en secret), le prochain thème.

42. **`CLAUDE.md` allégé, rendu dans GitHub Actions accepté, prochain thème** (propriétaire, 2026-11-11 : « ok pour les trois, prochain thème Dhul-Qarnayn »). `CLAUDE.md` passe de 97 000 à 16 000 caractères : il garde le modèle, les règles, ce qui vaut toujours, où sont les choses, les commandes, les skills, la règle des sous-agents, la publication et « Où on en est » ; l'historique, les choix et les commandes de l'ancien circuit sont recopiés mot pour mot dans ce fichier. Les skills `new-theme` et `release-render` disent désormais d'ajouter une tâche finie ici. Le workflow de rendu est écrit par un sous-agent et relu par la session ; il attend le secret `PIXABAY_API_KEY` du dépôt pour son premier essai.

43. **Dhul-Qarnayn, script et scènes** (propriétaire, 2026-11-11 : « ok go with your recommendations »). Trois shorts, un par épreuve de la force : le couchant (`west`, 18:86-88, le pouvoir sur les gens), l'argent refusé (`tribute`, 18:92-95, le pouvoir de prendre), « رحمة من ربي » (`barrier`, 18:96-98, le pouvoir d'avoir réussi), et le film `qarnayn`, qui ajoute qui il est (18:83-85), le levant (18:89-91, un clip seul, rien de dessiné : `pictures.east`, première image propre à un film) et « إن شاء الله » (Tirmidhi 3153, 18:23-24). Tafsirs relus sur quran.ai pour 18:86-88, 91, 95-98 (« كأنها بتغرب » gardé). Durées estimées : 2:10, 2:04, 1:56, film 8:37. Quatre clips **proposés, pas encore approuvés** (Pixabay 21488 ralenti cinq fois pour que le soleil ne se couche qu'une fois, `take.slow` ; 225408 ; 381 ; 26085), dessins `video/src/trial/Qarnayn.tsx` (habitations, deux parois de roche et leur passe, coffre du tribut, barrage de fer et de cuivre ; ni Gog et Magog ni le barrage rasé), brouillons sans voix envoyés. **Corrections du propriétaire** : « تحت إيدك », répété dans plusieurs répliques, est refusé (`content/wording.yaml`, `under-your-hand`, et le skill `write-hook`) ; pour deux répliques il choisit parmi des propositions (« 1a et 2b ») : « وإحنا كده: شوية سلطة… وننسى إن إحنا كمان هنتحاسب. » et « لما مصير حد يبقى بكلمة منك… افتكر مغرب الشمس. ». **Reste** : son « je valide le script », son accord sur les clips, les vraies ambiances, puis quatre requêtes de voix.

44. **Le workflow `film` en service, et un signe que la machine dessinait à la place du projet** (2026-11-11). Premier essai sur un push (un short, 20 min), puis le du'a entier par dispatch : sept rendus réussis en parallèle (le film en 65 min), timelines identiques à celles de la session. **L'étape de release a été refusée deux fois** (HTTP 403) : elle donnait `--target "$GITHUB_SHA"` ; sans cible, la même release passe. `from_run` republie depuis les artefacts d'un run sans rien re-rendre (une minute) ; les artefacts se téléchargent aussi dans la session. **En contrôlant le film sur ses planches, la session a vu un carré vide à la place de « ﷺ »** dans les sous-titres anglais : Lora n'a pas ce signe et le runner n'a aucune police qui l'ait. Dans la session, le même signe venait d'une police à pixels : **les trois shorts du du'a déjà envoyés le portent, et le premier film validé aussi** (une fois, dans sa conclusion) ; les planches, trop petites, ne le montraient pas. Même cause pour les lettres pointées des traductions (« al-Khiḍr », « Muḥammad ») : Lora dessinait sa lettre et un point détaché qui tombait sous la lettre suivante. **Corrigé** : un texte anglais demande Lora puis Amiri, qui est dans le projet (`English`, `video/src/trial/Trial.tsx`) ; `rules.py` refuse désormais tout signe affiché que la police de son texte n'a pas (lu dans les fichiers de police, deux tests) ; le du'a est re-rendu en entier sur GitHub. Dit au propriétaire, avec le film de travail envoyé pour qu'il juge le reste sans attendre.

45. **Script de Dhul-Qarnayn validé, voix, et le premier film corrigé sans le re-rendre** (propriétaire, 2026-11-11 : « je valide le script et j'ai rien publié »). Lu comme : le script de Dhul-Qarnayn tel que ses deux choix l'ont laissé (`script_validated` dans `west`, `tribute`, `barrier`, `qarnayn` ; ni les clips ni les ambiances), et, puisque rien n'est publié, l'accord pour corriger le premier film comme la session le recommandait. **Voix** : quatre requêtes (huit des dix du jour), prises de 82,8 s, 67,4 s, 66,0 s et 81,8 s ; toutes les phrases retrouvées. **Deux défauts de calage trouvés sur ces prises et corrigés avant le rendu** (`tools/audio/align.py`, `tests/test_align.py`) : « شكرًا. », phrase d'un mot, prenait la longue pause qui la suit et s'affichait après avoir été dite ; « نقول: ده تعبي… », dits d'un souffle, prenaient la même pause. Règle 3 seulement, sans effet sur le du'a (vérifié sur ses quatre prises nivelées). **Durées** : 2:06, 1:54, 1:51, film 8:24. Rendu lancé sur GitHub : les six 9:16 faits en vingt minutes, puis **panne de GitHub Actions** (page d'état : « major outage ») ; le film est rendu dans la session, en secours. **Du'a** : le rendu corrigé est contrôlé en taille réelle (les six « ﷺ », « Muḥammad ») et envoyé ; release brouillon `dua-candidate` refaite par ce run. **Premier film** : `tools/trial/splice.py` (nouveau) re-rend seulement les passages fautifs, élargis aux images-clés voisines, et les raccorde entre les parties copiées telles quelles ; preuve par l'empreinte de chaque image décodée, et mesure de ce qui change vraiment : dans les sept vidéos, seulement les sous-titres corrigés (onze passages de 2 à 6 s), le reste identique ou la même image ré-encodée (45 dB au moins). Quarante minutes au lieu de deux heures et demie ; les sept vidéos corrigées sont envoyées. Sa validation du premier film porte sur les vidéos d'avant : il lui reste à dire un mot sur les corrigées.

46. **« Je valide tout », et les points faibles de Dhul-Qarnayn** (propriétaire, 2026-11-11 : « je valide tout mais je veux aussi que tu traites les points faibles »). Lu comme la réponse aux trois choses qui l'attendaient. **Le du'a** : `validated` dans `asked`, `written`, `waited` (voix, montage, couverture, ambiance) et `dua` (voix, montage, vignette, rappel, ambiance), sur les vidéos corrigées ; ses huit versets, Tirmidhi 3505 et sa lecture passent à `validated` dans le registre. **Pas les textes à coller** (`publish`), qui n'étaient que dans la release brouillon : écrits dans `docs/retention/publication-dua.md` et envoyés, ils attendent son mot. **Le premier film** : ses sept vidéos corrigées sont celles qui se publient. **Dhul-Qarnayn** : les quatre clips et les trois ambiances vus et entendus dans les shorts sont approuvés ; les vidéos elles-mêmes ne sont pas inscrites validées, puisqu'elles changent. **Les trois points faibles, traités** : (1) la voix du premier short jouait 1,9 dB sous ses versets : `loudnorm` en une passe s'arrête sous sa cible (de 0 à 1,9 dB sur douze prises mesurées) ; depuis la règle 4, le gain qui manque est posé sur chaque segment coupé (`trim`, `tools/trial/prepare.py`), sans toucher la prise où les phrases sont cherchées : durées et calage identiques. Le premier film et le du'a gardent leur niveau (`rule: 3` écrit dans les fichiers du du'a ; une re-préparation rend leurs fichiers à l'octet près). (2) La réplique de six phrases du troisième short est coupée en deux lignes, mot pour mot, sans nouvelle prise. (3) Une couverture choisit la seconde de son clip (`cover.at`) : celle du premier short, et son panneau dans la vignette, montrent le soleil au-dessus des arbres. Au passage : un film rendu avec son ambiance garde ses noms de fichiers ; le suffixe `-ambience` ne vaut que pour le premier film (`ambience_after`). GitHub Actions rétabli vers 21:30 UTC (le run de Dhul-Qarnayn y avait fini en échec) : le rendu local du film, à moitié fait, est arrêté, et les sept vidéos sont relancées sur GitHub avec les trois corrections.

47. **Une page pour tout revoir sans session** (propriétaire, 2026-11-11 : « je veux avoir la possibilité de voir les shorts et films qu'on a retravaillés sans te demander, si possible avec preview, leurs textes et description et thumbnail, avec un bouton copier »). `tools/trial/gallery.py` fabrique une page à partir des fichiers : pour chaque film et chaque short, un aperçu allégé (480p pour un film, 540 px de large pour un short : une page ne sert aucun fichier de plus de 20 MiB ; le film de 7:47 tient à 20,0 Mo), la vignette ou la couverture, et chaque texte à coller de `publish.py` avec un bouton « Copier », un onglet par plateforme ; ce qui est validé (vidéos, textes) vient des fichiers, et la page dit où sont les fichiers à publier. Publiée en artefact privé de son compte claude.ai, « Films et shorts à publier » (17 fichiers, 70 Mo) : Moussa et al-Khadir et le du'a ; Dhul-Qarnayn s'y ajoute après son contrôle. La session la republie à chaque film livré ou validé (skill `release-render`).

48. **Une série de shorts : « آية وحكايتها », un verset et son récit** (propriétaire, 2026-11-11 : « ajouter une série sur la chaîne des shorts : on prend un ayah ou un mot ou plus, on ajoute le tafsir et si possible on dit l'histoire de l'ayah ; il faut que tu m'aides sur l'accroche, le choix, et créer un short qui attire »). **Avis de la session** : oui, en inversant l'ordre : le récit de révélation est l'entrée du short (un fait concret accroche en trois secondes, une explication non), le tafsir le sert. **Quatre contradictions**, dites : (1) le récit seulement s'il est dans les recueils de la politique des hadiths (pour 93:3, le livre d'al-Wahidi en donne trois, un seul est dans Bukhari et Muslim) ; (2) pas de tafsir affiché en bloc (trois cartes de texte d'affilée avaient fait partir trois spectateurs sur quatre) : il nourrit la réplique de sens, son nom s'écrit ; (3) une seule chose par short, et deux sortes à ne pas mélanger (le verset avec son récit, le mot mal compris : plus tard) ; (4) rien n'est publié : publier Moussa et al-Khadir en parallèle. **Décisions du propriétaire** (« Ok go avec tes recommandations ») : trois tafsirs dans la politique (al-Muyassar pour le sens, as-Sa'di pour la leçon, Ibn Kathir pour les récits ; `content/policy.yaml`) ; un pilote de trois shorts : 62:11 (la caravane du vendredi, Muslim 863a et Bukhari 936), 93:1-8 (la femme venue le narguer, Bukhari 4950), 39:53 (ceux qui avaient beaucoup tué, Bukhari 4810). **Outils** : le registre prend un passage de tafsir par son id (`content/sources/tafsir.yaml`, `tafsir.<édition>.<sourate>.<verset>`, texte pris de l'API quran.com par `tools/sources/fetch.py`, sans anglais : il n'est ni lu ni affiché) ; un segment de narration dit sur quoi il repose (`sources:` : le récit qu'il raconte avec ses mots, le tafsir de son sens), et `rules.py` refuse un hadith hors politique, un tafsir hors politique ou sur un verset que le short ne récite pas, et la voix qui dirait quatre mots de suite du récit (les formules comme « صلى الله عليه وسلم » à part) ; des versets qui se suivent se récitent d'une traite (`verses:`) : le récitateur enchaîne les versets courts de la sourate 93 sans silence, leurs coupes sont posées à la main (chaque coupe contient exactement son verset, vérifié par Whisper) ; une **série** est un fichier avec `shorts` et sans `chapters` (`content/trial/ayah.yaml`), que `script.py` et `rules.py` lisent ; un short sans clip est un avertissement tant que son script n'est pas validé. Tests : 45. **Reste à faire après le « je valide le script »** : la référence écrite à l'écran (`Trial.tsx`), la récitation d'une traite et les sources dans `prepare.py`, la série dans `publish.py`, `videos.py`, le workflow `film` et la page ; les clips, les dessins, les ambiances ; la voix (trois requêtes).

49. **Le pilote de la série, du script validé aux vidéos** (**lecture fausse, corrigée à la tâche 50** ; propriétaire, 2026-11-11 au soir : « je valide le script » ; lu comme le script des trois shorts de `docs/scripts/ayah.md` : répliques, versets, titres, nom de la série ; ni la voix, ni les images, ni les textes, ni les sources proposées). **Voix** : trois requêtes, deux le 11 (les deux dernières du jour), une le 12 après le retour du quota ; chaque phrase retrouvée dans sa prise (78,8 s, 80,8 s, 68,4 s), aucune coupe dans un mot. À faire écouter : la première phrase du premier short, que Whisper entend « يا ابو » pour « سابوا ». **Images** : trois clips cherchés pour le plan et PROPOSÉS (Pixabay 16139, des dunes de jour ; 2119, une aube rose au-dessus d'une baie ; 16495, un ciel d'orage), chacun ralenti pour ne se jouer qu'une fois ; dessins dans `video/src/trial/Ayah.tsx` : le lieu du prêche (troncs de palmier, toit, marches d'un minbar, vides) et ses vingt-quatre lampes qui s'éteignent pendant le verset jusqu'à douze, la caravane chargée qui arrive ; une nuit qui se lève, puis une lumière par chose que la sourate rappelle, chacune à son verset (une maison éclairée, une lanterne, un palmier chargé) ; une route sous la pluie et une porte qui s'ouvre. Personne n'est dessiné, rien de l'invisible. **Ambiances** : les enregistrements déjà validés (vent, pré la nuit) ; une pluie irait mieux au troisième, la recherche de la banque de sons a refusé la session. **Outils** : la chaîne entière lit une série (voir `docs/model.md`) ; la référence du récit ou du tafsir s'écrit à la place du crédit pendant la réplique ; un passage s'affiche par pages de versets entiers, chaque verset fermé par son signe de fin et son numéro (un signe, pas un mot du verset). **Au passage** : le disque de la session s'est rempli (d'anciens paquets de rendu, 1,7 Go chacun parce qu'ils copient `video/public`) : supprimés, rien de perdu. Dhul-Qarnayn : film contrôlé et envoyé (8:24, −16,1 LUFS, « ﷺ » et « Muḥammad » bien dessinés), release brouillon `qarnayn-candidate`, page du propriétaire republiée avec lui.

50. **Une validation lue de travers, et ce qu'il a vraiment validé** (propriétaire, 2026-11-12 : « pour “je valide le script” je voulais valider les textes du du'a ; et je valide Dhul-Qarnayn, vidéo et textes ; mais pour la nouvelle série je n'ai rien validé »). **L'erreur de la session** : trois choses attendaient son mot (les textes du du'a, Dhul-Qarnayn, le script de la série) ; son « je valide le script » ne nommait pas la sienne, la session l'a lu comme le script de la série, l'a dit dans sa réponse, et a fait la voix sans attendre : trois requêtes du palier gratuit, contre la règle « aucune requête de voix avant son “je valide le script” ». Aucune dépense ; les trois prises ne servent que si le script est validé tel quel (une réplique changée fait refaire la prise de son short). **Corrigé** : `script_validated` retiré de `caravan`, `duha`, `hope` ; `publish` ajouté à ce que couvre la validation du du'a (`asked`, `written`, `waited`, `dua`) ; `validated` inscrit dans `west`, `tribute`, `barrier` (voix, montage, couverture, textes, ambiance) et `qarnayn` (voix, montage, vignette, rappel, textes, ambiance), ses sources l'étaient déjà. Les textes à coller des deux films disent maintenant « validés » ; ils n'ont pas changé d'un caractère depuis leur envoi. **Règle ajoutée** (`CLAUDE.md`) : quand plusieurs choses attendent son mot, un « je valide » qui ne nomme pas la sienne se confirme avant toute requête de voix. « Ok go avec tes recommandations » reste lu comme son accord sur les trois décisions de la série (trois tafsirs dans la politique, récit de révélation seulement depuis les recueils de la politique, pilote de trois shorts) : dit au propriétaire, à lui de le démentir. **La série** : ses trois shorts, déjà en rendu, sont des brouillons ; le script (`docs/scripts/ayah.md`) lui est renvoyé à valider ou à corriger.

51. **Le script de la série validé, avec ses mots dans une réplique** (propriétaire, 2026-11-12, sur le script renvoyé : « قتلوا كتير… وزنوا كتير : à changer, par exemple عملوا ذنوب كبيرة ; et je valide le reste »). Lu comme la validation du script des trois shorts, sa réplique citée mise à part. **La réplique** : ses mots tels quels, « ناس عملوا ذنوب كبيرة… وجم للنبي صلى الله عليه وسلم يسألوا! » ; le titre de la couverture et le titre de publication du short 3, qui portaient les mêmes mots, sont alignés par la session (« عملوا ذنوب كبيرة… وجم يسألوا! »), dit au propriétaire. **Avis donné** : l'accroche y perd son fait concret (le récit de Bukhari 4810 nomme les deux péchés, et c'était l'étrange du short) ; ce qui la porte maintenant est la question posée, à la deuxième réplique. Le refus est inscrit (`content/wording.yaml`, `sins-named`, et le skill `write-hook`). `script_validated` dans `caravan`, `duha`, `hope`. **Voix** : une requête pour le short 3 (deux du jour), prise de 69,0 s, chaque phrase retrouvée ; à faire écouter : « كفّارة » (Whisper entend « كفرة »). Les prises des shorts 1 et 2, faites avant sa validation, disent le script validé mot pour mot et restent. **Rendu** : le premier run (script d'avant) est contrôlé sur ses planches et en taille réelle (1:41, 1:50 ; −16,1 et −16,3 LUFS ; référence écrite, pages de versets, lampes, trois lumières, signature TikTok). **Vu sur la première image du short 1** : « صلى الله عليه » sur une ligne et « وسلم » sur la suivante ; les espaces d'une formule de bénédiction ne coupent plus (`NarrationText`, shorts et films). **Rendu final** (vingt-six minutes) : 100,8 s, 109,9 s, 90,7 s ; −16,1, −16,3 et −16,0 LUFS ; planches, premières images, couvertures et signature TikTok regardées ; les trois shorts et leurs couvertures envoyés, release brouillon `ayah-candidate`, textes à coller envoyés, série ajoutée à la page du propriétaire (« à valider »). Pas écoutés.

52. **Le short 1 en plein jour** (propriétaire, 2026-11-12, après les trois shorts livrés : « presque je valide, mais je me questionne sur les scènes du short 1 : l'heure de l'histoire, c'est midi, la prière du vendredi, et je trouve que c'est un peu sombre ; qu'en penses-tu ? »). **Avis de la session** : il a raison, pour deux raisons. L'heure : le clip était assombri (`brightness: 0.74`), le voile du haut est sombre, et des lampes allumées disent le soir. Et les lampes inventaient un chiffre : vingt-quatre dont douze s'éteignent, cela disait que la moitié était partie, quand le récit ne donne que les douze restés ; choix de la session, faible. **Proposé sur une planche de comparaison** : le même clip sans assombrissement, le voile allégé (`veil`, nouveau réglage d'un clip, 1 par défaut : rien d'autre ne change), plus de lampes, le lieu du prêche en plein jour, la caravane, et des traces de pas dans le sable qui quittent l'ombre vers elle pendant le verset (`Footprints`, une terre éclairée d'en haut : `Land`, `top`). Dit aussi : on y perd l'élément le plus visible de l'image ; les silhouettes restent à contre-jour ; le ciel du clip est un ciel de jour voilé, pas un soleil de midi. **Sa réponse : « je valide l'image du jour »**, lue comme son choix de l'image du short 1 (le clip ainsi posé et les dessins), pas la validation des vidéos. Le code des lampes est retiré (trois images re-rendues, identiques au pixel à celles qu'il a vues). **Rendu** des trois shorts avec cette image (vingt-quatre minutes) : short 1 de 100,8 s à −16,1 LUFS, regardé sur sa planche et en taille réelle (texte lisible sur le ciel de jour, caravane et traces pendant le verset, signature TikTok, couverture) ; les shorts 2 et 3 montrent les mêmes images qu'à la livraison précédente (première image identique, moins d'un niveau d'écart moyen ailleurs). Short 1 et sa couverture envoyés, release brouillon `ayah-candidate` refaite par ce run, page du propriétaire republiée. Pas écouté.

53. **La série validée** (propriétaire, 2026-11-12, après le short 1 de jour : « je valide tout sur les 3 shorts »). Lu comme sa réponse aux trois choses qui attendaient son mot sur la série, et inscrit : `validated` dans `caravan`, `duha`, `hope` (voix, montage, couverture, textes, ambiance) et dans `ayah` (les textes que porte le fichier de la série : son nom, ses hashtags, la ligne de la voix) ; ses vingt-deux sources passent à `validated` dans le registre (62:11, 93:1-8, Bukhari 936, 4950 et 4810, Muslim 863a, six passages d'al-Muyassar, trois d'as-Sa'di) ; les trois clips sont validés (`docs/model.md`). Textes à coller régénérés (seule leur ligne d'état change), page du propriétaire republiée : tout y est validé. **Deux tests prenaient le short 1 pour un short pas encore validé** : l'un retire maintenant `validated` de sa copie avant d'en ôter le clip ; l'autre passait par accident (un avertissement listait toutes les sources proposées, dont celle qu'il cherchait) et lit désormais la ligne d'erreur elle-même. 45 tests. **Dit au propriétaire** : rien n'est publié, quinze vidéos validées attendent, et aucune mesure n'existe sur le modèle ; publier avant de produire davantage. La dernière réplique du short 3 promet un verset suivant : la suite de la série attend son choix.

54. **Les films en vertical** (propriétaire, 2026-11-12 : « je vais commencer la publication demain matin puisque c'est vendredi ; je veux les films aussi en format 9:16 à mettre sur Facebook ? Que penses-tu »). **Avis de la session**, après vérification de l'état de la plateforme : oui sur le principe (depuis juin 2025 toute vidéo publiée sur Facebook est un Reel, sans limite de durée ni de format, le 9:16 restant recommandé ; en 16:9 le film y est une bande au milieu du téléphone, et notre image est du texte à lire) ; trois réserves : ce n'est pas un recadrage mais un nouveau montage ; sur Facebook ce film répète ses trois shorts, dans le même format (il sert celui qui veut l'histoire entière, pas la portée ; aucune règle officielle trouvée sur la diffusion des Reels longs aux non-abonnés) ; Instagram refuse plus de trois minutes. Conseil : un film d'abord, publié après ses shorts, puis comparer. **Fait** : `FilmTall` (composition `TrialFilm916`) : la même timeline et le même son, chaque passage montré comme son short le montre (son clip dans son cadre 9:16, son dessin, son voile), les textes où un short les met, le chapitre en haut à gauche face au nom de la page, le rappel devenu « تابعنا » et le nom de la page (ni cloche ni « Subscribe »), le nom sous la dernière réplique comme dans un short. Presque toutes les scènes des films existaient dans les dessins verticaux ; une seule ajoutée (le moineau du hadith sur la barque, premier film). `film.py` écrit comment chaque image se pose en 9:16 (`portrait`) ; `videos.py` et le workflow `film` : `only: tall`, jamais dans `all`, release brouillon à part (`<files>-9x16-candidate`) pour ne pas toucher aux vidéos validées ; `publish.py --tall` : le texte Facebook, fait du titre et de la description du film. Contrôlé sur 68 images des trois films avant tout rendu. **Trouvé au passage** : le clip du levant (TeeFarm) n'était pas crédité dans le texte du film de Dhul-Qarnayn ; ajouté (ligne calculée). Rendus lancés : Dhul-Qarnayn et le du'a sur GitHub, Moussa et al-Khadir dans la session (il lit un ancien épisode). **« Khidhr le premier »** (propriétaire, le même soir) : son film vertical, rendu en 1 h 17 dans la session (467,5 s, 1080x1920, −16,2 LUFS, 197 Mo), regardé sur ses 52 images de contrôle et quatre en grand (première image, rappel « تابعنا », le moineau pendant le hadith, la dernière réplique et le nom de la page), est envoyé avec son texte Facebook. Pas réécouté : même voix et même nappe que le film validé. **Dhul-Qarnayn et le du'a**, rendus sur GitHub en une heure et demie chacun (le vertical y est plus lent que le 16:9) : 505,1 s et 456,2 s, 1080x1920, −16,2 et −16,3 LUFS ; leurs huit planches regardées, et quatre images en grand (« ﷺ » bien dessiné sur le runner, la formule sur une ligne) ; envoyés avec leur texte Facebook, releases brouillon à part (`qarnayn-9x16-candidate`, `dua-9x16-candidate`), les releases des vidéos validées intactes.

55. **Les films verticaux validés** (propriétaire, 2026-11-12 : « je valide tout », après l'envoi des trois films verticaux et de leurs textes Facebook ; lu comme le montage vertical et ces textes, seules choses qui attendaient son mot). Inscrit : `tall: { validated: … what: [montage, publish] }` dans `film`, `dua`, `qarnayn` ; `publish.py --tall` écrit désormais le texte à côté de ceux du film (`docs/retention/publication-<film>-9x16.md`) et dit s'il est validé. **Puis** : « je n'ai pas trouvé les vidéos et la miniature du film Khidr au format YouTube » : rendus dans la session le 2026-11-11, ils ne sont dans aucune release (le workflow `film` ne prépare pas le premier film, qui lit un ancien épisode) ; renvoyés dans la conversation, avec le conseil de les enregistrer chez lui : la session est éphémère.

56. **Avant la première publication** (propriétaire, 2026-11-12 : « qu'est-ce qu'on peut faire next ? », puis « donne-moi ici les vidéos qui n'existent pas sur GitHub ; tu peux commencer par tes recommandations »). **Avis de la session** : ne rien produire de neuf avant les premières mesures (quinze vidéos validées, aucune mesure sur le modèle). **Fait** : les treize fichiers de Moussa et al-Khadir qui ne sont dans aucune release (film 16:9 et miniature, trois shorts, leurs versions TikTok et couvertures, film vertical et son texte Facebook) renvoyés dans la conversation ; la page du propriétaire montre chaque film vertical avec son texte Facebook (`gallery.py --tall`) ; un calendrier de publication du 13 novembre au 11 décembre et une fiche de mesures, proposés (`docs/retention/calendar.md` : une publication par jour à la même heure, le film YouTube avant son premier short, le film vertical sur Facebook le lendemain du troisième short, la série un vendredi par semaine à partir du 20 novembre parce que le short 1 parle de la prière du vendredi et que chaque short annonce le suivant) ; trois versets candidats pour la suite de la série (`docs/themes.md` : 24:22, 8:32-33, 9:118 ; 80:1-10 écarté, al-Albani jugeant Tirmidhi 3331 « Sahih Isnaad », jugement que la politique refuse). **Sa décision** : « laisse-les comme candidats pour cette série ; je préfère qu'on commence à publier, ensuite on poursuit ». Rien n'est écrit ni enregistré ; le choix se fera avec les premières mesures.

57. **Une deuxième série : « الإعجاز في القرآن »** (propriétaire, 2026-11-12 : son candidat, al-Masad, « Abou Lahab a entendu la sourate ; s'il s'était fait musulman, il démentait le Coran » ; puis « cherche côté scientifique », puis « je veux Abou Lahab et deux scientifiques ; on ne dit pas que la science a prouvé le Coran ; علم الأجنة est un exemple »). **Recherche** : Ibn Kathir dit son argument (« لم يقيض لهما أن يؤمنا… لا ظاهرا ولا باطنا ») ; « il l'a entendue » n'est dans aucune source de la politique ; prophéties vérifiées (Badr 54:45, Rome 30:1-5 : le pari d'Abou Bakr est « Daif », Tirmidhi 3193-3194) ; onze affirmations scientifiques passées aux trois tafsirs et à l'histoire des sciences : deux tiennent (6:125, al-Muyassar ; 51:47), les autres sont lues autrement par nos tafsirs, connues avant 632 ou contestées. **Avis donné** : pas de « preuve » ; l'argument se retourne (Muslim 315, 18:86 de notre film) ; l'embryologie déconseillée, nos trois tafsirs y lisant des étapes de quarante jours que la science contredit. **Sa décision** : Abou Lahab et deux scientifiques ; l'embryologie attend sa réponse. Rien n'est écrit.

58. **« سنريهم آياتنا » : le titre, le style, puis le script** (propriétaire, 2026-11-12 : « ok pour سنريهم آياتنا, fais les images de style », puis « oui je valide ; et fais les 3 : Abou Lahab, 6:125 et l'embryologie »). **Images de style** (51:47, `docs/retention/signs-style-frame.py`, `signs-style-51-47.jpg`) : le schéma de Ptolémée, « ١٩٢٩ » sur le premier champ profond de Webb avec la coupole en silhouette et la source écrite, le verset sur le champ ultra-profond de Hubble ; la frise des dates en bas de chaque image. Les photos de l'ESA sont sous CC BY 4.0, et leurs conditions exigent le crédit sur la vidéo même : il y est écrit. Le numéro d'épisode « · ١ » se lisait « ١٠ » : il est mis dans un anneau. **Style validé** ; ses trois épisodes lus comme Abou Lahab, 6:125 et l'embryologie, 51:47 en réserve (dit). **Script** (`docs/scripts/signs.md`, versets et traduction lus dans l'API de quran.com) : 1:49, 2:05, 1:59 estimés ; aucune parole du Prophète ﷺ ni passage du Coran dit par la voix ; « تبًّا لك » rendu par « دعا عليه » ; pour 6:125, la lecture des anciens (une chose impossible) donnée à côté de celle d'al-Muyassar ; pour l'embryologie, la forme qu'Ibn Kathir donne à la علقة, sans son temps de quarante jours, ce qui est dit au propriétaire. Faits vérifiés sur le web : le Zénith (1875), le Puy de Dôme (1648), la chronique des Han, Aristote (la présure), le stade 11 de Carnegie, Hertig et Rock ; tous à inscrire comme sources scientifiques, un type que le registre n'a pas encore.

59. **Le script de « سنريهم آياتنا » corrigé** (propriétaire, 2026-11-12 : ne pas dire les quarante jours, « le Coran ne les mentionne pas, le tafsir est un effort personnel » ; après la réplique d'honnêteté, toujours « آيات » et « سنريهم آياتنا » ; retirer la lecture des anciens de 6:125). **Avis donné** : les quarante jours viennent de Bukhari 3208, pas d'un tafsir seul ; « سنريهم آياتنا » ne peut pas être dit par la voix de synthèse (des mots du Coran) : le récitateur récite 41:53 jusqu'au premier arrêt « ۗ », le titre s'écrit en même temps. Fait dans `docs/scripts/signs.md` ; la réplique sur la chronique des Han retirée pour la longueur. **Puis** : la réplique d'honnêteté elle-même supprimée à sa demande (avis donné : elle était la marque de confiance de la série ; sans elle, 41:53 suit directement le fait scientifique, et c'est le cadre du Coran lui-même qui parle). Pas encore validé.

60. **Les scripts de « سنريهم آياتنا » validés, et 51:47 ajouté** (propriétaire, 2026-11-12 : « je valide ta recommandation et je valide les scripts ; mais où est le story الكون ثابت ? »). Inscrit : `lahab`, `sky`, `womb` validés (la réplique du miroir, d'après al-Muyassar sur « وفي أنفسهم », remplace « اللي خلقك وإنت تلاتة مللي… », qu'il voulait changer). La session avait mis 51:47 en réserve et l'avait dit ; il est ajouté en deuxième épisode (`universe`, 51:47-49), à valider, avec deux répliques validées qui changent pour lui (l'annonce finale d'Abou Lahab, le compte final de l'embryon). Aucune requête de voix : l'ordre fixe les répliques d'annonce.

61. **Les quatre scripts validés ; les titres** (propriétaire, 2026-11-12 : « je valide l'épisode 2 et les deux répliques, mais il faut challenger les titres car ils attirent »). Inscrit dans `docs/scripts/signs.md`. Titres proposés, deux par épisode, une recommandation chacun ; avis donné : la première image compte plus que le titre dans le fil, le titre compte sur YouTube et sur la grille du profil, et il doit être tenu par la vidéo.

62. **Les titres dans le style qu'il cherche, et les débuts qui les disent** (propriétaire, 2026-11-12 : deux titres validés, « كلمة واحدة كانت هتكذّب القرآن » et « حتى أينشتاين غلط فيها » ; « je cherche ce style » ; « changer les hooks du début avec ce qui est dans le titre »). Titres proposés pour 6:125 et l'embryon, dans ce style ; les premières répliques des quatre épisodes réécrites pour dire le titre, à valider ; dans `universe`, la première image devient l'équation d'Einstein. Avis donné : un titre audacieux doit reposer sur ce que l'épisode dit (al-Muyassar pour 6:125, Ibn Kathir pour l'embryon) ; une même formule sur quatre titres s'use.

63. **Le script de « سنريهم آياتنا » validé en entier** (propriétaire, 2026-11-12 : « je valide les titres et les nouveaux débuts »). Lu comme les deux titres recommandés pour 6:125 et l'embryon et les quatre débuts qui disent les titres. Aucune voix faite.

64. **« سنريهم آياتنا » produit** (propriétaire, 2026-11-12 : « commence les étapes 1 à 3 et fais la voix et les vidéos quand tu termines ; on ne perd rien, on a 10 requêtes par jour »). **Sources** : 13 versets, 2 hadiths, 12 passages de tafsir (proposés, remplis depuis les API) ; onze sources scientifiques et historiques, chacune vérifiée sur les pages qu'elle nomme (`content/sources/science.yaml`). **Récitations** : 111:1-5, 51:47-49, 6:125, 23:12-14, 41:53 ; six frontières de versets enchaînés posées à la main sur les mots de Whisper (111:2 à 111:5, 51:47-48). **Outils** (un sous-agent sur un cahier des charges, relu ligne à ligne, 56 tests) : le type `science`, `upto` (un verset coupé à un signe de pause), le clip de nuit généré, `OVERLAYS` et `LAYOUTS` ; corrigé à la relecture des images : le clip généré avait un rapport de pixels de 1:270 que le compositeur ne lit pas (`setsar=1`). **Style** (`video/src/trial/Signs.tsx`) : regardé sur planches de brouillon puis avec la voix ; corrigés : le chemin d'épines trop pâle, l'équation absente de la première image, les références qui mordaient sur la frise (un segment de l'embryon coupé en deux, ses répliques inchangées), le bas du ciel trop clair. Deux textes anglais raccourcis pour les limites (le titre YouTube de l'embryon : 114 caractères ; une ligne de 128). **Voix** : quatre requêtes (7 de la journée), 74,5 s, 63,3 s, 78,2 s, 67,2 s ; les « !! » de l'alignement sur les années sont de fausses alertes (Whisper écrit « 1917 » en chiffres latins). Durées : 1:54, 1:35, 2:03, 1:59. **Rendu** : workflow `film`, `film: signs`.

65. **« سنريهم آياتنا » livré** (2026-11-13). Rendu par le workflow `film` (`film: signs`, run 18, 29 minutes) : quatre shorts et leurs versions TikTok, release brouillon `signs-candidate`. Contrôlés : 1080x1920, -16,1 à -16,2 LUFS, planches de chaque vidéo (l'équation d'Einstein sur la première image, la sangsue, le chemin d'épines, la signature 41:53, la frise et les références sous les sous-titres), les quatre couvertures, la signature TikTok. Envoyés avec les textes à coller ; page du propriétaire republiée (« vidéos à valider »). Pas écoutés en entier : la voix est celle des prises dont chaque phrase a été retrouvée.

66. **« سنريهم آياتنا » validé** (propriétaire, 2026-11-13 : « je valide tout, garde إذا et la signature »). Lu comme sa réponse aux cinq choses qui attendaient son mot : les vidéos, les textes, les sources, la signature d'Abou Lahab, « إذا ». Inscrit : `validated` dans `lahab`, `universe`, `sky`, `womb` (voix, montage, couverture, textes, ambiance) et dans `signs` (ses textes) ; les 38 sources des épisodes passent à `validated` (13 versets, 2 hadiths, 12 passages de tafsir, 11 sources scientifiques). Textes à coller régénérés (leur ligne d'état), page du propriétaire republiée : tout y est validé. « إذا » reste signalé par `rules.py` (avertissement) : son choix, pour cette réplique.

67. **Les premières publications, et le calendrier revu** (propriétaire, 2026-11-13 : « le calendrier est à revoir, il faut trouver le bon rythme et choisir » ; publiés : le film de Moussa et al-Khadir le 12 au soir sur Facebook et YouTube, le short 1 le 13 au matin sur les quatre plateformes, le film en « Vidéo associée » sur YouTube). **Proposé** (`docs/retention/calendar.md`, deuxième version) : une grille de la semaine (le film le lundi soir, ses trois shorts du mardi au jeudi, « آية وحكايتها » le vendredi, « سنريهم آياتنا » le samedi, le dimanche libre) ; son ordre à lui garde le film la veille de son premier short, pour les trois films ; le film vertical après ses shorts est abandonné ; les shorts à l'heure du premier ; une capture chaque jour de publication, celle de la vidéo d'avant-hier. Le stock tient jusqu'au 12 décembre ; une histoire nouvelle est à faire pour le 30 novembre, à choisir vers le 21 avec les mesures. Le choix plus rapide (un short par jour, stock épuisé le 28 novembre) lui est donné. À préciser par lui : la version du film mise sur Facebook, les deux heures de publication.

68. **La grille validée** (propriétaire, 2026-11-13 : « je valide la grille, le film vertical sur Facebook ; je pense que j'ai besoin de terminer les shorts de Khidr avant de commencer la grille ; d'après toi, quelle est la meilleure heure, matin ou nuit ? »). Inscrit dans `docs/retention/calendar.md` : la grille validée, le film vertical sur Facebook. Les shorts 2 et 3 de Moussa et al-Khadir précédaient déjà la grille (14 et 15 novembre, la grille commence le lundi 16) : dit. **Avis donné sur l'heure** : le soir, vers 20 h heure du Caire, shorts et films ; le public de la page va du Maroc à l'Irak, le matin y tombe pendant le travail ou l'école, un film de sept à huit minutes se regarde le soir ; avec 66 abonnés, presque toutes les vues viennent d'inconnus, et la régularité pèse plus que l'heure exacte. **Sa décision** : « le soir à 20 h heure du Caire, mais mets l'heure de France pour moi » : 19 h heure de France, shorts et films, à partir du short 2 (le 14).

69. **Le calendrier sur sa page** (propriétaire, 2026-11-13 : « ajoute le calendrier sur l'artifact pour qu'il soit facile à consulter »). `tools/trial/gallery.py` le lit dans `docs/retention/calendar.md` (l'heure, la grille, la routine des mesures, chaque ligne datée liée à la carte de sa vidéo par les textes qu'elle nomme ; une date barrée est publiée), et la page marque elle-même la prochaine ligne d'après la date du lecteur ; il passe avant les films. Le film du 12 novembre ajouté au tableau, barré comme le short 1. Corrigé à l'œil : l'arabe dans une ligne française inversait l'ordre (« ١ » avant le guillemet) ; il est isolé (`<bdi>`). Tests : `tests/test_gallery_calendar.py`. Page republiée (`index.html` seul).

70. **La suite, et d'autres séries** (propriétaire, 2026-11-13 : « what's next ? Peux-tu suggérer d'autres types de séries ? »). **Avis donné** : publier, mesurer ; la seule échéance est l'histoire du 30 novembre, les gens de la caverne recommandés (sujet maintenant, script après les premières mesures) ; la grille n'a plus de place pour une troisième série, à choisir maintenant et à lancer quand une place s'ouvre. Cinq séries proposées, accroches vérifiées (quran.ai, hadith-api), dans `docs/themes.md` (« Séries proposées ») : « كلمة من القرآن » recommandée, « سورة اسمها… », « سمعوا الآية… » (plutôt une variante de « آية وحكايتها »), « حكاية حكاها النبي ﷺ », « آية لكل موقف » déconseillée. Rien n'est choisi.

71. **La caverne choisie, « كلمة من القرآن » écrite** (propriétaire, 2026-11-13 : « go with your recommendations »). Lu comme : les gens de la caverne pour le 30 novembre, script après les premières mesures ; « كلمة من القرآن » troisième série, son script pilote écrit maintenant sans voix ; « سمعوا الآية… » variante de « آية وحكايتها », deux séries en réserve, « آية لكل موقف » écartée. **Fait** : la fiche de la caverne dans le modèle (`docs/themes.md` : trois shorts, la fuite, le sommeil, le réveil ; sources et coupes déjà là ; film d'environ 9:10 avec 18:22) ; la fiche et le script pilote de « كلمة من القرآن » (`docs/scripts/kalima.md` : كنود 100:1-8, قطمير 35:13, هلوعا 70:19-23, 1:25 à 1:39 estimés ; sens vérifiés dans al-Muyassar, as-Sa'di et Ibn Kathir par quran.ai ; le mot jamais dit par la voix de synthèse, le récitateur le dit le premier ; mots refusés et dialecte contrôlés). Aucune requête de voix ; script à valider.

72. **Le pilote de « كلمة من القرآن » corrigé** (propriétaire, 2026-11-13 : « l'épisode 2 à réécrire ; pour le tafsir, ne mets pas la référence dans la narration, il suffit de l'écrire comme référence ; que penses-tu ? »). **Avis donné** : d'accord pour le tafsir (c'est déjà la règle, « son nom s'écrit » ; le nom dit coûte du temps et sonne comme un cours), à une condition : la réplique se dit comme une explication (« معناها », « يعني »), jamais comme « le verset dit » ; un savant qui fait partie de l'histoire (Ibn Kathir sans microscope, `womb`) peut encore être nommé. Inscrit comme refus dans `content/wording.yaml` (`tafsir-named-in-narration`, `where: narration` : `rules.py` ne le cherche plus dans les titres et descriptions ; test ajouté) et dans le skill `write-hook` ; les sept répliques validées de « سنريهم آياتنا » qui nomment un tafsir le signalent et restent. **Épisode 2 réécrit** sans raison donnée par lui ; lecture de la session : قطمير seul n'avait pas d'enjeu pour le spectateur, et son exemple (chercher de l'aide chez les gens) frôlait une lecture que le verset ne fait pas. À la place, les trois mots du noyau de datte (فتيل 4:49, نقير 4:124, قطمير 35:13, al-Muyassar), et la promesse « ما تستصغرش أي حاجة تعملها » tenue par un verre d'eau donné sans témoin. Épisode 1 : « معناها » devient « بتوصف » (c'est l'explication d'al-Hasan, pas la seule) ; épisodes 1 et 3 : plus aucun nom de tafsir dit. Durées : 1:37, 2:07, 1:23. À valider.

73. **« نواية بلحة واحدة » remplacé** (propriétaire, 2026-11-13 : « je trouve نواية بلحة واحدة difficile, le reste est good »). Lu comme : l'expression du titre et du début de l'épisode 2 (et de ses deux rappels, dans l'annonce de l'épisode 1 et le résumé de l'épisode 3), pas le mot « النواية » des répliques qui nomment chaque partie. Remplacée par « بلحة واحدة… فيها تلات كلمات من القرآن » ; la ligne qui répétait les « trois choses dans son noyau » retirée (les trois répliques suivantes le disent) : 2:05. « Le reste est good » n'est pas lu comme « je valide le script » : demandé avant toute voix.

74. **« النواة » partout** (propriétaire, 2026-11-13 : « on prend la kalima النواة partout, et نواة البلحة »). Dans le pilote de « كلمة من القرآن », « نواية » devient « النواة » dans les cinq répliques qui le disaient, et le titre et le début de l'épisode 2 disent « نواة البلحة… فيها تلات كلمات من القرآن » (lu ainsi : « نواة البلحة » remplace aussi « بلحة واحدة », comme ses deux rappels dans les épisodes 1 et 3). Inscrit comme refus (`content/wording.yaml`, `nawaya` ; skill `write-hook`). Avis donné : un mot d'arabe standard dans une ligne égyptienne, compris de tout le public de la page (du Maroc à l'Irak), et le mot du tafsir. Durées : 1:37, 2:04, 1:24.

75. **« التمرة » au lieu de « البلحة »** (propriétaire, 2026-11-13 : « et si التمر peut remplacer بلحة, prends-le »). Les quatre « نواة البلحة » du pilote deviennent « نواة التمرة » (le mot d'al-Muyassar) ; le pilote ne dit plus « بلح ». Inscrit comme refus (`content/wording.yaml`, `balah` ; skill `write-hook`). Avis donné : oui ; en Égypte, « بلح » est la datte fraîche et « تمر » la datte sèche, et c'est bien de la datte sèche, avec son noyau, que parle le tafsir.

76. **Le script pilote de « كلمة من القرآن » validé** (propriétaire, 2026-11-13 : « je valide le script »). Seule chose qui attendait son mot : lu comme les répliques des trois épisodes (`kanud`, `stone`, `haluu`) et leurs titres, tels que dans `docs/scripts/kalima.md` ; le nom de la série reste « كلمة من القرآن », proposé par la session, faute d'un autre choix de sa part. Inscrit dans ce document et dans `docs/themes.md` ; `script_validated` s'écrira dans chaque fichier de `content/trial/` quand le script y sera encodé. Aucune voix faite.

77. **« كلمة من القرآن » produit** (propriétaire, 2026-11-13 : « oui, lance la production »). **Sources** : 16 versets (100:1-8, 4:49, 4:124, 35:13, 70:19-23) et 10 passages de tafsir au registre, proposés, remplis depuis quran.com. **Récitations** : 4:49, 4:124, 35:13, 70:19-23 coupés sans alerte ; 100:1-8, récités d'un souffle, en coupes enchaînées posées à la main sur les mots de Whisper. **Fichiers** : `kalima.yaml` et les trois épisodes (`kanud`, `stone`, `haluu`), encodés depuis le script validé, et leurs textes de voix. **Clips** proposés au propriétaire sur une planche 9:16 (Pixabay 26085, désert au lever ; 8451, coucher qui devient nuit ; 16163, orage qui s'ouvre), pas encore approuvés ; ambiances : deux enregistrements validés (vent, campagne la nuit). **Dessins** (`video/src/trial/Kalima.tsx`) : regardés sur planches de brouillon ; corrigés à l'œil : les chevaux (le premier dessin avait une tête d'oiseau et un corps trop mince), le soleil et la lune qui passaient sous le texte du verset, la lampe et la fenêtre derrière la narration, trois points d'or sur la page vide, le noyau resté sous le « ؟ » de la fin. **Voix** : trois requêtes (60,4 s, 55,0 s, 58,1 s). **Alignement** : « التالتة: » placé à la seconde de la phrase suivante, ce qui l'aurait coupé au montage ; la cause, Whisper ayant entendu « قده » pour « قدها » et donné le « ا » manquant au mot suivant ; corrigé dans `tools/audio/align.py` (un mot appartient à la phrase qui a le plus de ses lettres, règle 4 seulement), avec un test. Durées : 1:29, 1:58, 1:19. Textes à coller : `docs/retention/publication-kalima.md`. **Rendu** : workflow `film`, `film: kalima`.

78. **« كلمة من القرآن » livré** (2026-11-13). Rendu par le workflow `film` (`film: kalima`, run 19, 20 minutes) : trois shorts et leurs versions TikTok. Contrôlés : 1080x1920, -16,2 LUFS, 1:29, 1:58, 1:19 ; planches de chaque vidéo (le mot en or sur la première image, les chevaux sans cavalier, le noyau et ses trois parties, le soleil et la lune sous le texte de 35:13, le tapis de prière à « إلا المصلين », « التالتة » à sa place), signature TikTok. Corrigé après le premier rendu : l'étiquette des couvertures, « كلمة من القرآن · ١ », se lisait « ١٠ » en petit (le défaut déjà vu sur « سنريهم آياتنا ») : « (١) » ; couvertures refaites dans la session, le rendu relancé pour la release (run 20 ; les vidéos ne changent pas). Envoyés avec les textes à coller (`docs/retention/publication-kalima.md`) ; ajoutés à sa page (release brouillon `kalima-candidate`). Clips et vidéos à valider.

79. **Un épisode de série ne résume pas la série** (propriétaire, 2026-11-13 : « sur le short 3, la mention des trois mots de la série est mauvaise, on va peut-être ajouter des épisodes ; chaque épisode doit être autonome, avec une mention du prochain si on connaît le prochain mot, comme les shorts 1 et 2, sinon générique, comme تابعنا عشان تعرف الكلمة اللي جاية »). **Avis donné** : d'accord ; un résumé renvoie à des épisodes que l'inconnu n'a pas vus, et ferme une série qui reste ouverte ; la règle « le dernier short résume les parties » du skill `write-hook` vaut pour les shorts d'un film, pas pour une série. Inscrit dans le skill. **Fait** : dans `haluu`, la réplique « كلمة بتعدّ المصايب… وتلاتة في نواة التمرة… » et la pile des mots de la série retirées ; dernière réplique, la sienne : « تابعنا عشان تعرف الكلمة اللي جاية. », sur le « ؟ » du mot suivant (comme `stone`). 1:17 estimé. La prise dit l'ancienne fin : une requête de voix et un nouveau rendu de l'épisode, après sa confirmation. Signalé : la même forme de résumé finit les épisodes validés `hope` (« تلات آيات… ») et `womb` (« أربع آيات… »).

80. **« Je valide », et une quatrième idée de série** (propriétaire, 2026-11-13 : « je valide ; et j'ai une autre idée de série : تدبر القرآن, des versets presque semblables mais différents dans le sens ; un exemple de départ : 6:151 et 17:31 »). Plusieurs choses attendaient son mot (la nouvelle fin de `haluu`, les vidéos, clips, textes et sources de « كلمة من القرآن », la fin de `hope` et `womb`) : sa réponse est demandée avant la requête de voix (règle de CLAUDE.md). La série : trois paires vérifiées dans nos tafsirs (`docs/themes.md`) ; avis donné sur le nom et la place dans la grille.

81. **Une vidéo de « إعجاز عددي » analysée, une série étudiée** (propriétaire, 2026-11-13 : « analyse ce style de montage, utile pour لاحظت الفرق ; et une nouvelle série : الإعجاز العددي في القرآن, حقيقة أو وهم ; do your research »). Quinze égalités de la vidéo recomptées dans le Quranic Arabic Corpus et sur le texte de quran.com : la règle de comptage change de l'une à l'autre, deux ne tiennent pas (`docs/themes.md`). Avis donné : deux épisodes de « سنريهم آياتنا » plutôt qu'une série de plus, et dire aussi ce qui tient.

82. **La nouvelle fin de `haluu` voix et rendu** (propriétaire, 2026-11-13 : « oui, la fin de l'épisode 3, lance la voix »). Une requête (52,6 s, toutes les phrases retrouvées) ; rendu des trois épisodes (workflow `film`, run 21 : un rendu d'un seul short aurait remplacé la release brouillon par lui seul ; les épisodes 1 et 2 ne changent pas) ; contrôlé : 1080x1920, -16,3 LUFS, 1:16, la fin « تابعنا عشان تعرف الكلمة اللي جاية. » sur le « ؟ », plus de pile de mots. Envoyé ; release `kalima-candidate` refaite ; page republiée (`video/out/kalima/ci-2/`). **Puis** : « le calcul n'est pas correct : j'ai cherché شهر sur quran.ksu.edu.sa et trouvé 17 ». Vérifié : 17 est le nombre de **versets** où le mot apparaît (les 17 de sa capture, un par un) ; ils portent 21 **mots** du lemme (12 au singulier, 2 au duel, 7 au pluriel) : le même mot donne 17, 21 ou 12 selon ce qu'on compte, ce qui est le propos même de la série.

83. **« كلمة من القرآن » validé** (propriétaire, 2026-11-13 : « je valide tout pour كلمة من القرآن »). Lu comme : les trois vidéos (voix, montage, couvertures, ambiances, clips), leurs textes à coller et leurs 26 sources (16 versets, 10 passages de tafsir), puisque tout cela attendait son mot et que la phrase nomme la série. Inscrit : `validated` des trois épisodes (`voice, montage, cover, publish, ambience`) et de `kalima.yaml` (`publish`), les sources en `validated`. Corrigé en passant : `publish.py` écrivait pour les trois séries (`ayah`, `signs`, `kalima`) que l'ambiance n'était « pas encore validée », parce qu'il comptait aussi le fichier de la série, qui n'a pas d'ambiance ; seuls les épisodes comptent désormais, et les trois textes sont réécrits. **Il demande aussi** si la vidéo de « إعجاز عددي » a bien été analysée, propose une accroche qui « prouve » d'abord le إعجاز عددي avant de le réfuter, et veut reprendre ce style de montage ailleurs : avis donné dans la conversation (l'accroche oui, si l'affirmation est montrée comme une affirmation dès la première image ; le style pour les épisodes d'analyse, en une version à nous).

84. **Les épisodes de comptage, et le style compteur** (propriétaire, 2026-11-13 : « oui, je valide tes recommandations, et enregistre ce style comme option à utiliser si ça fonctionne, pour une série ou dans une partie ; et commence le design de ta proposition »). Lu comme : les épisodes de comptage dans « سنريهم آياتنا », l'affirmation montrée comme une affirmation dès la première image, les exemples politiques laissés, le style repris en version à nous ; la question des auteurs contemporains n'avait pas de recommandation, elle reste à son mot (avis donné : non). **Inscrit** : le style dans `docs/model.md` (une option, pas encore construite dans Remotion), la règle de l'accroche dans le skill `write-hook`, les décisions et le plan de l'épisode 5 dans `docs/themes.md`. **Images de style** : cinq images 9:16 de « يوم ٣٦٥ » (`docs/retention/count-style-frame.py`, `count-style-yawm.jpg`), chaque nombre compté par le script sur le Quranic Arabic Corpus (475, 445, 375, 365 ; 437 versets allumés, 341 après les règles ; الدنيا et الآخرة 115), le verset 10:5 lu depuis quran.com ; `style-frame-shot.js` attend désormais qu'une page qui dessine par script ait fini.

85. **Les comptes en chiffres « 365 »** (propriétaire, 2026-11-13 : « utilise les nombres 365 et non pas ٣٦٥ »). Lu comme valant pour le style compteur : le nombre en particules, la bande des règles, les répliques et les légendes ; le badge de la série et la référence d'un verset gardent ceux de « سنريهم آياتنا », et les autres séries ne changent pas sans son mot. Inscrit dans `docs/model.md` ; images refaites.

86. **Le script de l'épisode 5, « بيقولوا 365… عدّيتها بنفسي »** (propriétaire, 2026-11-13 : « je valide les images, écris le script de l'épisode 5, et pour les auteurs, non »). Inscrit : images de style validées ; aucun auteur contemporain à l'écran. Script (`docs/scripts/signs.md`, `days`) : 14 répliques, 17:88 et la signature 41:53, 1:53 estimées dont 0:33 récitées. **Retiré du plan montré avec les images** : 10:5 et l'année lunaire (27,7 s : l'épisode passait 2:20) ; 17:36 gardé pour un épisode 6 éventuel. Tafsirs lus avant d'écrire : al-Muyassar et as-Sa'di sur 17:88 (et 10:5, 17:36). Points soumis : la voix dit trois formes comptées ; les chiffres « 365 » dans la voix ; la fin de `womb`, qui résume la série, à changer maintenant que l'épisode suivant est connu. Aucune voix faite.

87. **Le script de l'épisode 5 refait** (propriétaire, 2026-11-13 : « 1. choisis la meilleure d'après toi ; 2. on vérifie, si ça ne marche pas on le refait, on a le temps, on publiera peut-être en 2027, on a du contenu ; 3. oui ; et améliore la fin pour dire par exemple القرآن مليان معجزات… فمتدورش على معجزات مش صحيحة ; utilise les arguments forts des textes que j'ai envoyés ; l'objectif : que celui qui voit la vidéo comprenne que nous défendons le Coran et que le إعجاز عددي fait douter du Coran ; et je pense qu'il y a un verset sur ceux qui disent sur Allah une chose fausse »). **Décidé par la session** (point 1) : les formes retirées s'écrivent sur la bande, la voix ne les dit pas. **Point 2** : les chiffres « 365 » se vérifient sur la prise. **Point 3** : la fin de `womb` annoncera l'épisode 5 ; voix et rendu avec lui ; si l'épisode 5 ne suit pas `womb` de près, l'annonce devient générique (le calendrier le met au 19 décembre). **Deuxième version** (2:07, 0:46 récitées) : ajoutés, la page de chiffres que « tout le monde peut écrire » (le texte d'islamqa), le nombre faux qui fait douter du Coran, Rashad Khalifa qui a fini par dire que 9:128-129 n'étaient pas du Coran (Wikipedia, d'après Haddad et Smith 1993), **2:169** et le sens qu'en donne as-Sa'di (dire que Dieu a fait une chose pour telle raison sans preuve, c'est dire sur Dieu sans savoir), sa phrase « القرآن مليان معجزات حقيقية… فمتدورش على معجزات مش صحيحة ». Le verset auquel il pensait : 7:33 (27,4 s, l'énumération des grands interdits), 2:169 (la même phrase, 12,7 s) ou 10:68 ; 2:169 choisi, 17:36 en réserve si c'est trop dur. Points soumis : la dureté de 2:169, le nom de Khalifa écrit à l'écran.

88. **2:169 gardé, la réplique plus directe** (propriétaire, 2026-11-13 : « on peut laisser إنت بتطيع الشيطان, وحتى من غير قصد ; 2. à toi de décider ; selon toi, est-ce qu'on va créer d'autres épisodes comme celui-là avec d'autres mots ? »). La réplique devient « فلو نشرت رقم زي ده من غير دليل… تبقى ماشي في طريق الشيطان… حتى من غير ما تقصد. » : au conditionnel, avec « طريق », le mot d'as-Sa'di sur 2:169 (« أكبر طرق الشيطان »), plutôt que « بتطيع » ; dit au propriétaire, qui peut reprendre ses mots. Le nom de Khalifa : écrit à l'écran (décision de la session : un fait sans nom ne se vérifie pas). 2:10 estimées. Sur d'autres épisodes de comptage : avis donné dans la conversation.

89. **Plusieurs affirmations, une seule conclusion, et deux comptes corrigés** (propriétaire, 2026-11-13 : « 1. je valide ta modif, ta façon est meilleure ; 2. je confirme ; 3. pas d'autre épisode, mais on peut citer plus d'exemples, يوم, شهر…, la conclusion sera unique, et on peut jouer sur le graphique et le montage attirant dès le début ; que penses-tu ? »). Inscrit : la réplique « فلو نشرت… طريق الشيطان… » validée, le nom de Khalifa écrit à l'écran. **Avis donné** : oui, et c'est plus fort qu'un seul exemple : la preuve est que chaque nombre a sa règle. **Recompté par le script**, huit affirmations sous trois règles fixes (toutes les formes, le singulier, la racine) : sauf يوم, chacune tient sous une règle, mais pas la même ; une seule règle, et la plupart tombent. **Deux comptes de l'entrée 81 étaient faux** : رجل et امرأة font 24 et 24 au singulier (le premier compte avait pris امْرُؤ, « un homme ») ; قل et قالوا font 332 et 332 par la forme grammaticale (le premier, fait sur le texte, donnait 333 et 329) ; `docs/themes.md` corrigé, dit au propriétaire. Troisième version du script (2:22, 16 répliques), deux images nouvelles (la pile de cartes, le tableau des règles : `docs/retention/count-style-yawm-board.jpg`).

90. **L'épisode 5 validé et produit** (propriétaire, 2026-11-13 : « ajoute شوف العلماء بيقولوا إيه ou similaire ; ajoute كلمة avant يوم dans la première réplique et la première image ; je valide le reste et tu peux créer la vidéo »). Inscrit : `script_validated` de `days`, ses deux ajouts (« بيقولوا كلمة «يوم»… », « قبل ما تنشر رقم عن القرآن… عِدّه… وشوف العلما بيقولوا إيه. » ; « العلما », comme on le dit) ; les deux-points après « بيقولوا » retirés, sans quoi la première image ne montrait que ce mot. **Fait** : sources proposées (17:88, 2:169, al-Muyassar sur les deux, as-Sa'di sur 2:169 ; trois sources `science` : les comptes du corpus et Rashad Khalifa) ; coupes de 17:88 et 2:169 sans alerte ; `tools/trial/count.py` et ses tests ; `video/src/trial/Count.tsx` (le style compteur, regardé sur des images fixes, trois défauts corrigés : les étiquettes des cartes, la colonne des mots du tableau, le retrait des deux versets trop petit) ; deux requêtes de voix (`days`, 2:19, toutes les phrases retrouvées ; les nombres dits en arabe : « ربعمية خمسة وسبعين » ; `womb` et sa nouvelle fin, 2:03) ; rendu de toute la série par le workflow `film`. La fin de `womb` : voix et montage redeviennent à valider.

91. **La série des versets presque pareils, reprise** (propriétaire, 2026-11-13 : « nous sommes concentrés sur cet épisode et nous avons oublié ma proposition initiale des versets similaires mais différents dans le sens »). Il a raison : la fiche était écrite (2026-11-13, avis : attendre les mesures) et n'avait plus bougé. Troisième paire cherchée dans nos tafsirs (sept candidates, une retenue : 4:135 / 5:8, as-Sa'di) ; pilote de trois épisodes proposé avec ses durées de récitation (`docs/themes.md`) ; le style compteur proposé pour son image.

92. **« لاحظت الفرق؟ » : images de style et script pilote** (propriétaire, 2026-11-13 : « oui, commencer »). Lu comme : les trois paires proposées, le nom, les images de style et le script maintenant, sans voix ; dit au propriétaire. **Images de style** (`docs/retention/farq-style-frame.py`, `farq-style.jpg`) : quatre images 9:16 dans le style compteur, les deux versets l'un sous l'autre, ce qui diffère trouvé par le script (les mots comparés sans voyelles), une flèche de chaque mot à sa nouvelle place ; trois défauts corrigés à l'œil (les flèches sur les mots, les cartes qui se touchaient, l'ordre inversé de 4:135 / 5:8 mal repéré par la comparaison : une fonction pour les mots déplacés). **Script** (`docs/scripts/farq.md`) : `rizq` (6:151 / 17:31, Ibn Kathir), `adab` (18:79 / 18:82, as-Sa'di ; 18:81 laissé : aucun de nos tafsirs n'explique « فأردنا », et c'est le verset du garçon tué), `qist` (4:135 / 5:8, as-Sa'di) ; 1:29, 1:38, 1:28 estimées ; les mots du Coran qui changent ne sont jamais dits par la voix.

93. **L'épisode 5 et la fin de `womb` livrés** (2026-11-13). Rendu par le workflow `film` (run 22, `only: all`, 29 minutes) ; release brouillon `signs-candidate` refaite avec les cinq épisodes. Contrôlés : `days` 2:19 et `womb` 2:03, 1080x1920, -16,1 LUFS, planches (la pile de cartes sur la première image, la grille et la bande des règles, le tableau et son balayage, la page de chiffres, la page blanche, le 365 qui s'effrite, les deux versets d'at-Tawba retirés puis rendus, la signature ; la nouvelle fin de `womb`) ; couverture lisible. Envoyés avec la couverture ; page du propriétaire republiée (`video/out/signs/ci-2/` de la session : les épisodes 1 à 3 y sont ceux de `ci-1`, validés). À valider par lui : la vidéo, la voix, les textes et les huit sources de `days` ; la voix et le montage de `womb`.

94. **Les épisodes 4 et 5 validés ; le script de « لاحظت الفرق؟ » validé ; sa production lancée** (propriétaire, 2026-11-13 : « je valide l'épisode 4 et 5, et je valide le script, et je veux que tu commences les images de style et le rendu, et essaie de créer un montage animé, surtout qu'on affiche les ayat face à face avant le tafsir »). Inscrit : `womb` (la nouvelle voix et le nouveau montage) et `days` (lu comme l'épisode tel que livré : voix, montage, couverture, ambiance, textes, et ses huit sources passées à `validated`) ; `docs/scripts/farq.md` validé, seul script qui attendait ce mot. **Production** : sources au registre (17:31, 6:151, 4:135, 5:8 ; Ibn Kathir sur 6:151 et 17:31 ; as-Sa'di sur 18:82, 4:135, 5:8 ; 18:79 et 18:82 y étaient), coupes sans alerte ; `tools/trial/farq.py` écrit `video/src/trial/farqData.ts` (les versets face à face, leurs mots lus dans le registre, ce qui diffère trouvé par comparaison) ; `farq.yaml`, `rizq`, `adab`, `qist` et leurs textes de voix ; trois requêtes de voix.

95. **« لاحظت الفرق؟ » dessiné, voix faites, rendu lancé** (2026-11-14). Trois prises (1:34, 1:40, 1:35 une fois préparées, toutes les phrases retrouvées). `video/src/trial/Farq.tsx` : les deux versets face à face sur la première image ; pendant la récitation du second, le premier lui fait face ; avant le sens, les deux morceaux courts face à face, les mots qui ont changé de place voyagent d'un verset à l'autre et laissent leur trace (sa demande : « un montage animé, surtout les ayat face à face avant le tafsir ») ; puis le sens de chacun sous lui, en vert, dans nos mots (jamais un mot du verset) ; un berceau vide, une barque, un mur et son coffre, une lampe, une balance, personne. Regardés sur des images fixes : trois défauts corrigés (la référence sur les mots, les flèches sur les étiquettes de sens, le texte des cartes trop petit). Couvertures lisibles. Rendu par le workflow `film` (`film: farq`).

96. **« لاحظت الفرق؟ » livré** (2026-11-14). Premier rendu (workflow `film`, run 23) contrôlé : un défaut dans `adab` (une réplique de sept phrases, une par ligne, descendait sur le cadre du premier verset, à 1:13 et vers 0:08) ; la narration reçoit plus de hauteur, cartes et cadres plus bas ; regardé sur des images fixes, puis second rendu (run 24, 14 minutes), contrôlé : 1080x1920, -16,1 à -16,3 LUFS, 1:34, 1:40, 1:35, plus de chevauchement. Envoyés avec les couvertures et `docs/retention/publication-farq.md` ; release brouillon `farq-candidate` ; page du propriétaire republiée (la série, et les épisodes 4 et 5 de « سنريهم آياتنا » marqués validés ; `video/out/farq/ci-2/` de la session). À valider par lui : les vidéos, les textes et les neuf sources nouvelles.

97. **« لاحظت الفرق؟ » dans le calendrier ; les hashtags refaits** (propriétaire, 2026-11-14 : « il faut le mettre quand on termine les séries déjà planifiées, et mieux de lancer ça un vendredi ; et je veux améliorer les hashtags sur tout ce qui n'est pas publié »). **Calendrier** : les vendredis 18 et 25 décembre et 1er janvier, après le quatrième « آية وحكايتها » (11 décembre) ; si cette série continue, le vendredi est à partager (à décider avec les mesures). **Hashtags** (`content/publish.yaml`, `model_hashtags` ; `tools/trial/publish.py`) : peu, le plus précis d'abord ; chaque short a les siens (`publish.hashtags` : son sujet, « #الرزق », « #سيدنا_أيوب »…), puis « #القرآن_الكريم », le premier de son film ou de sa série, « #Quran », les autres ; Facebook 3, Instagram 5, TikTok 5, YouTube 5 (les trois premiers s'affichent au-dessus du titre) ; plus de « #QuranWordsDaily » ni du récitateur (personne ne les cherche, le nom de la page est sur chaque image et dans chaque légende). D'après ce que disent les plateformes et les guides en 2026 : plafond de cinq annoncé par Instagram en décembre 2025 (non confirmé par son centre d'aide), trois à cinq recommandés partout, YouTube qui ignore tout au-delà de quinze. « سنريهم آياتنا » ne prend pas « #الإعجاز_العلمي » (la série ne dit jamais que la science prouve le Coran) ; l'épisode 5 prend « #الإعجاز_العددي », le mot que cherchent ceux à qui il s'adresse. Les textes à coller des sept fichiers et des trois films verticaux sont refaits ; ceux de vidéos déjà publiées ne servent plus. Les hashtags sont à valider par lui.

98. **Les hashtags validés** (propriétaire, 2026-11-14 : « oui, je valide les hashtags »). Inscrit dans les fichiers du modèle (le commentaire de chaque `hashtags`) ; les textes à coller refaits la veille restent validés là où ils l'étaient, leurs hashtags compris.

99. **« لاحظت الفرق؟ » validé** (propriétaire, 2026-11-14 : « je valide tout pour لاحظت الفرق ; mais on est loin du style du montage de la vidéo [de « إعجاز عددي »] ; je ne demande pas de modifier les vidéos, je les valide comme elles sont, mais j'aimerais explorer une série qui utilise ce type de montage ; que penses-tu ? »). Inscrit : `validated` des trois épisodes (voix, montage, couverture, ambiance, textes) et de `farq.yaml` (textes) ; ses neuf sources passées à `validated`. Avis donné sur une série dans ce montage : dans la conversation et `docs/themes.md`.

100. **« خريطة كلمة » : un pilote sans voix** (propriétaire, 2026-11-14 : « let's create a pilote et on discute après »). Lu comme : un épisode, écrit et rendu par la session, jugé par lui sur la vidéo, sans script validé avant et sans requête de voix (il n'y en a aucune). `qalb`, le mot « قلب » : `tools/trial/wordmap.py` (le lemme dans le Quranic Arabic Corpus : 132 fois, 124 versets, 112 / 19 / 1 par forme, at-Tawba 13, al-Baqara 11, al-Ahzab 10, la première fois 2:7, la dernière 83:14 ; `video/src/trial/mapData.ts`) ; `content/trial/map.yaml`, `qalb.yaml` ; sept sources proposées (2:7, 83:14, 13:28, al-Muyassar sur chacun, le compte) ; coupe de 83:14 réglée à la main sur l'enveloppe (la fin automatique tombait sur un son ; Whisper y entend tous les mots) ; `hold` dans `prepare.py` (une réplique sans voix reste le temps d'être lue) ; `video/src/trial/WordMap.tsx` (la grille et les particules de `Count.tsx` ; les mêmes points regroupés en barres par forme puis par sourate ; la première et la dernière fois entourées puis cadenassées ; 13:28 au repos). Regardé sur quinze images fixes : deux défauts corrigés (les points des autres sourates restés en fantôme, le 132 encore en nuage sur la première image). `publish.py` : la ligne de la voix IA retirée pour une série sans voix. Rendu dans la session (paquet fait d'un dossier public réduit : le disque n'avait plus la place de copier `video/public`), 1:13, 1080x1920, et sa version TikTok ; contrôlés sur leurs planches. Couverture corrigée (elle se dessine à 2 s, où le 132 s'effritait déjà : il ne s'effrite plus que dans la scène de la grille ; les images de la vidéo n'en changent pas). **Le son** : les versets à -16 LUFS, les textes avec la seule ambiance à -30 (-18,5 sur toute la vidéo) ; la session recommande vers -24 pour une série sans voix, à son oreille. Envoyés (`video/out/map/` de la session) avec les textes à coller proposés, pour en discuter ; rien n'est validé, rien n'est sur sa page. Mots suivants proposés d'après leurs comptes : « نور » (43 fois, le plus dans an-Nur), « صدر » (la dernière fois en 114:5), « ليل » ; « رحمة » (114 fois) écarté : il appellerait l'égalité avec les 114 sourates que la série refuse.

101. **« خريطة كلمة », deuxième version : un début muet à suspense, des effets sonores, puis la voix** (propriétaire, 2026-11-14 : « il manque des effets sonores, par exemple sur le compteur ; je pense qu'il vaut mieux ne pas afficher le nombre directement mais créer un suspense pour que les spectateurs restent au début ; pour la fin c'est bien ; j'ai pensé à mélanger les deux styles : le début rapide animé, puis on ajoute la voix, et on finit par une leçon comme dans le pilote, ذكر ربنا بيريح القلوب »). Lu comme : le début muet (le texte à l'écran), la suite dite par la voix D, la même fin, et une leçon de plus ; dit au propriétaire. **Outils** : `silent: true` (une réplique écrite, jamais dite, hors du texte de la voix ; `prepare.py`, `rules.py`, `script.py`) ; `tools/trial/sfx.py` et `sfx:` (des tics, un choc, un souffle, des clics, faits par le code, aucun son musical, jamais sous un verset : l'outil refuse). **Image** : la question sur la première image, la grille balayée de plus en plus vite, chaque verset trouvé allumé au son d'un tic, le compteur qui monte, le 132 qui tombe avec un choc et une onde ; la couverture montre la grille à moitié balayée (le nombre n'y est pas). **Script** (`docs/scripts/map.md`) : onze répliques pour la voix (une requête), d'après al-Muyassar sur 2:7, 83:14 et 13:28 ; la raison de la dernière fois (« ذنوب كتير… غطّت قلوبهم ») ne parle que d'eux, comme le tafsir ; un exemple de vie ; sa phrase en dernière leçon. Brouillon 1:28 contrôlé sur ses planches : les effets d'abord trop faibles (le balayage à -34 LUFS), remontés et le tic refait plus plein ; le son seul refait par Remotion et remis sur les mêmes images (le balayage -29, le choc -20, le reste du début -25 ; les versets -16). Envoyé avec le script ; à valider avant toute voix.

102. **« خريطة كلمة » : le script de l'épisode 1 validé ; trois épisodes** (propriétaire, 2026-11-14 : « c'est mieux comme ça, et je veux 3 épisodes, et je valide tout »). Lu comme : le script v2 de `qalb` tel qu'envoyé, sans le hadith du الران proposé en option (« mieux comme ça »), et le début du brouillon avec ses sons ; ni la vidéo finale, ni les textes, ni les sources ; dit au propriétaire. Inscrit (`script_validated`). **Voix** : une requête (toutes les phrases retrouvées ; « الكلمة الجاية » entendue « الكلمة جاية » par Whisper, l'article fondu à l'égyptienne, à son oreille). **Un défaut trouvé** : les tics du compteur prenaient le nombre de versets du mot pour celui de la grille ; presque tous tombaient après le balayage et étaient coupés (le brouillon v2 envoyé n'en avait que quelques-uns, au début) ; corrigé, testé (`tests/test_sfx.py`), le rendu de l'épisode 1 lancé avec le défaut arrêté. Les sons et les dessins se calent désormais sur une phrase (`sfx: [[lock, "phrase 2"]]`, `phrase` des dessins). **Épisodes 2 et 3** choisis par la session parmi les mots proposés : « نور » (43 fois, 33 versets ; la sourate où il revient le plus porte son nom ; la première fois, 2:17, une lumière qui s'éteint, d'après al-Muyassar ; 24:35 jusqu'au premier arrêt ; « النور من ربنا… اطلبه منه ») et « صدر » (44 fois, 41 versets ; 3:29 jusqu'au premier arrêt, ce qu'on cache, Dieu le sait ; 114:5, dans la dernière sourate ; le du'a de Moussa, 20:25-28, récité, jamais dit par la voix) ; « ليل » laissé (93:2 et la série « آية وحكايتها » ont déjà la nuit de ad-Duha). Douze sources nouvelles proposées ; coupes : 114:5 et 20:26-27 réglées à la main (As-Sayegh enchaîne sans pause). `WordMap.tsx` devient une fabrique pour les trois mots. Scripts (`docs/scripts/map.md` : 1:23 et 1:26 estimés) et images fixes envoyés ; aucune voix avant son mot.

103. **« خريطة كلمة » : les trois épisodes livrés ; l'épisode 1 validé** (2026-11-14). « Je valide le script de nur et sadr » : inscrit ; deux requêtes de voix (toutes les phrases retrouvées ; à écouter : « زي أوضة ضلمة » entendu « زي قودة ظلمة », « شر وشك » entendu « شره وشمسانه »). L'épisode 1 rendu seul (run 26, les tics corrigés) et envoyé : 1:32, -16,7 LUFS, le balayage à -25 LUFS au lieu de -34. Puis la série (run 27, 14 minutes ; release brouillon `map-candidate`) : 1:32, 1:23, 1:28, -16,7, -16,3, -16,5 LUFS ; les versions TikTok signées `@quran.words.daily` ; contrôlées sur leurs planches (l'anneau de 2:17 qui s'éteint sur « انطفت », les deux anneaux de `sadr`, le du'a de Moussa sur la grille). **« Je valide tout »**, arrivé quand seul l'épisode 1 était envoyé : lu comme l'épisode 1 tel qu'il l'a vu (voix, montage, sons, ambiance) et ses sept sources, passées à `validated` ; ni les couvertures ni les textes, pas encore envoyés ; dit au propriétaire. Envoyés ensuite : les épisodes 2 et 3, les trois versions TikTok, les trois couvertures (la question sur la grille à moitié balayée, sans le nombre ; elles se ressemblent, signalé), les textes (`docs/retention/publication-map.md`, la voix IA déclarée) ; la série ajoutée à sa page (« vidéos à valider »), `video/out/map/ci-2/` de la session.

104. **« خريطة كلمة » validée** (propriétaire, 2026-11-14 : « je valide tout », après l'envoi des épisodes 2 et 3, des versions TikTok, des couvertures et des textes). Lu comme tout ce qui attendait son mot : les épisodes 2 et 3 tels que livrés (voix, montage, ambiance, sons), les trois couvertures telles qu'envoyées (le mot écrit en grand, proposé en option, n'est pas retenu), les textes à coller de la série ; les quinze sources des épisodes 2 et 3 passées à `validated`. Inscrit (`validated` de `qalb`, `nur`, `sadr` et `map.yaml`) ; textes refaits (`publication-map.md`, « validés ») ; page republiée (la série « vidéos validées »). Pas encore au calendrier : proposition faite dans la conversation.

105. **« كلمة من القرآن » et « خريطة كلمة » au calendrier ; `main` mis à jour** (propriétaire, 2026-11-14 : « oui, fais ça, et je pense que c'est le temps de merger vers main ? »). **Calendrier** (`docs/retention/calendar.md`) : la proposition de la session, acceptée : « كلمة من القرآن » les lundi 7, mardi 8 et mercredi 9 décembre, « خريطة كلمة » les lundi 14, mardi 15 et mercredi 16 décembre, les semaines où aucun film n'est encore prévu ; page republiée. **`main`** : avis donné, oui : une session nouvelle part de la branche par défaut, et `main` n'avait rien depuis le 2026-11-11 (185 commits de retard : le modèle, ses outils, ses skills, ce fichier) ; `main` était un ancêtre de la branche, rien à résoudre ; un push sur `main` ne lance que `validate`. Fusion par la pull request #30 (comme #28 et #29) : `validate` vert (`content` et `video`), puis fusionnée ; la branche de la session repart de `main`.

106. **Meta One : non, la règle « zéro dépense » tient** (propriétaire, 2026-11-14, sur une page d'aide de Meta : « peux-tu vérifier si notre page est éligible à Meta One ? », puis « non, la règle zéro dépense est toujours d'actualité »). Ce qu'on en sait (pages de Meta) : un abonnement payant lancé en septembre 2026, le badge vérifié dans les formules pour créateurs et entreprises (à partir de 14,99 $ par mois), sous réserve d'une vérification faite par Meta ; une Page ou un compte professionnel peut le porter ; l'éligibilité se voit compte par compte dans l'application. Avis donné : ne pas souscrire (contraire à la règle, aucun gain de portée démontré, aucune mesure encore) ; à reconsidérer seulement si la page était usurpée. Décision : pas d'abonnement.

107. **`#آية_وحكايتها` ; les textes en quatre cartes** (propriétaire, 2026-11-15). Sur la question « ajouter un hashtag au nom de la série ? » : avis donné, c'était déjà fait pour quatre séries sur cinq (le nom en 3e position, donc aussi dans les trois de Facebook) ; il manquait à « آية وحكايتها » ; un tel hashtag sert à naviguer, pas à être trouvé ; pas de hashtag de série pour les films ; une playlist YouTube par série fait mieux. **« Oui, je valide #آية_وحكايتها »** : à la place de `#أسباب_النزول` (`content/trial/ayah.yaml`). **« Enlève Quoted, Narration, Footage de la description et ajoute une carte séparée : je veux titre, description, crédits, hashtags, donc 4 cartes pour chaque vidéo »** : `tools/trial/publish.py` écrit, pour chaque vidéo et chaque plateforme, quatre textes (`Titre`, `Description`, `Crédits` : les sources citées, le clip, l'ambiance ; `Hashtags`), chacun avec son bouton « Copier » sur sa page ; les limites de longueur se comptent sur les quatre ensemble (ils finissent dans la même légende). **Une ligne gardée dans la description** : celle qui déclare la voix IA, sans son étiquette « Narration: » (règle « Voix déclarée » de CLAUDE.md : dans chaque description) ; dit au propriétaire, qui confirme (« ok, garde la ligne IA dans la description »). Les textes des huit films et séries et des trois films verticaux refaits (mêmes mots, autrement rangés) ; page republiée.

108. **« سؤال صعب » : une série née d'une vidéo analysée ; sa préparation** (propriétaire, 2026-11-15). Une vidéo Facebook analysée (son seul : transcription, débit, niveau, voix ; ses deux versets confrontés à nos tafsirs : la réponse qu'elle donne est juste, mais elle saute la meilleure, dans le sens du verset lui-même). « J'ai une proposition : on démarre par لحظة متمشيش ركّز في الآية دي, puis la narration, puis ta recommandation ; dis-moi ton avis ; ensuite cherche des candidats pour 3 épisodes par série » : avis donné (oui, sans « متمشيش » ; le verset avant 2 s) ; six candidats cherchés dans nos tafsirs, trois proposés (20:124 + 6:44 ; 16:97 + 29:2 ; 15:49 → 15:50), trois écartés, deux en réserve ; le nom « سؤال صعب ». « Je valide tes recommandations ; commence la préparation et choisis le meilleur montage » : six versets, sept passages de tafsir (al-Muyassar, Ibn Kathir) et Muslim 1054 au registre (proposés) ; six coupes sans alerte ; trois épisodes écrits (`content/trial/sual.yaml`, `dank`, `tayyiba`, `ghafur`), les règles passées (deux défauts corrigés : quatre mots de 39:53 dans une réplique de sens, « لحظة… » seul sur la première image) ; le montage choisi (`video/src/trial/Sual.tsx`, `tools/trial/sual.py` : les deux versets face à face depuis le registre) ; trois clips cherchés et regardés en entier (Pixabay 296958, 11722, 30850 : personne, aucun texte), à montrer au propriétaire ; images fixes regardées (quatre défauts corrigés : couverture vide, loupe qui cachait la maison, portes illisibles, « بكرة » écrasé). Script, montage et clips envoyés ; aucune voix avant son mot.

109. **« سؤال صعب » livré** (2026-11-15). « Je valide le script, les clips et le montage » : inscrit (`script_validated` des trois épisodes ; leurs clips approuvés). Trois requêtes de voix, toutes les phrases retrouvées (à écouter : « قلق وحيرة », épisode 1, entendu « ألأ وحينة »). Rendu par le workflow `film` (run 43664207279, release brouillon `sual-candidate`) : 1:52, 1:30, 0:55 ; -16,0, -16,3, -16,2 LUFS ; les versions TikTok signées `@quran.words.daily` ; contrôlés sur leurs planches (la pause qui devient lecture, la carte de la question et ses dessins, la maison et le nœud sous la loupe, la fenêtre et la lampe, les deux versets face à face, les portes, la copie, « بكرة », l'aube à la fin du troisième) ; couvertures lisibles (la pause et la question). Envoyés avec les textes (`docs/retention/publication-sual.md`) ; la série ajoutée à sa page (`video/out/sual/ci-1/` de la session). À valider par lui : les vidéos, les couvertures, les textes et les quatorze sources.

110. **« سؤال صعب » validé** (propriétaire, 2026-11-15 : « je valide tout pour سؤال صعب »). Inscrit : `validated` des trois épisodes (voix, montage, couverture, ambiance, textes) et de `sual.yaml` (textes) ; ses quatorze sources passées à `validated` (six versets, sept passages de tafsir, Muslim 1054). Textes refaits (« validés ») ; page republiée. Au calendrier les lundi 21, mardi 22 et mercredi 23 décembre (sa décision, « oui, inscris-les », sur la proposition de la session : chaque épisode annonce le suivant) ; page republiée.

111. **« آية وحكايتها » 4 : 24:22** (propriétaire, 2026-11-15 : « choisis le verset pour آية وحكايتها 4 »). Choisi par la session parmi les trois candidats de la fiche (`docs/themes.md`), avant toute mesure de la série : 24:22 (Abou Bakr jure de ne plus rien donner à Mistah ; le verset descend ; « بلى والله إني أحب أن يغفر الله لي » : Bukhari 4750, relu dans hadith-api). Raisons : 28 s de récitation, un gain quotidien, la suite du short 3 (le pardon de Dieu, puis le nôtre). À tenir : l'accusation n'est ni nommée ni racontée ; les commentaires sont à surveiller ; l'exemple ne dit pas de revenir vers qui continue de nuire. La fin du short 3 reste telle quelle. Calendrier : vendredi 11 décembre.

112. **« آية وحكايتها » 4 : le script** (propriétaire, 2026-11-15 : « oui, commence le script »). Sources proposées : 24:22, Bukhari 4750 (relu dans hadith-api), al-Muyassar et as-Sa'di sur 24:22. Récitation coupée (Tawfiq As-Sayegh, 28,3 s, tous les mots retrouvés). Script de 18 répliques (`content/trial/forgive.yaml`, `docs/scripts/ayah.md` : 1:59 estimée ; les trois premiers shorts, 1:43 à 1:52 estimés, sont sortis entre 1:31 et 1:50) : l'accusation n'est ni nommée ni racontée, elle est dite mensongère (« كلام كذب، وربنا نزّل براءتها في القرآن », le même hadith) ; les mots d'Abou Bakr sont dits avec les nôtres ; l'exemple est un mot dit en ton absence. Dessins (`ForgivePicture`, `Purse`, `Track`) : deux maisons sous la lune et le chemin entre leurs portes ; la bourse reste, le chemin est coupé, la seconde maison éteinte (`cut`) ; le chemin se referme, la bourse va, la fenêtre s'allume (`back`) ; tout est rendu (`whole`). Agrandis après la première planche (la bourse et la coupure ne se lisaient pas à la taille d'un téléphone). Clip proposé : Pixabay 7215 (quimuns), une pleine lune derrière des nuages, ralenti trois fois. Le short est ajouté à `shorts` de `ayah.yaml` ; la page du propriétaire laisse de côté un short de série pas encore livré (`gallery.py`), et le test de la série compte ses shorts. Envoyé pour son « je valide le script ». Puis sa question (« est-ce qu'il manque : مش معناها إن نسامح إننا نسكت على الغلط لو تكرر ? ») : oui, et la session s'est corrigée (elle avait dit qu'aucun de nos tafsirs ne le disait, sans avoir lu Ibn Kathir) : Ibn Kathir sur 24:22 dit que le pardon porte sur le passé (« عما تقدم منهم ») et qu'il est venu après l'innocence descendue, quand celui qui avait parlé s'était repenti et avait reçu sa peine. Deux répliques ajoutées (« وأبو بكر سامح بعد ما الحق اتقال… واللي غلط اتحاسب وتاب. », « فالمسامحة على اللي فات… مش سكوت على الغلط لو اتكرر. »), sur `tafsir.ibn-kathir.24.22` (proposé) ; elles disent « ne pas se taire », jamais « ne plus pardonner » (al-Muyassar : « ولو قوبل بالإساءة »). Deux répliques retirées pour tenir sous 2:05 (« والجرح ما كانش صغير… », « يسامحهم… ويعدّيها ») : 2:04 estimée.

113. **« آية وحكايتها » 4 livré** (2026-11-15). « Je valide » du propriétaire, sans objet nommé : la session a demandé ce qu'il visait, réponse « le script et le clip » ; inscrit (`script_validated`, clip approuvé). Une requête de voix (run voice-test 43706807063, 87 s) : toutes les phrases retrouvées ; à écouter : « سامحهم » (entendu « سامحوا ») et « ما يحلفش » (entendu deux fois « ما يعلفش ») ; « الأولى », douteux dans la prise entière, est bien dit quand on l'écoute seul. Rendu par le workflow `film` (`only: forgive`, run 43707389321) : 1:52, -16,2 LUFS, version TikTok signée `@quran.words.daily`, contrôlés sur leurs planches. **Une faute du workflow, corrigée** : sa release supprimait la release brouillon du même nom et la refaisait avec les seuls fichiers du run ; le run du short 4 a donc vidé `ayah-candidate` des trois shorts validés que le calendrier publie à partir du 20 novembre. Le workflow complète désormais la release quand le run n'en fait qu'une partie (`only` autre que `all` et `tall`, ou l'entrée nouvelle `add`) ; les trois shorts ont été remis depuis leur run du 12 novembre (43217749738, `from_run` et `add`, run 43709350200, rouge seulement parce que ce run-là n'avait pas le short 4). Textes à coller du short 4 écrits (`docs/retention/publication-ayah.md` : ceux des shorts 1 à 3 inchangés). Envoyé : la vidéo, sa version TikTok, sa couverture ; page republiée (version 1794742453-8857), avec le lien de la nouvelle release. À valider par lui : la vidéo, la voix, les dessins, l'ambiance, la couverture, les textes et les cinq sources.

114. **« آية وحكايتها » 4 validé** (propriétaire, 2026-11-15 : « je valide tout »). Seule chose qui attendait son mot, et aucune requête de voix n'en dépendait : lu comme le short tel que livré (voix, avec les deux mots signalés à écouter ; dessins, ambiance, couverture), ses textes et ses cinq sources ; dit dans la réponse. Inscrit : `validated` de `forgive.yaml` ; 24:22, Bukhari 4750, al-Muyassar, as-Sa'di et Ibn Kathir sur 24:22 passés à `validated` (textes identiques à l'API). `publish.py` date maintenant chaque jour de validation d'une série dont un short a été ajouté plus tard (« le 2026-11-12 et le 2026-11-15 ») ; les textes des autres films n'en changent pas. Calendrier : le 11 décembre a sa vidéo et ses textes. Page republiée (version 1794743180-6f22).

115. **Deux reels Facebook analysés** (propriétaire, 2026-11-15 : « analyse ces vidéos »). Deux reels animés d'un même gabarit (le train, 33 s ; l'arc, 24 s) : une question sur ce qu'on ressent, une métaphore montrée sans voix, le verset écrit à la fin (65:3, 94:5-6), un appel au partage, une boucle. Analyse : `reference/fb-metaphor-reels-analysis.md`. Ce qui ne va pas avec nos règles : un personnage dessiné (anonyme, mais le modèle n'en dessine aucun), un sens que nos tafsirs ne donnent pas (« التأخير حماية » ; « إلى أبعد مما تخيل »), le verset écrit et non récité, une musique continue. Recommandation : un pilote court (environ 30 s) dans nos règles, sans voix de synthèse, avec la métaphore en choses, le verset récité et l'appel au partage, à comparer aux shorts longs une fois les mesures là.

116. **Une série « une image, puis le verset » : pilote en deux versions ; la règle des personnes précisée** (propriétaire, 2026-11-15). Ses réponses : les trois candidats « oui » ; « je veux qu'on essaye A et B (ma règle, surtout les prophètes et les personnes connues ; une silhouette ou un stickman pour les inconnus ou pour présenter un anonyme, j'autorise) » ; « recommande d'autres noms » ; « fais des efforts pour créer les personnages, l'idée doit être rapide et facile à comprendre au début, et attirer ». **La règle** est inscrite (`CLAUDE.md`, `docs/model.md`, skills `new-scene` et `new-theme`), lue ainsi : une personne anonyme (une scène type, le spectateur) peut être une silhouette ou un bonhomme sans visage ; jamais un prophète, un Compagnon, une personne connue, ni quelqu'un d'un récit du Coran ou d'un hadith. **Fait** :
    - les sources (onze, proposées) et les coupes (quatre posées à la main) ;
    - trois scripts : une métaphore muette, le verset, le sens d'après as-Sa'di (« اليسر يقارنه ويصاحبه » et « فلن يغلب عسر يسرين » ; « ظنوا أنه لا يأتيهم… فينزل الله الغيث » ; les quatre qualités, deux pour soi et deux pour les autres), l'appel au partage ;
    - `video/src/trial/Lens.tsx` : une silhouette articulée (poses, marche, une main qui tient un téléphone, un reflet du côté du visage) ; la coupure de courant et les étoiles, la terre sèche et la pluie, le fil qui défile et le sablier ; chaque épisode en `pov` et en `figure` (prop `cast`, `casts` du fichier de série, `tools/trial/videos.py`).
  Trois corrections après les premières planches : une silhouette noire disparaît sur un fond sombre (elle se découpe désormais sur un ciel ou une fenêtre plus clairs, avec un liseré de lumière) ; elle était trop petite ; « regarder en l'air » se lisait comme une tête baissée, faute de visage (elle montre du doigt les étoiles, tend la main vers le nuage). Envoyé pour sa validation : les scripts, le nom, les deux versions.

117. **« بص تاني » livré, en deux versions** (2026-11-15). « Oui je valide les 3 » du propriétaire, lu comme ses réponses aux trois questions de la session (le script, le nom, les deux dessins), et dit ainsi ; le script est validé dans toutes les lectures, et c'est tout ce dont dépendait la voix. Trois requêtes de voix (run voice-test 43753509947), toutes les phrases retrouvées ; à écouter : « ابعتها » (épisodes 1 et 2, entendu « ابعدها » avec une confiance faible : si c'est le cas, une prise à refaire), « بـ«ال» » (entendu « بألف »). Rendu par le workflow `film` (run 43753923027) : douze vidéos (trois épisodes, deux dessins, la version TikTok) et six couvertures, release brouillon `lens-candidate` ; 0:42, 0:46, 0:51, de -16,3 à -16,5 LUFS, contrôlées sur leurs planches. `publish.py` nomme les deux dessins de chaque short ; la page du propriétaire ne sait pas encore les montrer. Proposé pour comparer A et B : les « reels d'essai » d'Instagram (montrés à des non-abonnés), le même jour, la part restée à trois secondes.

118. **« بص تاني » validé ; `main` fusionné ; la page montre les deux dessins** (propriétaire, 2026-11-15 : « je valide tout »). Seule chose qui attendait son mot : lu comme les six vidéos telles que livrées (la voix avec les mots signalés à écouter, les dessins, l'ambiance, les effets, les couvertures), les textes et les onze sources (passées à `validated`, textes identiques à l'API). En republiant la page, un conflit : une autre session du même jour avait fusionné dans `main` les légendes courtes de Facebook, Instagram et TikTok (`publish.hook`, validées par lui pour 29 fichiers), le workflow `page-files` (les fichiers validés rendus publics pour quran-reels, qui publie à partir du 23 novembre) et la règle des questions à choix, puis republié la page à 17:25. `main` fusionné dans la branche (un conflit dans `publish.py`, résolu en gardant les deux), puis la page refaite sur cette version (rien de l'autre session perdu : sa page est la même plus « بص تاني »). `gallery.py` montre chaque short d'une série à deux dessins en deux cartes (« A, vue subjective », « B, silhouette »), les mêmes textes dessous. Les accroches des trois épisodes, reprises des descriptions validées, **validées par lui** (question à choix : « je valide les 3 ») ; `page-files` lancé pour `lens` (18 fichiers publics dans `page-lens`).

119. **Les premières mesures lues ; le short 3 de Moussa et al-Khadir barré** (propriétaire, 2026-11-15 : « what's next ? », puis « j'ai envoyé les mesures à l'autre session, je pense qu'il a préparé toutes les statistiques » ; « oui, publié »). Les chiffres trouvés dans quran-reels (`insights.json`, branche `state`, et les captures YouTube et TikTok saisies par l'autre session) ; leur lecture dans `docs/retention.md`, « Premières mesures du modèle » : sur Facebook et Instagram on part en 4 à 8 s (5 à 9 % de nos shorts regardés, contre 16 à 39 % pour les reels de la Page ; 28 % et 14 % passent 3 s sur Instagram contre 38 %) ; YouTube retient (le short du garçon à 64 %, le film 56 % encore là à 0:30). Le 15 novembre barré dans le calendrier.

120. **Des versions courtes pour Facebook et Instagram ; la caverne en version courte** (propriétaire, 2026-11-15 : « la caverne, version courte », « des versions courtes du stock », puis, aux questions de la session, « oui, ce plan » et « l'outil et un essai »). Pourquoi : les premières mesures (entrée 119). **L'outil** (confié à un sous-agent, relu ligne à ligne, deux corrections : le nom `-cut` au lieu de `-court`, et le portage sur la branche, où `videos.py` et `Trial.tsx` connaissent les deux dessins) : `cut: {drop: [...]}` dans le fichier d'un short, `prepare.py --cut` (la même prise, un segment par suite de répliques gardées, aucun trou), la prop `version`, la vidéo `<short>-cut.mp4`, le workflow `film` qui la prépare ; sans `--cut`, le même minutage à l'octet près ; 77 tests. `publish.py` la nomme sur la ligne des fichiers une fois validée, après le reste : la convention pour quran-reels est dans `docs/model.md`. **L'essai** : le short 1 de Dhul-Qarnayn (`west`, publié le 24), sans 18:86, le sens mot à mot, la profondeur et l'exemple : 2:06 devient 1:13, rendu dans la session. Un premier rendu avait le clip d'un autre short : pour vérifier `prepare.py` à l'octet près, la session lui avait passé `adab-clip.mp4`, qu'il a copié sous le nom de `west-clip.mp4` (il copie toujours le clip qu'on lui donne) ; vu sur la planche, clip refait (`clip.py --trial west`), rendu refait. Pour un contrôle, passer le vrai clip du short. **La caverne** : trois shorts d'un verset court (18:10 ; 18:17 ; 18:19 jusqu'à « بعض يوم » puis 18:25 et Bukhari 6324), 1:15, 1:16 et 1:11 estimés, et le film (6:24) avec le cadre (Muslim 809a, 18:9) et la conclusion (18:21 arrêté avant la mosquée bâtie sur eux, que nos deux tafsirs disent interdite ; 18:22 ; 18:26) ; dix passages de tafsir proposés au registre ; `film.py` et `script.py` récitent `verses` et `upto` dans un film aussi. Script envoyé (`docs/scripts/kahf.md`), aucune voix avant « je valide le script ». **Ses réponses** (questions à choix, 2026-11-15) : la version courte de `west`, « oui, mais je pense que le hook doit partir d'abord » (à préciser : la question « مصير قوم كاملين… اختار إيه؟ » en premier, lecture de la session) ; le reste du stock, « mesurer d'abord » (west court publié, sa part regardée comparée à 48 h, puis les suivants) ; la caverne, « je veux des changements » (lesquels : à demander).

121. **`west` court validé et public ; la caverne produite** (propriétaire, 2026-11-15, questions à choix). **`west` court** : « le hook doit partir d'abord », précisé « la question d'abord, puis le reste » : `cut.open_with` met la question « مصير قوم كاملين… اختار إيه؟ » en tête (même prise, 1:13) ; **« je valide la version courte de west »** ; `videos.py --only cut` la rend seule dans le workflow `film` (run 43766506859, identique au rendu de la session), `publish.py` la nomme, `page-files` la rend publique (`page-qarnayn`, vérifiée : 200). Reste à quran-reels de la prendre pour Facebook et Instagram (convention dans `docs/model.md`), et au texte d'arriver dans `main`. **Le reste du stock : « mesurer d'abord »**. **La caverne** : « la question la plus forte d'abord » dans chaque short (les premières répliques de `refuge` et `sunpath` refaites, `awake` gardée : elle l'était déjà) ; **« je valide le script de la caverne »** ; clips montrés et **choisis par lui** (14955, 26085, 30218) ; voix (run 43766537078, quatre requêtes, toutes les phrases retrouvées ; « ربنا يأويه » entendu « يقويه » par Whisper, le ق égyptien : à écouter) ; dessins (`video/src/trial/Kahf.tsx` : la piste unique de pas, pour ne suggérer aucun nombre ; le soleil dessiné qui passe d'un flanc à l'autre du rocher, le vrai soleil du clip hors cadre en 9:16 et caché derrière le rocher en 16:9 ; l'arche vue de l'intérieur, les années comptées en or jusqu'à ٣٠٩) ; ambiances validées (la nuit, le vent). Shorts rendus par le workflow `film` (run 43770516189 : 1:11, 1:13, 1:10, -16,1 à -16,2 LUFS), contrôlés et envoyés ; le film (6:10) rendu ensuite. Pour faire un paquet de rendu sans remplir le disque : déplacer provisoirement hors de `video/public/trial` les fichiers des autres vidéos, puis les remettre.

122. **La caverne validée ; au calendrier ; son film vertical pour Facebook** (propriétaire, 2026-11-16, questions à choix). **« Je valide tout pour la caverne »** : les trois shorts, leurs versions TikTok et couvertures, le film (6:11) et sa miniature, la voix, les dessins, les ambiances, les textes et leurs accroches, les dix passages de tafsir (identiques à l'API, passés à `validated`). **Calendrier, son choix** (contre la recommandation de la session, qui mettait un short dès le lundi) : comme Dhul-Qarnayn, le film le lundi 30 novembre au soir, les shorts du mardi 1er au jeudi 3 décembre ; écrit « 1 déc. », car le lecteur de dates de quran-reels saute « 1er ». **Puis sa demande : « il faut préparer la version film pour Facebook »** : le film vertical (`only: tall`, release brouillon `kahf-9x16-candidate`, texte `publication-kahf-9x16.md`), au calendrier du lundi avec le 16:9 ; la session a rappelé la mesure (le film vertical de Moussa et al-Khadir : 6,0 s regardées en moyenne sur Facebook, autant que les shorts). **Un défaut du workflow corrigé** : en ajoutant le film à la release brouillon, la réécriture de ses notes sans son tag l'a laissée « untagged-… », et `page-files` n'a plus trouvé `kahf-candidate` ; la modification redonne désormais le tag, et la release est refaite à partir des rendus (`from_run`), sans rien re-rendre. Fichiers publics : `page-kahf` (vérifiés). Le film vertical (6:11, -16,1 LUFS) rendu, contrôlé et envoyé avec son texte Facebook ; **« je valide le film vertical de la caverne »** (question à choix), rendu public (`page-kahf-9x16`). Pull request vers `main` ouverte à sa demande, pour que quran-reels voie les dates de la caverne et la version courte de `west`. La page du propriétaire montre la caverne ; Moussa et al-Khadir, publié, en est retiré (la page dépassait les 256 Mio d'un artefact). Une release brouillon orpheline, `untagged-6014f64ce1f80bed5854`, reste à supprimer à la main.

123. **La suite : mesurer d'abord ; la convention des versions courtes envoyée à quran-reels** (propriétaire, 2026-11-16, « what's next ? », questions à choix). PR #36 fusionnée (rebasée d'abord sur `main`, qui avait reçu la PR #35 : le skill `record-stats`). **Production : « attendre la 1re semaine de mesures »** : quran-reels publie du 23 au 28 novembre (dont `west` court le 24) ; une tâche planifiée de la session (lundi 30 novembre, 10 h) relit les chiffres et propose la suite (les versions courtes du stock, janvier : le calendrier s'arrête le 2). **La convention `…-cut.mp4`** envoyée à la session quran-reels (« Renouvellement token Meta Quran-reel ») avec son accord : à elle et à lui de l'appliquer avant le 24, sinon le short entier part, sans rien casser. **« بص تاني » aux jeudis libres** (10, 17, 24 décembre) : sa réponse « je préfère B », confirmée (question à choix : « les 3 en B, la silhouette ») : `published_cast: figure` dans `lens.yaml` met le dessin B en tête de la ligne des fichiers de `publication-lens.md`, celui que quran-reels publie (contrôle : sa lecture des trois lignes donne la vidéo, la version TikTok et la couverture `figure`) ; les trois jeudis au calendrier, et sur sa page reliés à la vidéo en B (`gallery.py` suit `published_cast`) ; `page-files` relancé pour `lens` ; petite pull request vers `main`, pour que quran-reels les voie.

124. **Les versions courtes des shorts 2 et 3 de Dhul-Qarnayn** (propriétaire, 2026-11-16). Dans la session quran-reels, il a choisi l'essai des versions courtes sur les trois shorts de Dhul-Qarnayn (24, 25 et 26 novembre) plutôt que sur le seul short 1 : sous trois vidéos, la page « Statistiques » n'affirme aucune différence (message de cette session-là). Mêmes prises, aucune requête de voix : `tribute` 2:06 → 1:13 (sans 18:93, que l'accroche dit déjà, le sens mot à mot, la profondeur, l'exemple ; une coupe sans pause avant « ما خدش فلوس », Whisper l'entend entière) ; `barrier` 1:51 → 1:20 (sans « والسد وقف؟ » ni 18:97, qui commence par « فما », la suite de 18:96 : il ne peut pas ouvrir seul ; sans la profondeur ni l'exemple ; « ولما ييجي وعد ربي… » gardée, le sens de la fin de 18:98). Rendues par le workflow `film` (`only: cut`, run 43918129835 ; tribute relancé une fois : le téléchargement du navigateur de Remotion avait dépassé son délai), contrôlées sur leurs planches (-16,2 LUFS), envoyées ; **« je valide les deux »** (question à choix). Nommées par `publication-qarnayn.md`, publiques dans `page-qarnayn` ; pull request vers `main` à sa demande, pour que quran-reels les prenne les 25 et 26. Avis de la session : trois versions courtes contre des shorts entiers, à des jours et sur des sujets différents, donnent une indication, pas une preuve.

125. **Les films verticaux sur TikTok, signés du nom de la page là-bas** (propriétaire, 2026-11-16 et 17). Il a publié le film du du'a le 16 au soir sur YouTube, Facebook et TikTok ; le film vertical posté sur TikTok y est signé `@quran_words_daily`, le compte de quelqu'un d'autre sur TikTok (la page s'y appelle `@quran.words.daily`). **Son choix** (question à choix : « version TikTok pour les suivants ») : le post du du'a reste tel quel (le supprimer perdrait ses vues) ; les films suivants ont un jumeau TikTok, comme les shorts. **Fait** : `FilmTall` prend `platform` (le nom lu dans `handles` de `content/publish.yaml`, que `film.py` met dans la timeline du film) ; `videos.py --only tall` liste le film vertical et son jumeau `<files>-film-9x16-tiktok`, `--only tall-tiktok` le jumeau seul (un film vertical validé n'est pas re-rendu) ; le workflow `film` traite `tall-tiktok` comme `tall` (timeline, textes, release `<files>-9x16-candidate`) ; `publish.py --tall` nomme le jumeau sur la ligne des fichiers et écrit sa légende TikTok (titre, accroche et voix IA, hashtags) dès que le fichier du film a `tall.tiktok`. Rendus par le workflow `film` (runs 43994292241 et 43994296966) : Dhul-Qarnayn 8:25 et la caverne 6:11, -16,2 et -16,1 LUFS, signature lue de près sur une image (en haut et dans le rappel « تابعنا »), fin avec le nom en grand ; envoyés. **« Je valide les deux »** (2026-11-17, question à choix nommant la vidéo et la légende TikTok) : `tall.tiktok.validated` de `qarnayn.yaml` et `kahf.yaml`. TikTok ajouté aux lignes du 23 et du 30 novembre du calendrier ; `page-files` relancé pour `qarnayn-9x16` et `kahf-9x16`. La légende TikTok d'un film a quatre hashtags, pas cinq : le film n'en a que deux à lui (les mêmes que sur YouTube), aucun n'est ajouté pour remplir.

126. **Une série « وتحسبونه هيّنًا » : la ghiba, la namima, le riya'** (propriétaire, 2026-11-17 : « explorer une nouvelle série… حسناتك ممكن تمشي لحد انت اغتبته ; bien choisir le hook et bien créer une situation »). Fiche (`docs/themes.md`) : son idée repose sur Bukhari 2449 et al-Qurtubi sur 49:12, pas sur le « المفلس » (Muslim 2581), qui ne nomme pas la ghiba, d'où « ممكن » ; le riya' n'est pas un péché de la langue, d'où le fil de 24:15 ; deux pièges dits (le riya' est l'intention, pas d'être vu ; la namima est de semer la discorde). Ses quatre choix (questions à choix) : le titre et la forme (trois shorts, sans film), les trois ouvertures recommandées, les scripts tout de suite. Fait : 16 sources proposées, coupes de récitation, deux lectures de Bukhari, trois scripts (`docs/scripts/hayyin.md` : 2:08, 1:26, 1:53), aucune voix. Puis, le même soir : les images de style à sa demande (`video/src/trial/Hayyin.tsx`), **le script validé** (« je valide le script, tu peux commencer le rendu sans voix »), le rendu sans voix (run 44178359076, release brouillon `hayyin-candidate` : 2:10, 1:28, 1:55), **validés par lui** : le montage, les dessins, les couvertures, les trois accroches et les deux lectures ; la voix le 19 novembre (son choix). Le 19 : trois requêtes de voix (textes 102 à 104), ambiances (un café, la nuit, la nuit après la pluie), rendu (run 44484912562 : 2:06, 1:23, 1:46) ; **validés par lui** : la voix, les ambiances et les seize sources ; en réserve, placé à la revue après les mesures (son choix).

## Arborescence (telle qu'elle était décrite le 2026-11-11, ancien circuit compris)

```
content/
  policy.yaml            politique des sources (recueils de hadith acceptés, jugement exigé)
  publish.yaml           textes de publication : hashtags de la page, limites des plateformes, lignes fixes (voix IA)
  pronunciation.yaml     mots que la voix dit mal et l'écriture qui les fait bien dire (say_ar), décisions du propriétaire
  dialect.yaml           mots d'arabe standard à ne pas dire dans la narration égyptienne, et leur équivalent (validate.py)
  characters.yaml        catalogue fermé des personnages : apparence (pièces Open Peeps), poses -> corps, humeurs
  backgrounds.yaml       catalogue fermé des fonds de la scène (salle d'attente, rue, uni ; lieux de l'histoire de Moussa et al-Khadir), planche docs/backgrounds.png
  recitations/<récitateur>.json  coupes des versets cités dans les sourates du récitateur et temps des mots (recitation.py)
  sources/*.yaml         registre des sources (ids stables, statut proposed/validated/excluded)
  audio/<épisode>/       prises de voix (FLAC + takes.json) : candidates (vérifiées par Claude, build.py --candidate) ou figées
                         sur la parole du propriétaire (--lock) ; checks.json : ce qu'a entendu Whisper (listen.py --save)
  episodes/*.yaml        scripts d'épisodes, découpés en scènes, et leurs textes de publication (`publish`)
  voice-test/*.txt       textes du test de voix
schemas/                 JSON Schema du registre et des épisodes
scripts/validate.py      vérification schémas + règles ci-dessus
tests/                   les règles elles-mêmes (pytest) : sur une copie du vrai contenu où une chose est cassée,
                         validate.py doit refuser (personnage à côté d'une personne nommée, verset lu par la voix de
                         synthèse, source hors politique, rendu final sans validation) et finalize.py check aussi
scripts/session-start.sh hook SessionStart (cloud uniquement)
scripts/episode-hook.sh  hook PostToolUse : après chaque modification d'un épisode par Claude, ses alertes de validate.py
scripts/finalize.py      la validation unique du propriétaire (validate, sur sa parole) et la vérification avant promote (check)
tools/tts/say.py         synthèse : un texte -> WAV (moteurs silma | voicetut)
tools/tts/gemini.py      comparaison des voix : un fichier texte dit par Gemini TTS (clé GEMINI_API_KEY, secret du dépôt GitHub ; workflow voice-test)
tools/sources/fetch.py   remplit text_ar / text_en du registre (quran.com v4, hadith-api) + origin
tools/audio/build.py     audio d'un épisode -> build/audio/<épisode>/ : récitation (verset coupé dans la sourate du récitateur) + narration VoiceTut
tools/audio/recitation.py  où est chaque verset cité dans le fichier de sa sourate (Tawfiq As-Sayegh) et le temps de chaque mot -> content/recitations/
tools/audio/listen.py    écoute par Whisper : texte, temps des mots, segments, enveloppe sonore ; contrôle des prises, débuts de morceaux
tools/audio/align.py     chaque phrase d'un texte retrouvée dans UNE longue prise (Whisper, alignement lettre à lettre) : une requête Gemini par chapitre
content/trial/           LE MODÈLE (docs/model.md) : un fichier par short (clip, ambiance, couverture, textes, segments) et un par film
                         (chapitres, vignette) ; takes/ : les prises de la voix D (une par texte, gardées)
tools/trial/             script.py (le script en une page à valider), clip.py (le clip filmé, Pixabay : le chercher pour le plan, le regarder en entier, le préparer), sources.py (un verset ou un hadith du
                         registre, prêt à jouer), prepare.py (un short ; --film <id> : le film, film.py), ambience.py (nappe sous la
                         narration ; --mix sous une vidéo rendue), publish.py (textes à coller), check.py (contrôle d'un rendu),
                         rules.py (les règles sur les fichiers d'un film et de ses shorts, avant la voix ; CI)
requirements/            dépendances Python par moteur (un venv par moteur)
infra/claude-cloud-setup.sh  script de setup de l'environnement cloud (copié dans l'UI)
.github/workflows/       validate.yml (contenu + video/), voice-test.yml (une voix VoiceTut par job), render.yml (audio une fois, puis les rendus côte à côte : 16:9, 9:16,
                         reels et miniature, et la version TikTok de chaque 9:16, puis release ; modes candidate, final, draft), promote.yml (vidéos du candidat -> <épisode>-latest, depuis main) ;
                         sans apt-get (miroir Ubuntu bloqué une heure le 2026-11-06) : ffmpeg statique d'imageio-ffmpeg 0.8.1
reference/               analyses de vidéos de référence (texte seulement : aucun visuel tiers, dépôt public)
video/                   projet Remotion (TypeScript) : compositions Reel916 (1080x1920) et Episode169 (1920x1080)
  scripts/prepare.ts     content/ -> public/data/<épisode>.json (sources résolues depuis le registre, durées)
  scripts/publish.ts     textes à coller pour chaque vidéo et chaque plateforme (notes de la pré-release ; --as-validated)
  scripts/review.ts      liste « à vérifier » du rendu candidat (ce que « je valide » validera, voix nouvelle, leçons, sources…)
  scripts/frames.ts      l'image où commence chaque scène d'une vidéo (pour en tirer des images fixes : `node scripts/frames.ts <épisode> <reel|all>`)
  src/                   Root.tsx (compositions), data.ts (chargement), scenes.ts (scènes d'une vidéo et minutage,
                         partagé avec publish.ts), Video.tsx, templates/ (cartes, scène),
                         characters/ (kit Open Peeps, bouche au volume), backgrounds/ (fonds), CharacterSheet.tsx,
                         Thumbnail.tsx (miniature YouTube 1280x720 de l'épisode, `thumbnail` de l'épisode),
                         BackgroundSheet.tsx (planche des fonds, docs/backgrounds.png)
  src/trial/             LE MODÈLE : Trial.tsx (short, Trial916), Film.tsx (film, TrialFilm169), Cover.tsx (couverture et vignette),
                         Boat.tsx, Home.tsx, Wall.tsx (les dessins d'une histoire)
  public/fonts/          Amiri Quran, Amiri, Lora (OFL, mêmes fichiers que quran-reels)
build/                   (ignoré) tout ce qui est généré
.claude/skills/          choose-format (ce que sera le film), new-theme (du sujet au film et à ses shorts), write-hook (le script),
                         new-scene (clip, dessin, ambiance), narration-takes (la voix, une requête par texte), voice-spelling
                         (prononciation), find-hadith-recording (hadith lu par une vraie voix), release-render (rendre,
                         contrôler, livrer, inscrire la validation)
docs/model.md            référence du modèle : ce qu'est une vidéo, champs des fichiers, chaîne, réglages, catalogues (clips,
                         ambiances), ce que les outils ne font pas encore
docs/legacy/skills/      les skills de l'ancien circuit (épisodes en reels, VoiceTut, styles, workflow render) : pour corriger
                         une vidéo déjà publiée seulement
docs/formats.md          catalogue fermé des formats d'épisode (idées fausses, histoire, collection, texte expliqué, deux chemins, pratique)
docs/styles.md           catalogue fermé des styles visuels (papier découpé, craie, enluminure, plat ; aquarelle en réserve), un par format
docs/themes.md           thèmes faits, choisis par le propriétaire (dans l'ordre, avec leur format et leur angle), en réserve, fiches de format
docs/retention.md        d'où vient le modèle (2026-11-10 et 11) : mesures, propositions, essais, décisions du propriétaire, dans l'ordre
```

## Commandes (le modèle et l'ancien circuit, telles que décrites le 2026-11-11)

Le modèle (chaîne complète et réglages : `docs/model.md`) :

```bash
uv run --with pyyaml --with numpy python3 tools/trial/prepare.py --trial <id> --draft --clip <clip>          # brouillon sans voix
uv run --with pyyaml --with faster-whisper==1.1.1 --with numpy python3 tools/trial/prepare.py --trial <id> --voice D --takes content/trial/takes --clip <clip>
uv run --with pyyaml --with faster-whisper==1.1.1 --with numpy python3 tools/trial/prepare.py --film <film> --voice D --takes content/trial/takes
python3 tools/trial/check.py video/out/<vidéo>.mp4 --data video/public/trial/<id>-D.json                     # format, volume, planches d'images
uv run --with pyyaml python3 tools/trial/publish.py --film <film>                                            # textes à coller
```

L'ancien circuit :

```bash
# Vérifier le contenu (schémas + règles)
uv run --with jsonschema --with pyyaml scripts/validate.py
uv run --with pytest --with jsonschema --with pyyaml pytest -q tests   # les règles refusent encore ce qu'elles doivent (25 s)
uv run --with jsonschema --with pyyaml scripts/validate.py --release   # exige des sources "validated"
uv run --with jsonschema --with pyyaml scripts/validate.py --release --reel dua-01   # et le script du reel validé, ses textes de publication

# Registre : remplir les textes depuis les API (ne valide rien), ou vérifier qu'ils n'ont pas bougé (CI)
uv run --with ruamel.yaml tools/sources/fetch.py
uv run --with ruamel.yaml tools/sources/fetch.py --check

# Synthèse vocale (venvs créés par le setup cloud ou par la CI)
/opt/venvs/silma/bin/python tools/tts/say.py --engine silma --in content/voice-test/01-narration-msa.txt --out build/tts/test.wav
/opt/venvs/voicetut/bin/python tools/tts/say.py --engine voicetut --speaker Mohammed --in content/voice-test/02-narration-egy.txt --out build/tts/test.wav
ffmpeg -y -i build/tts/test.wav -codec:a libmp3lame -qscale:a 2 build/tts/test.mp3

# Audio d'un épisode (après npm run data ; VoiceTut ≈ 5 min par phrase sur 4 vCPU : en arrière-plan)
python3 tools/audio/build.py --episode dua                             # voix de policy.yaml ; puis npm run data
# (dans GitHub Actions : workflow render, il fait tout et publie le MP4 en release)
python3 tools/audio/build.py --episode dua --only promise              # une scène (ici la récitation)
python3 tools/audio/build.py --episode dua --only outro --use-take outro=<prise>.wav   # installer une prise choisie (say.py), sans synthèse
python3 tools/audio/build.py --episode dua --candidate                  # ranger les prises vérifiées pour le rendu candidat
uv run --with faster-whisper==1.1.1 --with numpy tools/audio/listen.py --episode dua --save   # ce qu'entend Whisper -> checks.json
uv run --with pyyaml python3 scripts/finalize.py validate --episode dua --owner mssnoussi92  # « je valide » du propriétaire, seulement sur sa parole
python3 scripts/finalize.py check --episode dua --since <commit du candidat>                # rien d'autre que des validations depuis (promote)

# Vidéo (dans video/ ; npm run data est lancé par studio, still et render)
export REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell  # session cloud
npm run data                                         # content/ -> public/data/dua.json
npm run typecheck
npm run still -- Reel916 out/reel.png --frame=500    # une image
npm run render -- Reel916 out/dua-01.mp4             # le reel dua-01 (≈ 40 s de calcul pour 30 s)
npm run render -- Episode169 out/dua.mp4             # l'épisode entier en 16:9
node scripts/publish.ts dua all                      # textes à coller (titre, description, hashtags) de chaque vidéo
npm run still -- CharacterSheet ../docs/characters.png   # planche des personnages (validation des apparences)
npm run still -- BackgroundSheet ../docs/backgrounds.png --frame=40   # planche des fonds, 16:9 et 9:16 (validation des dessins)
npm run still -- Thumbnail169 out/dua-thumbnail.png      # miniature YouTube de l'épisode (mise en page de `thumbnail.layout`)
npm run still -- Thumbnail169 out/t.png --props='{"episode":"dua","layout":"title","data":null}'   # comparer une autre mise en page
npm run render -- Reel916 out/x.mp4 --props='{"episode":"dua","reel":"dua-02","format":"reel","data":null}'
```

La synthèse tourne sur CPU (4 vCPU) : compte une à plusieurs minutes par phrase au premier lancement (téléchargement des modèles, compilation des grammaires de normalisation). Lance-la en arrière-plan si elle dépasse 2 minutes.

Pour que le propriétaire **écoute** un audio, ne le laisse pas dans la session : pousse les textes et déclenche le workflow `voice-test` (il publie les MP3 dans la release `voice-test-latest`, téléchargeable sur téléphone).

## Publication et licence (décisions du propriétaire, 2026-11-06)

- **Marque** : ces vidéos sont publiées sur la **même page que Quran Words Daily** (Facebook `quranwordsdaily`, Instagram / YouTube `quran_words_daily`, TikTok `quran.words.daily`), **à la main par le propriétaire** pour l'instant, à partir du MP4 de la pré-release `<reel>-latest`. Les règles de droits de la page s'appliquent donc (voir quran-reels : Rights Manager sur Facebook, Content ID sur YouTube).
- **Textes de publication** (demande du propriétaire, 2026-11-07) : les notes de la pré-release donnent, pour chaque vidéo, le titre et le texte à coller sur chaque plateforme, un bloc copiable chacun (`video/scripts/publish.ts`, lancé par `render.yml`) : Facebook (8 hashtags), Instagram et TikTok (5, légende ≤ 2 200 caractères), YouTube (titre « <en> · <ar> » ≤ 100 caractères, description avec tous les hashtags ; l'épisode 16:9 a ses chapitres, un par reel, au minutage de la vidéo). Écrits à la main (et validés) : titre, description et hashtags du thème (`publish` de l'épisode et de chaque reel), faits des répliques validées du script ; ceux du du'a validés par le propriétaire le 2026-11-07. Calculés : sources citées (référence, jugement, lien quran.com / sunnah.com), récitateur, lecteurs, ligne de voix IA, numéro de partie, hashtags de la page (`#QuranWordsDaily` d'abord, comme quran-reels), du hadith et du récitateur. La CI (`validate.yml`) vérifie les limites.
- **Miniature YouTube** (demande du propriétaire, 2026-11-07 ; validée avec le reste à la fin depuis le 2026-11-08) : `thumbnail` de l'épisode (mise en page du catalogue `close-up` | `scene` | `title`, titre court et ligne du thème tirés du titre validé, personnage et fond des catalogues) ; composition `Thumbnail169` (1280x720), rendue par `render.yml` avec l'épisode (`reel = all`) et jointe à la pré-release (`<épisode>-thumbnail.png`). Lisible à 170 px de large : un visage, trois à cinq mots, rien dans le coin bas-droite (durée). Le propriétaire la valide sur l'image (`thumbnail.validated_by`) ; les notes la signalent « proposée » tant qu'elle ne l'est pas, sans bloquer le rendu. **Mise en page `poster`** (2026-11-10, accord du propriétaire après l'audit : huit miniatures sur neuf se ressemblaient, « ٣ أفكار غلط » en grand et le sujet dans le plus petit texte, illisible à 170 px) : la ligne qui dit le sujet en grand (`big: kicker` quand le titre est la formule ; le nom d'une histoire est son titre), l'autre dans une étiquette jaune au-dessus, une couleur par thème (`color`, palette fermée du schéma), le visage détouré d'un liseré clair ; planche `docs/thumbnails.png`. Les huit épisodes en style plat y sont passés, **proposées, pas encore validées** (`validated_by` retiré, comme pour tout changement) ; trois humeurs changées pour que les visages diffèrent (tawakkul et qarnayn `smiling`, khushu `calm`). Les styles papier, craie et enluminure dessinent leur propre miniature avec les mêmes champs.
- **Signature** (demande du propriétaire, 2026-11-07) : le nom de la page (`handle` de `content/publish.yaml`, « @quran_words_daily ») sur chaque image des vidéos, comme quran-reels : petit, en haut à droite de la zone sûre, sur une pastille sombre légère (lisible sur les fonds clairs), immobile pendant les transitions (`Handle`, `video/src/Video.tsx`). Pas sur la miniature : YouTube affiche déjà le nom de la chaîne à côté. **TikTok** (accord du propriétaire, 2026-11-10 ; quran-reels le fait depuis le 2026-11-09) : la page s'y appelle `@quran.words.daily`, `@quran_words_daily` y est le compte de quelqu'un d'autre. Chaque vidéo 9:16 est donc rendue une seconde fois signée de ce nom (`handles.tiktok` de `content/publish.yaml`, prop `platform` des compositions : `<reel>-tiktok.mp4`, `<épisode>-9x16-tiktok.mp4`, dans des jobs à côté des autres) ; les notes donnent à TikTok son propre bloc, avec ce fichier et cette signature à la fin de la légende. Une plateforme sans nom dans `handles` fait échouer le rendu plutôt que de signer du mauvais compte.
- **Rappel « j'aime / abonne-toi »** (demande du propriétaire, 2026-11-07) : seulement dans l'épisode entier en 16:9 (YouTube), une pastille animée de 4,4 s (`SubscribeReminder`, icônes Material Icons, Apache 2.0) : un curseur touche j'aime, « اشترك · Subscribe » (qui devient « مشترك ✓ ») et la cloche. Deux passages (`reminderStarts`, `video/src/scenes.ts`) : à la fin du premier reel et sur la dernière carte ; jamais par-dessus un verset ou un hadith (un passage qui en couvrirait un est retiré).
- **Licence** : MIT, comme quran-reels (`LICENSE`) ; Remotion garde sa propre licence (gratuite pour un particulier). Textes cités et récitations : à leurs éditeurs (README).
- **Récitateur** : **Tawfiq As-Sayegh** dans tous les épisodes (demande du propriétaire, 2026-11-08 : aucune revendication de droits constatée sur ses récitations, alors qu'Alafasy a vu 93:1-11 coupée par Rights Manager sur Facebook le 2026-11-05, quran-reels). Il n'est pas sur quran.com : mp3quran.net a un fichier par sourate (comme dans quran-reels). `tools/audio/recitation.py` trouve chaque verset cité dans sa sourate (repères de mp3quran.net, coupe au moment le plus calme, vérifiée par Whisper : tous les mots, le premier et le dernier surtout, rien de l'ayah voisine) et le temps de chaque mot (surlignage, sous-titres) ; `content/recitations/sayegh.json` garde seulement ces temps, `build.py` télécharge la sourate (`build/recitations/`, jamais commité) et coupe le verset. Avant : Alafasy (quran.com, récitation 7, un fichier par ayah avec les temps des mots), garde possible (`reciter: alafasy` dans `content/policy.yaml`).

## Statistiques et calendrier commun (2026-11-15)

- **Demande du propriétaire** : un tableau de bord des statistiques, et les publications de quran-reels dans le calendrier.
- **Fait dans quran-reels** (PR #61, à fusionner par lui) : un relevé chaque nuit des chiffres Facebook et Instagram de tout
  ce que la Page publie, les vidéos d'ici reconnues par la première ligne de leur légende (le titre de leur section dans
  `publication-*.md` : garder ce titre identique à la légende collée) ; une page « Statistiques » publique (son choix) ;
  le calendrier du catalogue montre aussi ces vidéos, lues dans `docs/retention/calendar.md`.
- **Ici** : `calendar.md` dit les règles des reels (pas leur liste, recalculée chaque jour : le reel du 15 novembre au
  matin n'est pas sorti, le jeton Meta coupé par un changement de mot de passe) et que Facebook et Instagram se relèvent
  seuls ; YouTube et TikTok restent des captures.
- **Demandé aussi, à faire ensuite** : la publication automatique de ces vidéos par quran-reels sur Facebook et Instagram,
  et en brouillon TikTok (lui publie le brouillon ; YouTube reste à la main). Avant : l'API Reels de Facebook n'accepte
  que 3 à 90 s (nos shorts font 1:19 à 2:19, les films 7 à 8 min : passer par l'envoi de vidéo de la Page, droits
  vérifiés par un essai sans publication) ; les releases brouillon ne sont pas lisibles par un workflow de quran-reels ;
  un calendrier en fichier structuré, avec les textes validés par plateforme.

## Publication automatique des vidéos thématiques : les fichiers publics (2026-11-15)

- **Décision du propriétaire** (« je valide », 2026-11-15) : quran-reels publie les vidéos de ce dépôt à 19 h (heure de
  France), d'après `docs/retention/calendar.md`, sur Facebook et Instagram (après la vérification des droits de Meta)
  et en brouillon TikTok ; YouTube reste à la main. D'abord par un essai à blanc sur une vraie vidéo ; le premier jour
  prévu est le lundi 23 novembre (le film de Dhul-Qarnayn). Il accepte que les fichiers deviennent publics.
- **Ici** : le workflow `page-files` copie les fichiers que nomme chaque texte de publication validé (la vidéo, sa
  version TikTok, sa couverture, le film 16:9 et sa vignette) de la release brouillon `<doc>-candidate` vers la
  pré-release publique `page-<doc>`. Les brouillons restent des brouillons (ils gardent aussi les planches et les
  anciennes prises) ; seuls les fichiers validés deviennent publics. À relancer après la correction d'une vidéo validée
  (skill `release-render`, §8).
- **Ce que lit quran-reels** : le calendrier (`docs/retention/calendar.md`, colonne « Texte » : le fichier
  `publication-<doc>.md` et la section « Short N » ou « Le film », reprise de la ligne d'avant quand elle n'est pas
  répétée) et les textes de chaque plateforme dans `publication-*.md`. Garder ces deux formats tels quels : une ligne
  que quran-reels ne sait pas relier à une vidéo n'est pas publiée, et le propriétaire est prévenu.

## Légendes courtes (2026-11-15)

- **Demande du propriétaire** (dans la session des statistiques et de la publication automatique) : la légende des
  vidéos « très longue et inutile » ; « un petit texte attirant, 3 à 5 hashtags, sans plus de détail ». Proposé par la
  session, choisi par lui (questions à choix) : **bilingue** (une phrase en égyptien et la même en anglais), **la ligne
  de la voix IA gardée** (sa règle « voix déclarée » ; Meta et TikTok demandent de signaler un son réaliste généré par
  IA ; la retirer était plus faible, la session l'a dit), **3 hashtags sur Facebook, 5 sur Instagram et TikTok** (ceux
  validés le 2026-11-14). YouTube garde ses quatre textes : liens cliquables, chapitres, recherche.
- **Avec les quatre textes à copier** (même jour, autre session) : sur Facebook, Instagram et TikTok, trois textes, le
  titre, l'accroche suivie de la ligne de la voix IA, les hashtags ; plus de carte « Crédits » ni de signature dans la
  légende. 220 à 390 caractères en tout (la liste de qualité de Facebook demande 10 à 400). Chaque citation garde sa
  référence à l'écran ; Pixabay n'exige aucun crédit, les ambiances BigSoundBank sont en CC0, le crédit des photos de
  l'ESA (CC BY) est sur l'image.
- **Les accroches** (`publish.hook` de 29 fichiers : les shorts et les deux films verticaux pas encore publiés ; Moussa
  et al-Khadir, publié, garde ses textes) sont reprises des descriptions validées, une phrase ou une question, parfois
  resserrée : proposées, pas encore validées. `publish.py` le dit en tête de chaque texte, et quran-reels ne publie rien
  d'un texte qui le dit. `publish.py` garde les durées et les chapitres déjà écrits quand la session n'a pas les
  timelines (textes refaits sans les vidéos) ; contrôles : sans accroche, les textes refaits sont identiques à ceux
  d'avant ; avec, seules les cartes de Facebook, Instagram et TikTok et la phrase d'en-tête changent. `rules.py`
  vérifie les mots refusés dans les accroches.

## Les questions, toujours à choix (2026-11-15)

- **Demande du propriétaire**, après une première série de questions posées avec l'outil de questions à choix (format des
  légendes courtes, voix IA, hashtags, légendes des reels) : « toujours fait ça si t'as des questions, et je veux que
  toutes les sessions futures feront ça ». Règle inscrite en tête de `CLAUDE.md`, ici et dans quran-reels : une
  question au propriétaire se pose avec `AskUserQuestion`, recommandation en premier ; le message garde le contexte et
  la contradiction franche ; une session sans cet outil met la question et ses options numérotées dans son rapport.
- **Validées par le propriétaire le 2026-11-15** (question à choix : « Je valide les 29 », après la page « Légendes courtes
  à valider » de son compte claude.ai) : `hook.validated` des 29 fichiers ; les textes refaits le disent, et
  quran-reels les lit comme validés (contrôle : les 23 jours du 23 novembre au 1er janvier reliés, aucun texte en
  attente).

## Les statistiques au même endroit, les captures dans n'importe quelle session (2026-11-15)

- **Demande du propriétaire** (dans la session des statistiques de quran-reels) : un skill pour les statistiques, « pour
  que je puisse envoyer les captures TikTok dans n'importe quelle session ». Facebook, Instagram et, depuis le même soir,
  YouTube sont relevés seuls chaque nuit par quran-reels ; TikTok n'a pas d'API pour nous : ses chiffres n'existent que
  par ses captures.
- **Fait** : le skill `record-stats` de quran-reels (reconnaître chaque vidéo, lire seulement les chiffres de l'image,
  les montrer et demander, enregistrer par le workflow `insights` avec `manual`, vérifier la page), et ici son renvoi
  (`.claude/skills/record-stats/`). Le chiffre TikTok « A regardé la vidéo en entier » a son nom (`finished`).
- **La fiche de `docs/retention/calendar.md` est retirée** : encore vide, elle aurait doublé la page « Statistiques » de
  quran-reels, où chaque vidéo de la Page est mesurée sur chaque plateforme (une chose va une fois, au bon endroit).
  « Les mesures » dit maintenant où sont les chiffres et quoi envoyer : rien pour Facebook, Instagram et YouTube ; pour
  TikTok, la liste « Contenu », le plus simple une fois par semaine.

## « On commence la revue » : toute session sait quoi faire (2026-11-17)

- **Demande du propriétaire** : « que toutes les sessions futures comprennent quoi faire si je dis "on commence la
  revue dimanche" ou quelque chose comme ça ». La revue est une seule pour toute la Page : le skill `weekly-review` de
  quran-reels dit quoi faire selon le moment (maintenant avec lui, ou dimanche par la revue automatique de 09:23, et une
  question à choix si ce n'est pas clair), et part des points notés pour elle dans `docs/insights.md` de quran-reels.
  Ici, un skill du même nom y renvoie, comme `record-stats`.

## Les sessions fusionnent leurs PR (2026-11-17)

- **Demande du propriétaire** : « que toutes les sessions suivent la merge et la mergent automatiquement quand les
  checks passent ». Question à choix sur les PR qui sont sa validation : « Non, elle attend ma parole ». Règle dans
  `CLAUDE.md` (« Ce qui vaut toujours »), ici et dans quran-reels : la session attend ses checks (`validate.yml`),
  fusionne quand ils sont verts, corrige quand ils sont rouges ; une PR qui porte une décision de lui pas encore
  donnée attend son « je valide ».

## Le film « مخيّر ولا مسيّر؟ » : la fiche et le script (2026-11-17)

- **Demande du propriétaire** : « je veux créer un film sur الانسان مخير او مسير ». Fiche (skill `choose-format`) : la
  question est un faux choix d'après as-Sa'di (74:56, 81:29 : une vraie volonté et un vrai acte, sous Sa volonté) ; pas un
  débat (Tirmidhi 2133 : il a défendu la dispute sur le qadar), la question des Compagnons et sa réponse (Bukhari 4949 :
  « اعملوا ») ; « مخيّر في كذا ومسيّر في كذا » et Adam et Moussa écartés ; recoupement avec le short 2 du du'a dit.
- **Ses choix (questions à choix)** : trois idées reçues, version courte, avec « des animations, un cas de vie réel
  (situation) acté pour attirer le spectateur » (lu : une scène type jouée par une silhouette anonyme, au début de chaque
  short) ; le titre « مخيّر ولا مسيّر؟ » ; le script maintenant, la production après les premières mesures, publication du
  28 au 31 décembre.
- **Fait** : sources au registre (proposées), coupes de récitation, script des trois shorts et du film
  (`docs/scripts/qadar.md`), estimés plus longs que la fiche (1:38, 1:26, 1:52 ; film 7:10). À valider par lui.
- **Ses réponses sur le script** : un extrait de Muslim 2664 dans le short 3, Tirmidhi 2133 gardé, les images de style
  tout de suite, le script relu par lui avant validation. **Fait** : l'outil d'un extrait de lecture (`parts`, `part:` ;
  premier travail confié à un agent pour ce film, relu ligne à ligne, une correction : le contrôle de la voix sur tout le
  hadith) ; la lecture de Bukhari 4949 (Abu Malik al-Asqalani, proposée), qu'il fallait aussi pour que `rules.py --all`
  reste sans erreur ; les dessins des trois scènes jouées (`video/src/trial/Qadar.tsx`) et leurs images de style.
- **Les débuts refaits** (sa demande : commencer par une question ou un sentiment que tous ressentent, la silhouette pour
  que chacun se reconnaisse). Avis de la session : d'accord si la question est concrète, l'image en mouvement dès la
  première seconde et la promesse à la 3e seconde (khidr-01). Ses choix : les trois débuts proposés, et le film ouvert
  sur « لو كل حاجة مكتوبة… هتحاسب ليه؟ », auquel répond son dernier chapitre.
- **Script validé par lui** (« je valide le script », 2026-11-17) ; fond tout dessiné ; les scènes jouées adaptées aux
  nouveaux débuts (l'effort avant l'abandon ; le tapis roulé qu'il ne déroule pas ; une chambre à 3 h et le magasin en
  souvenir). La voix attend les premières mesures.
- **Produit et livré le même jour**, à sa demande (« commence le travail ») : voix (quatre requêtes), dessins larges
  du film, chemins redessinés, ambiances, accroches proposées, rendu par le workflow `film` (42 minutes) ; un trou
  d'outil fermé (`film.py` et les cartes muettes, avec un test). PR #42 ouverte vers `main`, qui attend sa validation.

## « مخيّر ولا مسيّر؟ » : validé, la fin du film refaite, au calendrier (2026-11-17)

- **Sa réponse sur les vidéos** : « je valide tout sauf la fin du film, il faut changer اشترك عشان الفيلم الجاي ». Inscrit
  sur les trois shorts (voix, montage, couverture, textes, ambiance) et les sources ; le film, sans sa voix ni sa fin.
- **La fin** : trois propositions sur aperçu, son choix « ابعته لحد بيسأل نفس السؤال. ». Répliques propres du film redites
  en une requête (chaque phrase retrouvée ; la reconnaissance entend la fin), film refait (6:58 ; les chapitres se
  décalent d'une à deux secondes, recalculés par `publish.py` depuis les timelines du run). Le bouton d'abonnement reste
  à l'écran, la voix ne dit plus « اشترك ».
- **Le film vertical et son jumeau TikTok** (sa demande, « les deux ») : un seul run (`only: tall`), release brouillon
  `qadar-9x16-candidate` ; même voix, même minutage, signés `@quran.words.daily` sur TikTok partout où on a regardé.
- **Validé** : « je valide le film », « le vertical », « le TikTok » (questions à choix nommant chacun). PR #42 fusionnée
  après ses checks, comme il l'avait dit. **Au calendrier** : film le lundi 28 décembre, shorts du 29 au 31 ; les quatre
  lignes vérifiées avec le lecteur du calendrier de quran-reels (chaque plateforme reliée à sa vidéo, aucun problème).
- **Sa page** : « مخيّر ولا مسيّر؟ » ajouté en tête (le film, son film vertical, les trois shorts, leurs textes), refaite à
  partir des fichiers publics `page-<doc>` de chaque film (`gallery.py`). Le film vertical du du'a, publié le 16 novembre,
  en est retiré : sans cela la page faisait 260 Mio, au-dessus des 256 d'un artefact (242 Mio maintenant). Fichiers
  publics : `page-qadar`, `page-qadar-9x16` (workflow `page-files`).
- **Ce qui est publié sort de sa page** : la session a signalé que la page était de nouveau presque pleine (242 Mio sur
  256) et proposé d'en retirer le du'a et Dhul-Qarnayn une fois tous leurs shorts publiés. **Sa réponse** : « oui je suis
  d'accord, tu supprimes après publication ». Le du'a après le 19 novembre, Dhul-Qarnayn après le 26 (la session avait
  écrit « le 25 » : son dernier short est le jeudi 26). Le lendemain, une autre session a fait de même pour toute la page,
  à sa demande (« supprimer ceux qui sont publiés ») : une date barrée en sort d'elle-même (`published_off`).

## « معاك 5 ثواني », le quiz ; les chiffres 123 ; al-Qurtubi pour le fiqh (2026-11-17)

- **Sa demande** : un nouveau type de short, un jeu pour faire commenter (un QCM sur le sens d'un mot avec un compteur, ou
  une ayah à compléter), « ton avis d'abord ». Avis de la session : oui, il vise ce qui manque (Instagram : 1 commentaire
  pour 29 publications) et le départ à 4-8 s ; contredit : pas de faux mot dans un verset (la fin d'un verset, de vrais
  noms, le récitateur donne la réponse), aucune mauvaise réponse inventée, 5 s et non 10, pas de « اكتب إجابتك » (Meta
  le diffuse moins), un pilote et pas une série tant que rien n'est mesuré. **Ses choix** : les trois formats A, B, C, une
  question par short, une phrase de voix, une vraie question ouverte, le nom « معاك 5 ثواني », environ 40 s.
- **Script validé** (shorts 1 à 3), le fils d'Adam nommé هابيل à sa demande (al-Muyassar sur 5:28). Fait le même jour :
  quatorze sources proposées, quatre récitations coupées, `Quiz.tsx`, `tools/trial/quiz.py`, le tic `count`, brouillons
  (0:42, 0:49, 1:22), le short 1 envoyé sans voix ; clips choisis par lui. La voix attend le lendemain (palier gratuit
  presque épuisé par deux autres sessions). PR #44 fusionnée avec la règle des chiffres.
- **Les chiffres** (sa règle, « à mémoriser pour toutes les sessions ») : 123, jamais ١٢٣, partout sauf le numéro qui ferme
  une ayah dans le texte coranique (son choix) ; dans `CLAUDE.md` des deux dépôts, appliquée aux références, textes à
  coller, badges, dates et chapitres ; quran-reels : la ligne de série du dimanche (PR #76).
- **Au-delà du verset** (sa demande : « ne te limite pas au Coran, il faut voir le tafsir et le fiqh si besoin ») :
  al-Qurtubi entre dans la politique pour le fiqh (son choix) ; un statut n'est une réponse de quiz que sans divergence ;
  écrit dans le skill `write-hook`.
- **Trois autres quiz** (sa demande : « prépare 3 autres quiz sans voix, et demain matin tu envoies les 6 voix ») : `dabba`
  (34:14), `sabr` (12:83), `hudhud` (27:22), un par format ; scripts validés par lui (questions à choix) ; dix-neuf sources
  proposées, quatre récitations coupées (34:14 jusqu'à « منسأته », 12:83, 27:22, 27:27) ; textes de voix 89 à 91 ; le
  montage gagne la référence sous un mauvais choix vrai ailleurs (`note`) et `at_once` (la question entière sur la première
  image : un « … » la partageait en deux temps) ; dessins : la canne et les arcs, la lumière qui monte, la huppe. En réserve
  (son choix), placés à la revue après les chiffres du premier quiz.
  Brouillons muets envoyés (la huppe reposée sur sa branche après un premier rendu) ; **validés par lui** : rendu, clips
  (8451, 2119, 16139), 27:27 récité au short 6, les trois accroches. Voix des six quiz le 2026-11-18.
- **Les six quiz avec voix** (2026-11-18) : une requête prise par une autre session ce matin-là, puis les six voix en une
  fois (run 44269152104 de `voice-test`) ; toutes les phrases retrouvées par Whisper (82 % au plus bas, « فاكرينه عايش »,
  signalé à son oreille) ; rendu par le workflow `film` (run 44270232504, release brouillon `quiz-candidate` : 0:37, 0:48,
  1:23, 0:59, 0:58, 1:01, −16 LUFS), contrôlé sur les planches, envoyé. **Validé par lui** (questions à choix) : la voix,
  les couvertures et l'ambiance des six, puis les textes à coller (`docs/retention/publication-quiz.md`). Les sources
  restent proposées.

## Une série éducative, « إزاي أعملها؟ » ; une source de fiqh dans la politique (2026-11-17)

- **Demande du propriétaire** : explorer une série éducative qui garde un début fort, par exemple سجود السهو. La session
  (skill `choose-format`) : le début d'une série éducative tend vers la leçon d'abord, ce que les mesures punissent ; règle
  proposée, un fait tiré d'un texte ou l'erreur en mouvement d'abord. Le vrai risque était le fiqh : les hadiths placent les
  deux prosternations avant et après le salam, les écoles diffèrent, la politique n'avait aucune source pour le dire.
- **Ses choix** (questions à choix) : élargir à une source de fiqh et dire les avis des écoles quand elles diffèrent ; des
  shorts sans film, des scènes et un montage nouveaux, au moins un short « comment faire » (« souvent j'oublie comment
  faire si j'oublie dans la salat ») ; tout produire maintenant (il revient sur « mesurer d'abord », 2026-11-16).
- **La source** : la Encyclopédie de fiqh koweïtienne, lue depuis la session sur turath.io (livre 11430, pagination de
  l'imprimé ; article « سجود السهو », vol. 24, p. 234-241). Dans la politique pour tout le dépôt, avec la règle des quatre
  écoles (`content/policy.yaml`, `fiqh`).
- **Le pilote** (`docs/scripts/sahw.md`) : `sahun`, `khams`, `nasit` (le « comment faire »), `shakk` ; Dhul-Yadayn écarté
  (les pages lues ne donnent pas les quatre avis pour ce cas). Script validé sans la ligne « اعمل بالمذهب اللي بتتّبعه »
  (un conseil de la session, retiré à sa demande) ; montage validé sur quatre images (`docs/retention/sahw-style*.jpg`),
  les nombres en 1 2 3.

### « إزاي أعملها؟ » produite, corrigée, validée, au calendrier (2026-11-17 et 18)

- **Produit** : sources (dont six pages de l'Encyclopédie koweïtienne, type `fiqh` construit par un agent et relu ligne à
  ligne), lectures de Muslim 571a et 572a (Ryadussalihin.org), coupes de Tawfiq As-Sayegh (107:4-5 et 114:4, 114:6 posées à la
  main), dessins (`Sahw.tsx`), voix (trois prises le 17, celle de `shakk` le 18 : le quota du 17 était épuisé), rendus par le
  workflow `film`, un short à la fois.
- **Ses corrections** (questions à choix) : le sujud (genoux en l'air, tête hors du tapis) refait articulation par articulation
  et la silhouette ancrée sur ses genoux ; deux coquilles de la traduction anglaise corrigées dans le sous-titre seulement,
  notées au registre (`en_corrections`) ; rien d'ajouté sur ce qu'on dit dans les deux prosternations (l'encyclopédie n'en dit
  rien ; « سبحان من لا ينام ولا يسهو » : Ibn Hajar, « لم أجد له أصلًا », pas mentionné, son choix).
- **Validé par lui** : les trois premiers shorts et leurs sources le 17, `shakk` et ses sources, les quatre accroches et les
  textes à coller le 18. **Au calendrier** du lundi 4 au jeudi 7 janvier (son choix).
- **Fusion avec `main`** (le quiz et le film « مخيّر ولا مسيّر؟ » d'une autre session) : la règle « 1 2 3 » vaut désormais
  partout, l'option `digits: latin` de cette série ne change plus rien ; le registre reconstruit depuis `main` avec les
  entrées de cette branche.
- **Sa page** (« Films et shorts à publier », son accord du 2026-11-18) : le quiz ajouté, ses six shorts. Sans retélécharger
  les films déjà en ligne : pour eux, des vidéos-témoins de la bonne durée (lue dans leurs textes) et des images-témoins ;
  `gallery.py` refait la page, et seuls `index.html` et les douze médias du quiz sont envoyés (les 92 autres restent).

## Sa page sans ce qui est publié (2026-11-18)

- **Sa demande** : « mettre à jour la page et supprimer ceux qui sont publiés ; pour info, du'a short 1 est publié ». Le
  short 1 du du'a est barré dans le calendrier (mardi 17), après le film du 16.
- **Fait** : `gallery.py` laisse hors de la page chaque vidéo d'une ligne barrée du calendrier, sa carte et ses médias
  (`published_off`) ; un film ou une série dont tout est publié en sort ; la ligne reste, barrée, sans lien. Le lien d'un
  film dit ce qui reste (« 2 shorts (le film 16:9 est publié) »). Test : `test_a_published_video_leaves_the_page`.
  Retirés le 18 : le film du du'a, son film vertical et son short 1 (les médias du film vertical étaient déjà partis).
- **Le quiz et le film « مخيّر ولا مسيّر؟ »**, ajoutés à la page par d'autres sessions, y restent : refaits ici avec des
  vidéos-témoins de la bonne durée (lue dans leurs textes), comme l'avait fait la session du quiz ; seule la page est
  envoyée, leurs médias restent ceux qu'elles ont mis. Les liens des releases brouillon sont relus (ceux des films
  verticaux de Dhul-Qarnayn et de la caverne avaient changé avec leur version TikTok).

## La page test Meta « معاك 5 ثواني » et ses trois quiz (2026-11-18)

- **Sa question** (session quran-reels) : les premières statistiques sont-elles bonnes, et faut-il de nouvelles pages
  pour ne laisser que le Coran sur la Page ? Avis de la session : l'écart n'existe que sur YouTube (un short thématique
  279 vues contre 904 pour un reel), probablement par la durée ; sur Instagram un short thématique fait autant qu'un reel
  (132 contre 142). **Ses choix** : une seule Page, la décision à la revue du 6 décembre ; la version courte de
  Dhul-Qarnayn aussi sur YouTube (quran-reels, PR #78).
- **Puis son doute sur Meta** : une page test. La session l'a déconseillée (le point faible de Meta, 72 % partis avant 3 s,
  est le même partout) et a refusé la même vidéo sur deux pages (Meta réduit la diffusion des copies). **Son choix** :
  l'essai propre, les quiz 4 à 6 (en réserve) sur une page neuve, « معاك 5 ثواني » (Facebook et Instagram,
  `@ma3ak.5.thawani`), le jour et l'heure des quiz 1 à 3 sur l'Instagram de la Page. Protocole : `docs/insights.md` de
  quran-reels (PR #79).
- **Fait** : sa photo de profil, sa couverture Facebook et sa bio (validées par lui) ; les quiz 4 à 6 rendus signés du
  nom de la page test (`handles.ma3ak` de `content/publish.yaml`, `elsewhere` de `quiz.yaml`, `videos.py --only ma3ak`,
  une couverture prend `platform` comme la vidéo ; PR #57, run 44375756327 : 0:58, 0:58, 1:01, −16 LUFS), contrôlés sur
  leurs planches, envoyés ; **validés par lui le 2026-11-18**, numéros 4, 5 et 6 gardés (son choix). Ses textes : ceux
  des « Short 4 » à « Short 6 » de `publication-quiz.md`, tels quels.

## Un quiz par jour sur la page test : les quiz 7 à 13 (2026-11-18 et 19)

- **Sa demande** (2026-11-18, après avoir publié le quiz 4 sur la page test) : produire d'autres épisodes pour en publier un
  par jour, comparer le 23 quand les deux pages publient, et ôter le numéro d'épisode des prochains rendus. **Ses choix** :
  sept quiz, du 21 au 27 novembre ; les quiz 5 et 6 refaits sans numéro (un chronomètre à sa place, PR #59) ; un dessin pour
  chaque épisode ; les trois formats en alternance.
- **Fait le 18** : une série à part, `ma3ak` (`content/trial/ma3ak.yaml`, signée `@ma3ak.5.thawani` par son `handle`), pour
  que son rendu ne touche aucune vidéo validée du quiz ; sept scripts (`docs/scripts/quiz.md`), **validés par lui** (le quiz 13
  avec 20:39 récité entier, son choix) ; registre (18 versets, 28 passages de tafsir, proposés), coupes de Tawfiq As-Sayegh
  (80:28-30 posées à la main sur l'enregistrement, une seule respiration), dessins dans `Quiz.tsx` (le barrage et le cuivre,
  le chemin, les braises qui s'éteignent, les plantes et le bétail, la salle de prière, le puits et les moutons, le fleuve et
  le coffre) ; brouillons muets (run 44391880850) refaits une fois (le 13 montrait la mer, contraire à sa réponse) ; **clips et
  dessins validés par lui**. `rules.py` a refusé deux fois un tafsir qui expliquait un verset non récité : remplacés.
- **La voix, le 19** : quatre requêtes (run 44485664240), passées alors que deux autres sessions en avaient fait sept ce matin-là
  (la limite du jour semble au-dessus de 10). Un run de voix en annulait un autre en cours (`cancel-in-progress`) : la prise
  déjà faite était perdue et comptée ; désormais le second attend. Chaque phrase retrouvée (91 % ou plus) ; « سقى لهم » et
  « قصر » sont dits à l'égyptienne (entendus « سألهم », « أصر »). **Quiz 9** : la voix semble dire « بردًا وسلامًا » (les
  tanwin de 21:69) là où le texte dit « برد وسلام » ; la session proposait de refaire la prise voyellée ; **son choix : la
  garder**.
- **Le rendu** (run 44487100813) : sept vidéos de 0:46 à 1:08, −16,1 à −16,5 LUFS, sans jumeau TikTok (`platforms` d'une série :
  la page test n'est que sur Meta ; `publish.py` n'écrit que ses textes, signés de son nom). Deux défauts vus sur les planches
  et corrigés : la queue du « م » de « ٱلْيَمِّ » touchait sa référence (un mot qui finit par une lettre qui descend est écrit
  plus haut, sa référence 48 px plus bas ; vérifié sur une image rendue dans la session avant le run 44491699532) ; le titre de
  la couverture du 11, à moitié de la taille des autres, sur deux lignes (`\n` dans un titre de couverture, run 44490586411).
  `only` du workflow `film` prend plusieurs shorts séparés par des virgules.
- **Validés par lui le 2026-11-19** (« je valide les 7 vidéos », « je valide les 7 textes ») : voix, couvertures, ambiance,
  montage, titres, accroches et hashtags (`docs/retention/publication-ma3ak.md`). Sources encore proposées.

## La page test publiée seule, chaque jour à 18 h (2026-11-19)

- **Sa demande** : « J'ai ajouté le token meta pour la nouvelle page META_PAGE_TOKEN_5. Je veux que tu commences la
  publication automatique chaque jour à 18h et avec ce token tu peux suivre les stats. » **Son choix** (question à choix) :
  dès ce soir, avec le quiz 5 (la session recommandait le 21, avec le quiz 7, pour avoir de la marge).
- **Fait ici** (PR #63) : `docs/retention/calendar-ma3ak.md`, au format de `calendar.md` (quiz 5 le 19 → quiz 13 le 27,
  puis « à faire ») ; `publish.py --elsewhere ma3ak` écrit `publication-quiz-ma3ak.md`, les textes validés des quiz 4 à 6
  mot pour mot, pour leurs fichiers signés `@ma3ak.5.thawani` (Facebook et Instagram) ; `page-files` prend
  `<doc>:<draft>` : `page-quiz-ma3ak` vient de `quiz-candidate`. Fichiers publics vérifiés octet par octet contre ceux
  qu'il a validés.
- **Fait dans quran-reels** (PR #82) : `themes.yml` avec `page: ma3ak` (une étape qui n'a que ce jeton, son état, son
  ticket d'échec), `config/themes-ma3ak.yaml` (18:00 chaque jour), statistiques dans `insights-ma3ak.json` ; une tâche
  planifiée à 17:41 dans la session planificateur. **Premier essai à blanc** : Facebook propre, Instagram introuvable (le
  compte n'était pas relié à la Page dans le jeton) ; il a relié @ma3ak.5.thawani et refait le jeton en suivant les
  étapes données ; **second essai à blanc propre sur les deux** (droits : aucune correspondance).

## La Page à 18 h aussi (2026-11-19)

- **Sa demande** : « Je veux modifier la publication automatique pour la page principale pour être aussi à 18h ». **Son
  choix** (question à choix) : les vidéos thématiques (19 h → 18 h, du lundi au samedi, à partir du 23 novembre) **et** le
  reel des séries du dimanche soir (19 h 30 → 18 h). Le reel du matin ne bouge pas. Avis donné : aucun chiffre ne dit si
  18 h fait mieux que 19 h (19 h au Caire) ; le gain sûr est la comparaison avec la page test, à la même heure.
- **Fait** : quran-reels PR #83 (`config/themes.yaml`, `config/schedule.yaml`, docs) ; les tâches du planificateur à
  17 h 40 (la Page) et 17 h 42 (la page test, juste après) ; ici `calendar.md` (le paragraphe de l'heure, la ligne du
  quiz du lundi) et CLAUDE.md.


## Les visages permis pour les inconnus (2026-11-19)

- **Sa décision**, en réponse à l'analyse de trois shorts de la chaîne « STICK TO IT » (des bonshommes, la même situation
  rejouée, deux issues ; le plus vu, « Fake Friend vs Real Friend », 2,6 M vues, repose sur les visages) : « j'autorise les
  visages pour les inconnus, et si nécessaire pour montrer la différence ». La règle du 2026-11-15 (une silhouette ou un
  bonhomme sans visage pour un anonyme) devient : un visage simple (yeux, sourcils, bouche) quand l'expression porte la
  différence, sans visage sinon ; rien ne change pour les prophètes, les Compagnons, les personnes connues et les gens
  d'un récit du Coran ou d'un hadith, jamais dessinés.
- **Fait** : CLAUDE.md, `docs/model.md`, skills `new-scene`, `new-theme`, `choose-format`. Sa deuxième demande, explorer les
  sujets qui se font dans ce style, lui est envoyée dans la conversation ; la fiche entre dans `docs/themes.md` après son
  choix. L'analyse des trois shorts entre dans `reference/` quand il les aura envoyés filmés (YouTube refuse le
  téléchargement depuis la session).

## Le style des bonshommes : l'analyse, puis un pilote de trois shorts (2026-11-19)

- **L'analyse** de trois shorts de la chaîne « STICK TO IT », d'après ses enregistrements d'écran :
  `reference/stickman-shorts-analysis.md` (PR #67). Celui des amis a fait 40 à 80 fois mieux que les deux autres.
- **Ses choix (questions à choix)** : un pilote de trois shorts sur les hadiths de la fraternité (`الجليس`, `زي ما تحب
  لنفسك`, `انصره ظالمًا`), sans narration, dans un décor dessiné à part ; les sujets à compteur en réserve. Fiche :
  `docs/themes.md`. Le script (les moments, les étiquettes, les lignes de fin) lui est envoyé avant tout dessin.
- **Validés le même jour** : le nom « الصاحب ساحب » et les trois scripts (`docs/scripts/sahib.md`), `yuhibb` fini sur
  le fragment de 59:9 (« ويؤثرون… »), que la session jugeait nécessaire : sans lui, ce short, le plus doux des trois, n'a
  pas de chute.
- **Puis, le même jour** : les neuf sources au registre (proposées), les trois lectures trouvées dans `bukhari_audiobook`
  et coupées sur les paroles du Prophète ﷺ, les images de style (`video/src/trial/Sahib.tsx`, `SahibStyle`). **Validés par
  lui** (questions à choix) : le style, et les trois lectures.
- **59:9 changé** : le fragment validé (« ويؤثرون… خصاصة ») commençait au milieu d'une phrase, sans signe de pause ; la
  session l'a dit, son choix : réciter le verset du début jusqu'à « خصاصة ۚ » (≈ 25 s ; `yuhibb` passe à environ 1:15).
- **Sa règle, juste après : « ne jamais couper ayah au milieu »** (un verset se récite toujours entier). La session a dit
  ce qu'elle touchait (21 récitations de 18 shorts validés, arrêtées à un signe de pause) ; ses choix (questions à choix) :
  désormais seulement, le stock reste ; 59:9 entier ; 9:71 entier à la place de 5:2 (67 s). Fait : CLAUDE.md,
  `docs/model.md`, `tools/trial/rules.py` refuse `upto` hors des 18 shorts d'avant (`CUT_BEFORE_THE_RULE`, et ses tests),
  le registre (5:2 et son Muyassar remplacés par 9:71), les coupes de Tawfiq (43:67, 59:9, 9:71 ; celle de 5:2 retirée).
  La nouvelle ligne de sens de `nasr` sur 9:71 (« المؤمنين أنصار بعض… بيأمروا بالخير، وبيمنعوا بعض عن الغلط. ») **validée par
  lui** le même jour.

## « الصاحب ساحب » : la production (2026-11-19)

- **Sa demande** : « oui continue », après les scripts, le style, les lectures et les versets entiers validés.
- **Fait** : un segment sans texte (`pause` : un moment joué sans un mot, l'ambiance continue dessous ; prepare.py,
  Trial.tsx, rules.py, script.py, tests) ; les fichiers de la série (`content/trial/sahib.yaml`, `jalis`, `yuhibb`, `nasr`) ;
  l'animation (`video/src/trial/Sahib.tsx` : les décors tirés des images de style, chaque moment dessiné aux secondes de
  sa scène, l'étiquette du moment dans un calque au-dessus du voile, l'appel au partage sur une scène à lui) ; des bruitages
  faits de bruit, sans note (`tools/trial/sfx.py` : braise, scintillement, bouffée, bulle, vibration, moteur, pièces) ;
  deux ambiances de rue de BigSoundBank (CC0 ; Whisper n'y entend aucune parole) ; la voix déclarée absente, comme les
  adhkar (voix `X`, « بدون صوت راوي »). Trois brouillons rendus dans la session, regardés image par image et corrigés (le
  serveur derrière la table, la lanterne et le panneau du bus sous les textes, le rire écrit en arabe), puis le rendu par
  le workflow `film` (voix X).
- **Livré, corrigé, validé (2026-11-19)** : ses corrections (questions à choix) : les débuts des lectures de Bukhari 13 et 2444
  (la session avait laissé le « قال » du lecteur et la fin de son « وسلم » ; Whisper l'entendait, la session l'avait pris pour
  une erreur de reconnaissance), et une affiche plus parlante (« فرصة شغل », une mallette). Rendus de nouveau, vérifiés
  (Whisper entend « لا » et « انصر » en premier), envoyés ; **tout validé par lui** : titres, descriptions, accroches, les neuf
  sources, les trois vidéos. En réserve, placés à la revue avec les mesures de « بص تاني » (son choix).

## « آية وحكايتها » : moins de paroles après le verset, l'exemple joué (2026-11-20)

- **Sa remarque**, le jour où le short 1 (la caravane) est publié par quran-reels : « après le verset on parle trop et
  l'écran est presque le même, et on écrit ce que le narrateur dit… on peut se limiter à dire رَبّنا هو الرازق et enchaîner
  par l'exemple de vie, mais il faut créer la situation dans l'écran avec les personnes avec visage ».
- **Ce que la session a vu** : une planche du short 1 (le même minbar de 0:03 à 1:35, seul le texte change ; le récit dit
  trois fois ; 23 s après le verset sur une image) ; les chiffres des shorts thématiques publiés (durée moyenne regardée :
  Facebook 4 à 8 s, Instagram 8 à 13 s, YouTube 45 à 62 %). **Son avis, franc** : d'accord sur le diagnostic ; garder la
  ligne sur les Compagnons (elle les défend et amène l'exemple) ; des visages seulement dans l'exemple, jamais pour une
  personne du récit ; le texte réduit en sous-titre plutôt que supprimé (on regarde souvent sans le son) ; et sa correction
  aide surtout YouTube : sur Facebook et Instagram on part avant le verset, c'est le début qui compte.
- **Ses choix** (questions à choix) : les 3 shorts restants de la série (le short 1, publié, reste tel quel) et la même règle
  pour tout nouveau script (skill `write-hook`, « After the verse ») ; la narration en sous-titre ; l'ouverture inchangée.
  Puis, sur l'aperçu de chaque short, **les coupes et la scène jouée validées** (« Je valide » × 3) : `duha` 4 répliques
  coupées (« ما كنتش تعرف الكتاب… » gardée pour « وَوَجَدَكَ ضَالًّا »), `hope` 3, `forgive` 3 (la réponse d'Abou Bakr et sa
  limite d'Ibn Kathir restent).
- **Fait** : `drop` dans le fichier d'un short (ce qui sort de toutes les versions, la prise gardée : aucune requête de voix ;
  prepare.py, script.py, rules.py, tests) ; `caption` du layout (Trial.tsx) ; trois décors joués dans le style des bonshommes
  (`video/src/trial/AyahPlayed.tsx` : la du'a et les nuits qui passent ; la porte de la mosquée ; les paroles dans le dos
  puis la bourse tendue), un visage de plus (`cross`, Sahib.tsx). Images fixes rendues dans la session, regardées, corrigées
  (l'homme plus grand que la porte, le tapis sous le sous-titre, la lune, les mains de la du'a), envoyées : **les trois scènes
  et le sous-titre validés par lui** ; l'appel à s'abonner reste en grand (son choix). Rendu par le workflow `film`
  (`only: duha,hope,forgive`, voix D, ajouté à la release brouillon `ayah-candidate`).


## L'audit des vidéos à venir : tout jouer quand on peut, validé vidéo par vidéo (2026-11-21)

- **Sa demande** (2026-11-20) : auditer les vidéos thématiques du calendrier, par date de publication, avec la règle « après
  le verset », et jouer une scène partout où on le peut, sur toute la vidéo, la caravane comprise ; l'audit et ses choix,
  lot par lot : `docs/scripts/audit-apres-verset.md`. Images fixes de chaque lot validées par lui, puis chaque vidéo rendue,
  contrôlée sur sa planche et à −16 LUFS, envoyée, **validée par lui** (questions à choix) : « آية وحكايتها » 1 à 4, la
  caverne 1 à 3, Dhul-Qarnayn 1 à 3 et leurs versions courtes (le 3 refait sans « والسد وقف؟ », sa correction : une coupe
  dans le verset), « سنريهم آياتنا » 2 à 5, « كلمة من القرآن » 1 à 3, « خريطة كلمة » 1 à 3, « بص تاني » 2,
  « لاحظت الفرق؟ » 1 à 3, « سؤال صعب » 1 à 3, « بص تاني » 1 à 3 (B), « مخيّر ولا مسيّر؟ » 1 à 3, « إزاي أعملها؟ » 1 à 4. Tout est
  rendu public (`page-files`) : `ayah`, `kahf`, `qarnayn`, `kalima`, `map`, `signs`, `farq`, `sual`, `lens`, `qadar`, `sahw`.
- **Les années en 123** dans le ciel, le cosmos et l'embryon (son choix : « En 123 dans les 3 signes ») : les répliques, leur
  texte de voix et les crédits scientifiques ; la prise ne change pas (l'alignement retrouve chaque phrase au même temps, et
  entend mieux les années) ; ni couvertures ni textes à coller. Vidéos refaites, validées (« Je valide les 3 »).
- **Le nom de la série** manquait sur une partie des shorts (sa remarque : « il manque parfois le nom de la série, même sur
  certaines vidéos que j'ai validées ») ; « partout où il manque » : « آية وحكايتها », « بص تاني », « إزاي أعملها؟ » et les
  shorts de Dhul-Qarnayn, de la caverne et de « مخيّر ولا مسيّر؟ » ont le badge de « سؤال صعب » (`NAMED`, Trial.tsx) ; planche
  des vingt ouvertures validée par lui. Vidéos refaites, contrôlées, **validées par lui le même jour** (Dhul-Qarnayn d'abord,
  publié du 24 au 26 novembre, puis les autres), et rendues publiques.
- **« سؤال صعب » 1** : vers 40 s, l'homme était assis au bord du lit « comme sur une chaise » ; il y reste allongé, éveillé,
  et met la main sur sa poitrine à « قلق وحيرة » (scène validée sur images, puis la vidéo). **« بص تاني » 2** : il préfère B, celle où il y a
  une personne à la fin, déjà au calendrier ; A, refaite avec la même coupe, est retirée des fichiers (`casts: [figure]` du
  short, publish.py), son choix.

## 2026-11-21 · YouTube : titres en arabe d'abord, vignettes dessinées

- **D'où ça vient** : l'export « Contenu » de YouTube Studio (4–20 nov.) et une lecture de l'API YouTube Analytics par
  quran-reels (`insights.yml`, `youtube_detail`). 86,7 % des vues viennent du fil des Shorts (la vignette n'y compte pas),
  10,6 % de la recherche, toutes les recherches en arabe ; 74 % des vues de pays arabophones, aucun pays anglophone
  dans les 15 premiers. Le film de Moussa et al-Khadir : 74 % de ses vues en vidéo suggérée, 6 963 impressions, 2,54 %
  de clics (sa vignette à trois panneaux, sombre, lue à 170 px). Les shorts thématiques perdent leurs spectateurs entre
  5 et 10 s (le bateau : de 100 % à 41 %, sur la promesse « والسبب… هيغيّر نظرتك »).
- **Ses choix** : les titres YouTube en arabe d'abord (vidéos thématiques et reels ; `publish.py` : `youtube_title`,
  chiffres 123 ; les blocs « YouTube · Titre » des vidéos pas encore sur YouTube réécrits, rien d'autre : les fichiers
  entiers régénérés auraient perdu la durée des versions courtes et changé des descriptions validées) ; pour le film de
  Dhul-Qarnayn, « قصة ذو القرنين: 3 اختبارات للقوة · The story of Dhul-Qarnayn: 3 tests of power » (parmi quatre
  propositions ; la sienne, « 3 دروس… هتغيّر نظرتك », déconseillée : promesse générique, celle où le bateau perd ses
  spectateurs) ; **des vignettes dessinées pour elles-mêmes** : un premier essai fait d'images du film publié, puis
  le code d'une vignette tirée du film propre (`TrialThumbFrame`, `clean`, `at`) ; sa correction : « il ne faut pas toujours
  choisir des images du film, on essaie de créer une » image, « entièrement dessinée » parmi trois façons. Trois scènes
  dessinées (`ThumbArt.tsx` : le barrage chauffé au rouge, le coffre d'or, le soleil dans l'eau sombre), rendues dans la
  session : **« A · le barrage » choisi par lui** (`thumbnail.use`) ; `only: thumbnail` du workflow `film` les ajoute à la
  release brouillon. Et l'amélioration continue, pour toutes les sessions (CLAUDE.md).

## Trois films faits de séries entières : « وتحسبونه هيّنًا », « سؤال صعب », « سجود السهو » (2026-11-21)

- **Sa demande** : « continuer d'avoir un film chaque lundi » (grille validée, `docs/retention/calendar.md`), et pour ces
  films « ne pas se limiter aux répliques de liaison » : travailler le début et la fin, et ce qu'on peut ajouter. Ses choix,
  questions à choix : tous les ajouts proposés (24:15 récité et Bukhari 6478 lu par une vraie voix pour « وتحسبونه هيّنًا »,
  13:28 en conclusion pour « سؤال صعب », l'ouverture sur les oublis du Prophète ﷺ, les deux questions fréquentes et la carte
  qui récapitule pour « سجود السهو ») ; **les trois scripts et la lecture de Bukhari 6478 validés par lui** ; la voix des
  répliques propres, une requête par film (prises `D-trial-<film>-film.flac`).
- **Le 16:9 : « dessins refaits en 16:9 »** (son choix, contre le recadrage de l'image verticale du film « مخيّر ولا مسيّر؟ ») :
  « وتحسبونه هيّنًا », tout dessiné, a chaque scène posée pour le cadre large (`HAYYIN_WIDE`, Hayyin.tsx : `Span`, le mur, la
  rue, les collines, le ciel continuent sur toute la largeur, avec ce qui s'y trouve : fenêtres, maisons, palmiers, arcades,
  sous le texte) ; « سؤال صعب » et « سجود السهو » posent leurs cartes, leur salle de prière et leurs scènes jouées à gauche
  (`wideTall`, Film.tsx), les pièces des scènes jouées et le sol de la salle continuent au-delà du cadre du short
  (`BLEED`, Played.tsx et Sahw.tsx : rien n'en paraît dans un short, son svg s'arrête au cadre), la frise des rak'ahs au-dessus.
  Les films minutent désormais les dessins d'un short sur ses phrases (`phrase`), et le film vertical joue les scènes jouées
  et la frise, ses textes là où le short les met (`layoutOf`). Planches d'images contrôlées par la session : deux éléments
  passaient sous le texte (une villa voisine, un cadre au mur), retirés.
- **La carte qui récapitule** (« سجود السهو ») : les trois erreurs puis, école par école, où vont les deux prosternations,
  d'après l'Encyclopédie koweïtienne 24/238-239 : الحنفي après le salam, toujours ; المالكي avant pour un manque, après pour
  un ajout ; الشافعي avant ; الحنبلي avant, sauf deux cas. La règle de chaque école telle que la page la donne, pas une case par
  erreur : la page ne donne pas chaque cas (le doute chez les malikites), rien n'est inventé.
- **Textes et vignettes** : description et accroche de chaque film proposées (`publish.description`, `publish.hook`) ; le
  fichier d'une série qui porte aussi son film garde la numérotation de ses shorts et dit que les textes du film ne sont pas
  validés (publish.py) ; vignettes : une scène dessinée pour la vignette seule (son choix du même jour, « entièrement
  dessinée » : la chaise vide, le riche éveillé, « 3 ولا 4؟ », `ThumbArt.tsx`), recommandée, et des moments du film.
  Les vignettes « moment du film » (`at`) sortaient toutes sur l'ouverture du film : la composition `TrialThumbFrame` durait
  60 images, et une séquence du film qui commence après n'était jamais montrée ; elle dure désormais autant que le film.
- **Rendus** : workflow `film`, `only: all` pour « وتحسبونه هيّنًا » (les shorts refaits avec le nom de la série, leurs versions
  TikTok, le film), `only: film` pour les deux autres, puis `only: tall` (le film vertical et son jumeau TikTok) pour les trois.
  Contrôlés sur leurs planches (−16,1 à −16,2 LUFS) et envoyés : 6:33, 5:17, 7:14. **Tout validé par lui le même jour**
  (questions à choix) : « je valide les 12 vidéos », « je valide les 3 textes », « les 3 dessinées » (vignettes), « je valide les 7
  sources » (24:15 et ses deux tafsirs, Bukhari 6478, l'Encyclopédie koweïtienne 24/240, 244, 245) ; fichiers rendus publics par
  `page-files`.

## 2026-11-21 · Vignettes dessinées de la caverne et de Moussa et al-Khadir

- **Ses choix** (questions à choix, 2026-11-21, après celle de Dhul-Qarnayn) : pour le film de la caverne (lundi 30),
  « C · 309 ans » (l'arche vue de l'intérieur, 309 en or) et le titre YouTube « قصة أصحاب الكهف: 3 مواقف · The story of
  the People of the Cave: 3 moments » ; pour le film de Moussa et al-Khadir, déjà en ligne, « A · le bateau » et le titre
  « قصة موسى والخضر: مش كل شر… شر · The story of Moses and al-Khidr: what looks bad is not always bad », à changer à la main
  dans YouTube Studio (sa vignette à trois panneaux : 2,54 % de clics sur 6 963 impressions). Six scènes proposées
  (`ThumbArt.tsx` : la caverne éclairée, le trajet du soleil, 309 ans ; le bateau, le mur, la maison), les lignes prises
  des titres validés des shorts ; personne dessiné (le garçon du récit non plus).
- **Le texte d'une vignette se mesure** (`HookLines`, `ThumbFrame.tsx`) : estimée à 0,38 em par lettre, « وقال: مش مني! »
  dépassait son bloc de 30 px et touchait le bord ; les deux lignes sont maintenant mesurées une fois les polices
  chargées et réduites ensemble.

## La page du propriétaire refaite, avec les trois films du lundi (2026-11-21)

- **Sa demande** : « oui fais le » (ajouter les trois films à sa page « Films et shorts à publier »). La page datait du 18 :
  ses aperçus étaient ceux d'avant l'audit (scènes jouées, nom de la série), et elle touchait déjà la limite d'un artefact
  (254 Mio sur 256). Refaite entière depuis les releases publiques `page-<doc>` (les fichiers validés que quran-reels publie),
  plus les trois films du lundi en 16:9 et en vertical.
- **`gallery.py`** : la vignette que YouTube reçoit (`thumbnail.use`), et plus d'arrêt sur les vignettes dédiées ajoutées le
  même jour ; une série dessinée deux fois montre le dessin que le calendrier publie (`published_cast` : « بص تاني » en B) ;
  les aperçus des films à 360 px sur leur petit côté (crf 29, son à 64 kb/s), les shorts inchangés ; la page s'arrête si elle
  dépasse les 256 Mio (243 Mio, 115 fichiers).
- **Le calendrier** : les 19 et 20 novembre barrés, publiés par quran-reels (`themes.json` de sa branche `state`) ; leurs
  vidéos sortent de la page (sa règle du 2026-11-18).

## 2026-11-21 — L'arabe d'abord partout, titres et descriptions

Le propriétaire, dans la session des miniatures : « je veux l'arabe d'abord partout titres et description ». Une autre
session avait compris « l'anglais d'abord sur Facebook, Instagram et TikTok » et l'avait appliqué (PR #83, et quran-reels
PR #100) ; corrigé le même jour.

- `tools/trial/publish.py` : sur Facebook, Instagram et TikTok, le titre écrit la ligne arabe puis l'anglaise ; chaque
  description donne le paragraphe arabe d'abord, la ligne de la série en arabe d'abord, les chapitres « 0:14 <arabe> ·
  <anglais> » (le temps reste en tête pour YouTube ; la relecture des chapitres déjà écrits reconnaît les deux ordres), la
  ligne de la voix IA en arabe d'abord (`arabic_first`).
- Les textes de `docs/retention/publication-*.md` remis dans cet ordre **sans changer un mot** : seulement l'ordre des
  lignes, des paragraphes et des deux moitiés d'une ligne. Régénérés avec le nouveau `publish.py`, ils ne diffèrent que de
  ce qui différait avant (chiffres ١٢٣ des textes validés avant sa règle du 2026-11-17, durées des versions courtes, note de
  validation de la caverne). Les titres YouTube des vidéos déjà en ligne restent tels qu'ils ont été publiés (les
  statistiques de quran-reels reconnaissent ces vidéos par ce titre).
- `tests/test_title_order.py` vérifie l'inverse de la veille : chaque titre Facebook, Instagram et TikTok et chaque
  description commencent en arabe.

## 2026-11-21 — YouTube publié par quran-reels, vidéos thématiques comprises

Depuis le 2026-11-02, YouTube ne verrouille plus en privé ce qu'un projet non audité met en ligne par l'API. Le
propriétaire a choisi (questions à choix, 2026-11-21) que quran-reels mette en ligne lui-même les reels, puis les vidéos
thématiques, shorts et films (quran-reels PR #104 et #106 ; pas d'audit demandé, PR #105).

- Le run `themes` de quran-reels envoie à YouTube, après Facebook, Instagram et TikTok et seulement si Meta a vu la vidéo
  propre, le fichier de la page « À publier » : le short (ou sa version courte) ou le film 16:9, celui-ci sur la
  vérification de son jumeau 9:16 (même son ; sa décision). En public, avec le titre et la description validés de
  `publication-<doc>.md` suivis des hashtags, **jamais les crédits** (« je ne veux pas que les crédits passent dans la
  description ») ; la miniature : `thumbnail.use` d'un film, la couverture d'un short. « Contenu modifié ou synthétique » :
  non (son choix : le narrateur n'imite personne, la description dit déjà que la voix est générée par IA).
- Reste à la main : la « vidéo associée » d'un Short (le film), que l'API n'offre pas.
- Ce que ça change ici : une vidéo du calendrier doit avoir son titre et sa description YouTube validés (sinon elle ne part
  pas sur YouTube, l'alerte le dit) ; une miniature corrigée ne sert qu'une fois `page-files` relancé (les textes, eux, sont lus sur `main`).

## 2026-11-21 — Les vidéos thématiques à 13 h à partir du 27 novembre

Sa capture de YouTube Studio (« Quand vos spectateurs sont sur YouTube ? », 28 jours, heure de France) : très peu de monde
de minuit à 10 h, le pic de 14 h à 16 h en semaine, 13 h le samedi, 17 h le dimanche, encore du monde de 18 h à 21 h. Sur
YouTube, ses reels mis en ligne à la main entre 9 h et 12 h 30 faisaient 1 047 vues à 48 h en médiane, ceux mis entre 19 h 45
et 23 h, 577 (le contenu change aussi : les séries du soir, une ayah). Son choix : le reel du matin ne bouge pas, les vidéos
thématiques passent à **13 h**, une heure avant le pic, **à partir du vendredi 27** (après les versions courtes de
Dhul-Qarnayn, 24-26, pour ne pas mêler les deux essais) ; toutes les plateformes, puisque quran-reels les publie d'un coup
après la vérification de Meta (quran-reels PR #109, `times` de `config/themes.yaml`). Mesuré comme un essai à 48 h.

La session a rappelé ce que dit YouTube : l'heure n'a « a priori pas de conséquences directes sur les performances à long
terme » ; ce qui freine les shorts thématiques sur YouTube est surtout la part regardée (49 % en médiane contre 105 % pour les
reels, 246 vues contre 977) : l'essai des versions courtes reste le levier principal.

## 2026-11-22 — La bande-annonce de la chaîne

Sa demande : une vidéo bande-annonce pour la page d'accueil de la chaîne YouTube, « qui décrit nos contenus de façon animée
et qui attire ». L'avis de la session, donné avant : la page de la chaîne pèse peu (122 vues sur 21 240 du 4 au 21 novembre,
0,6 % ; le fil des Shorts 86,7 %, la recherche 10,6 %), donc un montage léger plutôt qu'un film, en 16:9 pour YouTube et en
9:16 à épingler sur Instagram, TikTok et Facebook. Son choix : « montage seulement », avec la voix du narrateur.

- **Le script** (validé par lui, sept temps, puis un huitième à sa demande) : « « أبابيل »… تعرف معناها؟ » sur le mot
  pris du registre (105:3, ajouté) ; l'extrait de son reel le plus vu (سورة الفيل, 1 709 vues, 105:3 récité en entier par
  Tawfiq As-Sayegh, mots vérifiés par Whisper), puis le crédit du récitateur et l'encadré du Muyassar entourés en or ; un
  point par passage jusqu'à 1887 (compté dans `config/plan.yaml` de quran-reels) ; les histoires dans les vignettes
  dessinées de ses films (`ThumbArt.tsx`) ; les leçons de vie (« إجابات من القرآن والسنة في كل جوانب حياتك », sa phrase,
  et trois scènes jouées par des personnages, muettes et recadrées sans leur texte) ; les dix séries du calendrier sur YouTube
  (sans le quiz d'Instagram, son choix) avec leurs couvertures ; les sources ; « اشترك… ».
- **La voix** ne dit ni « أبابيل » (pas de synthèse vocale sur le Coran) ni le nom du tafsir (sa règle du 2026-11-13) : écrits
  à l'écran. Deux requêtes dans la journée (le texte v1, puis le texte v2 de huit lignes), validés avant chacune.
- **Le 16:9** (sa remarque sur la version 1 : « on ne voit pas bien le contenu ») : le reel filmé de près, la caméra sur le
  verset pendant la récitation puis sur le crédit et l'encadré ; les images verticales trois par trois, côte à côte. Le 9:16
  garde une image à la fois.
- **Fichiers** : `content/trial/trailer.yaml`, `tools/trial/trailer.py` (extraits, mixage à −16 LUFS, `trailerData.ts`),
  `video/src/trial/Trailer.tsx` (compositions `Trailer169`, `Trailer916`) ; rendus dans la session (49,2 s), envoyés dans la
  conversation. Texte YouTube (titre, description, voix IA déclarée, sans crédits) validé par lui. **Tout validé par lui le
  2026-11-22.** À mettre en ligne par lui, puis Studio → Personnalisation → Page d'accueil → « Bande-annonce de la chaîne ».
- **Publiée par quran-reels** (sa demande, la même nuit : « publie-les automatiquement, je gère l'épingle et la bande-annonce ») :
  dimanche 22 à 14 h, comme un film et son jumeau 9:16 (YouTube le 16:9, Facebook et Instagram le 9:16 après la vérification
  de Meta, TikTok en brouillon le jumeau signé `@quran.words.daily`), sa légende courte validée par lui
  (`publication-trailer-9x16.md`) ; les fichiers rendus par le workflow `trailer` dans les pré-releases publiques `page-trailer`
  et `page-trailer-9x16`. L'avis de la session, donné avant : pour une seule publication, la main est plus simple (5 minutes) ;
  son choix : l'automatique, réutilisable à la prochaine version.

## 2026-11-22 · Les légendes Facebook en 400 caractères (la revue du dimanche)

- **Pourquoi** : Meta a marqué la bande-annonce « Qualité du contenu : légendes de qualité » (capture du propriétaire à la
  revue) ; sa liste de qualité veut une légende de 10 à 400 caractères, hashtags compris, et celle de la bande-annonce en
  faisait 408. Trois textes à venir dépassaient aussi : le film « وتحسبونه هيّنًا » (401, 14 décembre), son short 1 (411,
  15 décembre) et le film « سؤال صعب » (404, 21 décembre).
- **Ce qui a été proposé** : retirer le dernier hashtag (refusé par le propriétaire : « je n'ai pas aimé les solutions
  proposées »), puis une ligne de la voix IA plus courte sur Facebook, ou les accroches anglaises resserrées. **Son choix :
  les deux.**
- **Fait** : sur Facebook seulement, « 🎙️ صوت بالذكاء الاصطناعي · AI voice » (35 caractères, au lieu de 52 ;
  `ai_voice_facebook` de `content/publish.yaml`, `hooked(…, platform)` de `tools/trial/publish.py`), dans les légendes
  Facebook de toutes les vidéos pas encore publiées (celles déjà en ligne gardent leur texte) ; les trois accroches
  anglaises resserrées, **validées par lui le 2026-11-22** (« je valide les 3 lignes » : `hayyin`, `sual`, `ghiba`), donc
  aussi sur Instagram et TikTok. Les trois légendes passent à 364, 366 et 374 caractères. `publish.py` s'arrête sur une
  légende Facebook au-delà de `platforms.facebook.max_caption` (400), et `tests/test_facebook_length.py` lit tous les
  textes (la bande-annonce, publiée avant, est la seule exception).
- **Pas régénéré** : `publish.py` réécrirait aussi les numéros de série des descriptions YouTube (« ١ » → « 1 ») et le titre
  YouTube d'une vidéo déjà en ligne ; les textes validés ne sont pas refaits pour autant (règle des chiffres, 2026-11-17).
  Seules les lignes changées l'ont été, dans les fichiers.

## 2026-11-22 · Les bordures : le sol éclairé, essai sur les shorts de la caverne (la revue du dimanche)

- **Pourquoi** : Facebook a noté « Qualité du contenu : vidéo avec bordures » sur deux vidéos (captures du propriétaire à la
  revue). Mesuré par la session : les vidéos thématiques ont, sous l'horizon, une bande presque noire qui ne bouge pas (le sol
  `Land` de `Home.tsx` et les rochers d'encre : 170 à 590 px sur 1920, luminosité du dernier dixième de l'image autour de 6
  sur 255) ; les reels de quran-reels n'en ont plus depuis leur correction du 13 novembre (la colline de la nuit).
- **Décidé par le propriétaire le 2026-11-22** (questions à choix) : le gabarit corrigé, la scène descend sous les
  sous-titres, **essai sur les trois shorts de la caverne** (1er au 3 décembre ; pas sur Dhul-Qarnayn, déjà dans l'essai de
  la version courte), jugé à la revue du 6 décembre ; puis, sur images fixes (ciel de remplacement, faute de clé Pixabay dans
  la session) : « Oui, rends-les ainsi ».
- **Fait** : `LitGround` (`Home.tsx`) et `Land … lit`, un sol de la couleur de la pierre (froide la nuit, chaude au couchant),
  un grain et des plaques de bruit fractal, une lueur sous la crête, trois bancs de brume qui passent chacun à son pas ;
  `Rock … lit` (`Kahf.tsx`), une pierre en dégradé avec son grain, l'entrée de la caverne toujours sombre ; le short 3, les
  parois autour de l'arche en pierre éclairée par l'ouverture, une poussière qui passe dans la lumière. Le dernier dixième
  de l'image passe d'environ 6 à 35 de luminosité ; les scènes jouées (bonshommes) ne changent pas. Seuls les dessins de la
  caverne l'emploient (vertical) ; les autres vidéos et le film 16:9 restent tels quels.
- **Rendu par le workflow `film`** (run 45066355335, les trois shorts, leurs versions TikTok et leurs couvertures, release
  brouillon `kahf-candidate`) : la bande sombre du bas a disparu (0 image sur 70 à 73, contre 57 à 64 avant), les bandes des
  côtés de l'arche du short 3 aussi ; durées inchangées. Reste le haut du short 1, un ciel de nuit presque noir (le clip de la
  fuite), laissé tel quel. **Les shorts 1 et 3 validés par le propriétaire le 2026-11-22** (question à choix : « 1 et 3
  validés, adoucir le 2 ») ; le short 2, dont la pierre chaude faisait des taches, refait avec un grain plus fin et le pied du
  rocher fondu dans le sol (les shorts 1 et 3 rendus à l'identique), à valider sur vidéo avant `page-files kahf`.
- **Le short 2 refait** (run 45070698270 : 1:12, −16,1 LUFS, aucune bande en bas) **validé par le propriétaire le 2026-11-22**
  (« je valide le short 2 », avec sa version TikTok et sa couverture). Les trois shorts de la caverne à sol éclairé sont
  publics (`page-files kahf`) : ce sont eux qui sortent les 1er, 2 et 3 décembre. L'essai se juge à la revue du 6 décembre
  (quran-reels, `docs/insights.md`, `trials`).

## Dhul-Qarnayn sorti de sa page ; le calendrier barré jusqu'au 26 novembre (2026-11-27)

- **Le rappel du 27** (sa décision du 2026-11-17 : « tu supprimes après publication ») : le du'a et Dhul-Qarnayn, une fois
  tous leurs shorts publiés. Le du'a était déjà sorti (barré par une autre session, `published_off`).
- **Vérifié dans `themes.json`** (branche `state` de quran-reels) : du 21 au 26 novembre, tout est publié sur Facebook,
  Instagram et YouTube, TikTok en brouillon (le quiz 1 du 23 : sur Instagram seul, comme prévu). Ces dates sont barrées :
  le 21 (« سنريهم آياتنا » 1), le 22 (la bande-annonce), le 23 (le film de Dhul-Qarnayn et le quiz 1), les 24, 25 et 26 (ses
  trois shorts).
- **Sa page refaite** sans Dhul-Qarnayn, avec des vidéos-témoins de la bonne durée pour les films qui restent ; seul
  `index.html` est envoyé, et quatorze médias sont retirés (Dhul-Qarnayn, le short 1 de « سنريهم آياتنا », le quiz 1),
  soit 39 Mio libérés.

## La revue du 29 novembre : versions courtes et page test arrêtées, un essai d'ouverture (2026-11-29)

Revue de la semaine avec le propriétaire (quran-reels, `docs/insights.md` ; ses choix par questions à choix) :

- **Versions courtes** (Dhul-Qarnayn, 24 au 26 novembre) : aucun gain. Facebook 203 vues à 48 h contre 207 pour les shorts
  entiers, Instagram 115 contre 130 ; YouTube regardé à 26-36 % contre 55 %. La question la plus forte placée en tête
  (`open_with`) n'a pas fait passer plus de monde les 3 premières secondes. **Son choix : le short entier partout**, plus de
  `cut` pour le stock.
- **Page test « معاك 5 ثواني »** : ses 9 quiz font les mêmes chiffres que les shorts de la Page (Instagram 123 contre 125,
  Facebook 210 contre 207). **Son choix : une seule Page**, plus rien produit pour la page test (sa tâche de publication est
  désactivée côté quran-reels).
- **Le point faible est l'ouverture** : sur Facebook, au début de la courbe, une vidéo thématique garde 40 % de ses
  spectateurs contre 82 % pour un reel récité ; sur YouTube, 35 % sont partis au premier quart. La bande-annonce, ouverte sur
  une question sur un mot (« أبابيل… تعرف معناها؟ »), est la seule vidéo qui a percé sur Instagram (1 304 vues). **Son choix :
  un essai d'ouverture sur 3 shorts du stock**, proposé par la session (le mot ou le verset à l'écran, une question courte),
  validé par lui avant toute requête de voix ou tout rendu.
- **L'écran du mot, fait le même jour** : les trois écrans validés par lui (question à choix : « Je valide ces 3 écrans » :
  «عَلَقَةً» de 23:14 devant `womb`, «لَكَنُودٌ» de 100:6 devant `kanud`, «هَلُوعًا» de 70:19 devant `haluu`, avec la question
  « الكلمة دي… تعرف معناها؟ » de la voix D déjà validée pour les reels). L'outil : `opening` du fichier d'un short
  (`docs/model.md`), `prepare.py`, `OpeningText` de `Trial.tsx`, la règle de `rules.py` et son test. Vu sur images de
  brouillon : le dessin de la première scène passait sous la question (le mot « كنود » dessiné par `kanud`, le bol de
  `womb`) : il attend que l'écran s'en aille ; Amiri dessine « » comme deux parenthèses : le mot seul. Les vidéos refaites
  sont à valider par lui avant `page-files`.
- **Les trois vidéos refaites validées par lui le 2026-11-29** (question à choix : « Je valide les 3 vidéos ») : rendues par
  le workflow `film` (runs 46264887987 pour `womb`, 46264890278 pour `kanud` et `haluu`, avec leurs versions TikTok), l'écran
  de 3,2 s (la voix tient sa pause sur « … » : 2,5 s annoncées, 3,2 s rendues, dit avant sa validation), −16,1 et −16,3 LUFS ;
  `womb` 2:06, `kanud` 1:25, `haluu` 1:04 (`opening.validated` : `what: [screen, video]`), puis `page-files signs kalima`.

## TikTok, une chaîne à part (2026-11-29)

À la revue, sur ses captures TikTok : le public est celui de la région du compte (l'Europe, des musulmanes de 18 à 34 ans
qui ne comprennent pas l'arabe), qui aime à la première seconde et part après 2 à 4 s, quelle que soit la langue. **Ses
choix** : TikTok sort de la publication automatique (quran-reels PR #136) ; une chaîne à part, narration en anglais et
sous-titres en français ; un pilote de quatre vidéos (Abou Lahab, Younous et « كنود » refaits ; Maryam sous le palmier,
neuf), de 61 à 75 s. Le plan : `docs/tiktok.md`.

- **Le pilote, le même jour** : Hamidullah au registre (`text_fr` des 240 versets, `content/policy.yaml`), Maryam au registre
  (19:23-26, al-Muyassar et as-Sa'di, proposés) et sa coupe par Tawfiq ; les versions dans une autre langue (`lang`,
  `subtitles`, `drawing` d'un fichier : `docs/model.md`) ; la voix Algieba d'Abou Lahab, Younous et « كنود » (run
  46282894885, 3 requêtes, répliques reconfirmées par lui, chaque phrase retrouvée) : 75,0 s, 61,2 s, 61,4 s (`tail`).
  **Peu de texte à l'écran**, sa demande (« Il faut bien optimiser le texte écrit sur les écrans ») et son choix « une
  phrase à la fois » : la phrase dite en grand et son morceau de sous-titre français ; pendant un verset, l'arabe et
  l'anglais seuls ; les crédits sur le dernier écran et dans la légende. Hamidullah n'est donc plus à l'écran. Maryam :
  **19:23 puis 19:26**, son choix (les réponses reposent sur as-Sa'di à propos de 19:26 ; la session avait d'abord proposé
  19:23-24, ce que la règle `rests_on` refuse : son erreur, corrigée) ; un palmier à contre-jour sous la lune, le ruisseau
  et les dattes quand 19:26 est récité, l'aube ; brouillon d'environ 81 s, sa voix un autre jour. Textes TikTok proposés
  (`docs/retention/publication-tiktok.md`) ; le test « l'arabe d'abord » ne lit plus les textes de la chaîne en anglais.
- **Une semaine pleine, quatre styles de plus (2026-11-29 et 30)** : sa demande (« add two other episodes to complete a 7
  days schedule… use others styles ») ; ses choix : les quatre styles, du samedi 5 au mardi 8 décembre. Le quiz « Who said
  it? » (`qalaha-en`), « Did you notice? » (`rizq-en`, 6:151 récité entier : 1:49), « Hard question » (`dank-en`, avec les
  scènes jouées de l'audit), les deux amis (`jalis-en` : les six moments sans un mot, le sens de Bukhari 5534 dit par le
  narrateur au discours indirect). Scripts validés le 2026-11-29 (`docs/scripts/tiktok-styles.md`), voix sur deux jours
  (quota : deux le 29, deux le 30), vidéos validées par lui (« I validate both », deux fois), au calendrier du 5 au 8
  décembre, fichiers publics (`page-tiktok`, PR #103 et #104). Trois défauts trouvés sur les planches et corrigés : le
  français d'un verset suivait l'anglais par le numéro des morceaux et dérivait (6:151) ; il suit maintenant la part du
  verset, sans jamais passer devant. Les panneaux anglais du face-à-face couvraient le sous-titre ; ils sont resserrés.
  L'écran de fin de deux mises en page montait sur le nom de la page (`Layout.finale`). Plus longues que le pilote (1:20 à
  1:52) : les versets entiers ; la rétention dira s'il faut des sujets aux versets plus courts.

## « بس ربنا قال », le bonhomme d'Instagram (2026-11-30)

Sa demande : explorer le style d'un reel arabe qu'il a envoyé (un bonhomme à tête de verre devant un décor peint, une
bulle), pour les vidéos thématiques d'Instagram, en reprenant ce qui a fait marcher la bande-annonce (1 304 vues à 48 h
contre 110 à 157, 10 partages, 36 abonnés Instagram en un jour). Ses choix, par questions à choix : le verset reste récité
par Tawfiq (la session a refusé qu'une voix de synthèse le dise) ; le sens d'un hadith peut être dit par le narrateur
(l'exception TikTok étendue) ; on laisse tomber le déroulé des huit temps ; les décors peints par **FLUX.1-schnell**
(open source, gratuit) ; la voix D ; quatre situations (57:23, 94:5-6, 13:28, 53:39-40).

- **Le short 4 changé par la session** : as-Sa'di et al-Muyassar lisent 53:40 comme l'effort « vu dans l'au-delà », pas
  une réussite ici-bas ; « تعبت ومفيش نتيجة » est devenu « تعبت ومحدش شايف » (validé par lui).
- **La voix a dit un verset** : dans la prise de `saay`, Gemini a récité 53:39 après « بس ربنا قال: », hors du texte.
  Coupé de la prise ; `tools/audio/align.py` signale désormais toute parole hors du texte (test, skill `narration-takes`).
- **53:40 chez Tawfiq** : il enchaîne avec 53:41 sans s'arrêter ; coupé dans le creux avant « ثم ».
- **Les décors** : `content/sets/bonhomme.yaml`, `tools/trial/sets.py`, workflow `sets` (stable-diffusion.cpp sur le CPU du
  runner, une tâche par décor, 22 à 28 min par image, release `bonhomme-sets-candidate`). Proche de la photo même avec
  « Pixar style » ; une demande « peinte » donne le style de la référence : **B, peint, pour tous** (son choix).
- **Le dessin** : `video/src/trial/Bonhomme.tsx` (le bonhomme de face, ses visages et ses poses, un lit, un bureau, une
  voiture, la notification) ; `bubble` dans un layout de `Trial.tsx` (la narration dans une bulle crème, l'anglais dedans).
- **La légende** dit la voix et les décors générés (`publish.lines` d'une série, `tools/trial/publish.py`).
- **Tout validé par lui le même jour** : scripts, vidéos, décors, nom de la série, légendes courtes, puis les textes
  YouTube, les couvertures et les sources de 53:39-40. Le nom de la série en haut à gauche de chaque short, à sa demande
  (`NAMED`). Les descriptions ne citent plus un verset tapé à la main (la sourate et la référence seulement : erreur de
  la session, corrigée avant sa validation).
- **Au calendrier les dimanches 6, 13, 20 et 27 décembre à 13 h**, sur Facebook, Instagram et YouTube Shorts (son choix :
  « les dimanches, et ajoute aussi YouTube Shorts »). Rendus par le workflow `film` (run 46497744836), publics par
  `page-files` (`page-bonhomme`). La tâche planifiée des vidéos thématiques tourne désormais tous les jours (un jour sans
  vidéo ne publie rien). `publish.py` nommait « Facebook et Instagram » sur la ligne des fichiers d'une série sans
  TikTok : YouTube n'aurait jamais été publié ; trouvé par `quran-reels themes check`, corrigé (PR #108).


## Le pilote des accroches : six shorts, deux noms, une semaine le matin sans reel (2026-12-02)

Sa demande : « d'autres vidéos avec différents styles, surtout pour le hook », des idées reprises de book-vs-science, aussi
pour TikTok ; sur le style, « plus d'animation que de texte et de bla-bla, des scènes qui montrent l'idée ». Story-boards,
choix et validations : `docs/scripts/accroches.md`.

- **Six shorts** : trois accroches (le défi « جرّب: … », la croyance « بيقولوا… بجد؟ », l'aveu « أنا… »), chacune une fois
  en bonhomme et une fois dans un autre style (écran partagé, typographie animée) ; six idées de book-vs-science sans livre
  ni étude (l'échec qui se répète, l'argent, l'effort, la tristesse, les choix, les rumeurs). Dessins
  `video/src/trial/Hooks.tsx`, décors peints par FLUX (`content/sets/accroches.yaml`), un hadith montré sur sa carte et
  son sens dit (son choix). **Tout validé par lui le 2026-12-02** : vidéos, couvertures, textes, les onze sources.
- **Écarts dits avant sa validation** : l'écran partagé côte à côte (son choix, la bulle prend le haut), `kabad` sous le
  sommet, la carte d'`istikhara` (l'instruction de Bukhari 1166, pas le du'a). Corrigé sur les images : la carte d'un hadith
  tient dans la place qu'elle a (`cardRoom`), les crédits en bas, le trou et le scorpion de `juhr`, la silhouette qui prie.
  `publish.py` ne crédite plus deux fois un hadith montré puis dit (test).
- **Deux noms** (son choix) : « بس ربنا قال » pour les quatre qui ont un verset (`accroches.yaml`), « والنبي ﷺ علّمنا » ·
  « The Prophet ﷺ Taught Us » pour `juhr` et `istikhara`, qui n'ont qu'un hadith (`nabi.yaml` : un document à part, donc
  une playlist YouTube à part ; la session a relevé que « mais Allah a dit » n'y était pas vrai).
- **Une semaine le matin sans reel** (sa décision : « pauser pendant une semaine les reels de récitation la semaine
  prochaine et tester ces vidéos thématiques à partir du lundi ») : les six à 7 h 30 les 7 à 10, 12 et 13 décembre, partout
  (son choix, contre l'avis de la session : sur YouTube le reel du matin fait 907 vues à 48 h en médiane, un short
  thématique 276 ; sur Instagram 6 contre 128), Al-Kahf garde son vendredi 11 ; `calendar-matin.md`, et dans quran-reels
  `config/themes-matin.yaml` (`page: matin`, PR #147). **Numérotés dans l'ordre de sortie** (son choix) : « بس ربنا قال » 2
  à 5 le matin, les bonshommes des dimanches 13, 20 et 27 décembre deviennent 6, 7 et 8 (badges refaits).
- **Les versions anglaises** pour la chaîne TikTok : textes validés, courtes comme en arabe (son choix) ; voix et rendus à
  faire.

## Les heures : 10 h le matin, 16 h les vidéos thématiques (2026-12-02, à partir du 3)

Le propriétaire, le soir du 2 décembre : « Je veux changer les heures pour 10h et 16h ». Ses choix, par une question à
choix : le matin (le reel de récitation, et les shorts des accroches du 7 au 13 décembre) passe de 7 h 30 à **10 h**, la
vidéo thématique de la Page de 13 h à **16 h**, dimanche compris (les bonshommes) ; **dès le jeudi 3**. Le reel du
dimanche soir reste à 18 h, la chaîne TikTok à 11 h.

Ce que la session lui a dit avant (médianes à 48 h) : pour le matin, les chiffres vont dans son sens sur YouTube (443 vues
vers 7 h 30 par le run, 4 reels, contre ≈ 950 à 1 100 de 9 h à 12 h quand il les mettait en ligne à la main ; la langue et
les sous-titres ont changé le même jour, une piste) ; pour 16 h, rien ne dit pour ni contre : l'essai de 13 h n'avait que
1 ou 2 vidéos par plateforme, comme celles de 18 h, et 16 h tombe à la fin de la plage où ses spectateurs YouTube sont là
(14 h à 16 h en semaine), pas au début.

Fait : quran-reels (PR #148 : `config/schedule.yaml`, `config/themes.yaml`, `config/themes-matin.yaml`, l'essai de
`config/insights.yaml`, les tâches du planificateur à 9 h 42, 9 h 43 et 15 h 40) ; ici, `calendar.md`, `calendar-matin.md`,
`docs/scripts/accroches.md` et ce fichier. Les fichiers des accroches (`page-accroches`, `page-nabi`) et des bonshommes
renumérotés (`page-bonhomme` : 1, 6, 7, 8) sont publics le même soir.

## « فاهمينها غلط » : produite et validée ; la carte d'un hadith dite, plus muette (2026-12-03)

**Ce qu'il a validé le 2026-12-03**, par des questions à choix :
- **Les quatre shorts** de « فاهمينها غلط » (القوي, اللي يسأل عليّا, الصدقة, المسكين), produits après les story-boards du 2 :
  - voix (4 requêtes, run 47063552550) ;
  - décors peints ;
  - rendus.
- **Leurs textes** et le nom anglais « Got It Wrong ».
- **Leurs 12 sources.**
- **Les six accroches en anglais** de la chaîne TikTok (Short 10 à 15, numérotés après le stock) : vidéos, légendes et dates,
  une par jour du 9 au 14 décembre (`calendar-tiktok.md`).

**Sa correction sur les vidéos** : « J'ai des doutes que la carte qui affiche le hadith silencieux peut être mauvais ; pourquoi
pas on affiche le hadith et le narrateur dit ce qu'il dit maintenant [dans] la scène suivante ».
- **La session était d'accord** : la carte muette durait de 4,4 à 12,8 s (Bukhari 1479).
- **Fait** : une narration qui suit une carte peut porter `on_card: true` (`tools/trial/prepare.py`, `Trial.tsx`). Elle est dite
  pendant que la carte reste à l'écran :
  - la carte dure le temps de la voix, 0,6 s avant et 1 s après ;
  - ses répliques ne s'écrivent pas ;
  - la traduction du hadith avance sous lui.
- **Le prix, dit au propriétaire** : sans le son, on lit le hadith et sa traduction, plus notre reformulation.
- **Durées** :

  | Short | Avant | Après |
  | --- | --- | --- |
  | القوي | 1:02 | 0:57 |
  | اللي يسأل عليّا | 0:52 | 0:47 |
  | الصدقة | 0:58 | 0:55 |
  | المسكين | 1:16 | 1:04 |

- **Vidéos refaites validées** : « Je valide les 4 et la PR #112 ».

**Le même défaut dans le pilote des accroches** : quatre shorts arabes déjà validés avaient une carte muette de 4 à 8 s, ainsi que
leurs quatre versions anglaises :
- juhr et istikhara (« والنبي ﷺ علّمنا ») ;
- ghina et huzn (« بس ربنا قال »).

La session l'a signalé. Sa réponse : « Oui, les 8, avant le 7 ».
- **Refaits** sans requête de voix (mêmes prises, `on_card`), contrôlés sur leurs images :

  | Short | Avant | Après |
  | --- | --- | --- |
  | juhr | 0:32 | 0:29 |
  | istikhara | 0:30 | 0:25 |
  | ghina | 0:39 | 0:35 |
  | huzn | 0:49 | 0:42 |
  | juhr, ghina, huzn, istikhara en anglais | 0:30, 0:43, 0:54, 0:32 | 0:27, 0:40, 0:48, 0:28 |

- **Les quatre arabes validés** le même jour : « Je valide les 4 et la PR #113 » ; fichiers publics (`page-nabi`,
  `page-accroches`) avant le 7.
- **Les versions anglaises : un défaut signalé par la session**. Partout ailleurs, la phrase du narrateur a sa ligne française
  sous l'anglaise ; pendant la carte, on ne lisait plus que l'arabe et la traduction anglaise du hadith : un spectateur qui ne
  lit que le français perdait environ 5 s de sens, sur une chaîne faite pour les musulmans d'Europe. Sa réponse : « Ajouter
  la ligne française ». Fait : sous la traduction anglaise de la carte, la ligne française du narrateur, plus petite, phrase
  par phrase quand il la dit (`ReadingText`, `told`) ; les quatre rendus refaits (run 47079700495 : 0:26, 0:39, 0:47,
  0:27), validés le même jour : « Je valide les 4 et la PR #114 » ; publics dans `page-tiktok` à la place des versions à
  carte muette.

**La date de « فاهمينها غلط »** se choisit à la revue du 13 décembre (son choix du 2).


## Sa page mise à jour : le calendrier barré jusqu'au 2 décembre, les séries nouvelles ajoutées (2026-12-03)

- **Sa demande** : « Can u update the artifact » (la page « Films et shorts à publier »).
- **Vérifié dans `themes.json`** (branche `state` de quran-reels) : tout est publié du 27 novembre au 2 décembre. Ces dates
  sont barrées : le 27 (« آية وحكايتها » 2), le 28 (« سنريهم آياتنا » 2), le 30 (le film de la caverne et le quiz 2), le
  1er et le 2 décembre (les shorts 1 et 2 de la caverne). Leurs vidéos sortent de la page (14 médias retirés). Le 3, le
  short 3 de la caverne, publié à 15:41 (le run de 15:40, `early_minutes`), barré dans la foulée : la caverne est sortie de
  la page.
- **Ajoutées**, depuis leurs fichiers publics `page-<doc>` :
  - « بس ربنا قال », le bonhomme du dimanche (shorts 1, 6, 7, 8) ;
  - ses shorts du matin, 2 à 5, et « والنبي ﷺ علّمنا » 1 et 2, avec la carte du hadith dite ;
  - « فاهمينها غلط » (4) ;
  - « الصاحب ساحب » (3), validée le 19 novembre, en réserve, qui n'y était pas.
- **Rafraîchis** : les shorts refaits avec l'écran du mot (le 29 novembre) : `kanud`, `haluu`, `womb`. Les autres vidéos
  déjà sur la page n'ont pas changé : vidéos-témoins de la bonne durée, jamais envoyées. Seuls `index.html` et 46 médias
  sont envoyés.
- **`gallery.py`** :
  - un short prend le numéro sous lequel il est publié (`publish.part` : le dimanche 1, 6, 7, 8, que nomme le « Short 6 »
    du calendrier), pas sa place dans le fichier ;
  - une série sans TikTok ne nomme plus de jumeau ;
  - deux fichiers de la même série (« بس ربنا قال ») ont chacun leur ancre ;
  - test : `tests/test_gallery_calendar.py`.
- **La grille de la semaine** de `calendar.md` nomme le dimanche du bonhomme (6 au 27 décembre) : elle disait encore « rien ».
- Les shorts du matin (7 au 13 décembre) sont dans `calendar-matin.md`, que la page ne lit pas : leurs cartes y sont, sans
  ligne au calendrier de la page.

## « تخيّل لو… » : une série de sketches et son film ; les règles d'écriture évoluent (2026-12-02)

Le propriétaire : « une nouvelle idée de série thématique très bien animée qui peut être un très bon film sur YouTube »,
puis trois vignettes de sketches égyptiens en bonshommes à grosse tête : « si possible utiliser ce style ». La session a
d'abord dit ce que disent les mesures (les films 16:9 font 3 à 297 vues sur YouTube, les shorts thématiques 414 en
médiane, 87 % des vues viennent du fil des Shorts ; dix shorts de bonshommes validés ne sont pas encore sortis), puis
proposé trois idées. **Ses choix, par des questions à choix** : les trois (« تخيّل لو… » d'abord, les paraboles jouées,
Yusuf en trois chemises) ; des visages très expressifs pour les anonymes seuls ; tout produire sans attendre les mesures
(contre l'avis de la session). Pendant l'écriture, sa consigne : « les règles d'écriture ne doivent pas être figées, elles
doivent être évolutives, et c'est pour ça que j'explore toujours de nouvelles séries » : écrite dans `CLAUDE.md` et en
tête du skill `write-hook` (les temps d'un short sont l'état validé d'un modèle, pas une loi ; les règles obligatoires, le
« je valide le script » avant la voix et les mots refusés ne bougent pas ; chaque série écrit ce qu'elle change).

Fait : la fiche des trois idées (`docs/themes.md`) ; « تخيّل لو… » écrit dans sa forme (le souhait en titre, un sketch
dans une bulle d'imagination, le verset entier, deux phrases de sens) : `content/trial/takhayyal.yaml`, `tharwa`,
`daawa`, `sarmad`, les quatre textes de voix (136 à 139, renumérotés 140 à 143 le 2026-12-03 : une autre session avait pris ces numéros), le story-board `docs/scripts/takhayyal.md` ; six versets et dix
passages de tafsir au registre (proposés), les six coupes de récitation vérifiées ; `rules.py --draft` : 0 erreur.
Estimations : 1:04, 1:09, 1:02, le film 5:20. **Envoyé à valider le 2026-12-02 ; aucune requête de voix.** Le hadith de
Muslim sur le du'a de colère n'est pas cité : hadith-api le donne sans numéro, l'outil du registre ne sait pas l'inscrire.

## « تخيّل لو… » : le script validé, la voix des trois shorts (2026-12-03)

**Ses réponses, par des questions à choix** : pour le script, « إلهي… a changé et je valide le reste », lu comme
« إلهي… » à changer et tout le reste validé (dit ainsi dans la conversation, sans objection) ; le héros : « هاني » ; le
hadith de Muslim sur le du'a de colère : « sans le hadith ». Il n'a pas dit pourquoi « إلهي… » le gênait : trois
remplacements proposés, **son choix : « يا رب… »**, la formule des deux gags d'avant, coupée de même (`daawa`, réplique
`kid`). Le refus est noté dans `content/wording.yaml` (`ilahi`) et dans la table du skill `write-hook`, avec notre
lecture donnée comme telle.

Fait : `script_validated` inscrit dans `tharwa`, `daawa`, `sarmad` et `takhayyal` ; les textes de voix renumérotés 140 à
143 (une autre session avait pris 136 à 139 sur sa branche le même matin) ; **quatre requêtes de voix demandées, trois
faites** (run `voice-test` 47068644784 : `tharwa` 43,9 s, `daawa` 46,5 s, `sarmad` 41,5 s ; chaque phrase retrouvée par
`align.py`, rien dit hors du texte, la voix s'arrête bien après la phrase qui amène le verset). La quatrième, les
répliques propres au film, a été refusée (429 : dix requêtes par jour ; l'autre session en avait fait six à 00:06, heure
du Pacifique). **Redemandée seule 25 minutes plus tard, elle est passée** (run 47072321144 : 76,0 s, chaque phrase
retrouvée, rien dit hors du texte) : le compteur du palier gratuit n'est pas strict, comme le dit le skill
`narration-takes`. Dix requêtes dans la journée, dont quatre ici. Reste : les images de style du nouveau bonhomme, à lui
montrer avant d'animer.

## « تخيّل لو… » : le film sait jouer un sketch, le premier short animé en brouillon (2026-12-03)

Sans attendre les décors peints (deux runs `sets`, plus d'une heure sur le runner), le travail qui ne dépend pas de son
choix :

- **Le film** joue ce que les sketches demandent : un moment sans texte (`pause`) et les bruitages (`sfx`) d'un segment,
  repris d'un short avec sa réplique (`tools/trial/film.py`, `Film.tsx`) ; un bruitage nouveau, `crack` (l'écran qui
  casse), et un test qui refuse un son qu'aucun code ne fait ; `script.py` liste la pause d'un film. Le film se prépare en
  brouillon (5:30) ; chaque réplique reprise nomme sa scène.
- **Une ambiance du catalogue** sous chaque short (le vent dans un arbre, une rue, la campagne la nuit).
- **Le style** : `video/src/trial/Takhayyal.tsx` (la tête ronde et ses treize visages, le corps, les titres jaunes et
  rouges, les bulles, la bordure de nuages, les accessoires), la police Cairo Black (OFL) ; cinq images de style envoyées
  sur fond uni. Les premières avaient « ؟ » au lieu du « ؟! » du story-board validé et la scène de la supplication sous le
  titre du short 3 : corrigé (les premières images comme le story-board, le gag à part).
- **Le short 1 animé en brouillon**, ses onze scènes calées sur les phrases de la voix (`sketch()`, `docs/model.md`) :
  toute la narration en sous-titre, coupes franches, la bordure de nuages qui éclate au réveil, un voile sous le verset
  seulement. Sur fonds unis en attendant son choix du rendu des décors (dessin animé ou peinture).

Rien n'est validé par lui : le style, les décors et l'animation lui sont montrés ensemble.


## « تخيّل لو… » : les shorts 2 et 3 animés, les décors peints dans deux rendus (2026-12-03)

- **Les shorts 2 et 3 animés en brouillon** (`DAAWA`, `SARMAD` de `Takhayyal.tsx`) : la colère qui gonfle la tête, la
  voiture qui prend feu au mot « فولّعت », le sol qui s'ouvre, l'image arrêtée en gris où seul l'enfant garde ses
  couleurs (« استنى. »), le verset sur un voile, puis le câlin ; la nuit qui dure (le réveil endormi qu'il supplie, la
  plante fanée, la fenêtre où le jour revient avec le sens du verset). Ce que le moule a gagné : `dreams`, `grey`, `veil`,
  et `said` (une phrase comptée sur toutes les narrations d'une scène). Les gags et leurs bruits sont posés sur la phrase
  de la voix (`at(n)`, `"phrase N"`), plus sur une seconde comptée avant la prise.
- **Corrigé sur les planches** : le titre de la première image passait sous le badge de la série (descendu à 470) ; la
  dernière réplique s'écrivait sur la tête ou la fenêtre (rien au-dessus de 780 dans cette scène) ; les mains du trou
  cachées derrière la tête ; l'horloge derrière la tête ; la plante sous la bordure.
- **Les trois premiers décors peints** (run 47069717621, deux rendus chacun : `cartoon`, `paint`) sous les images de
  style. Vu là : chaque décor peint avait son lit, sa fenêtre et son réveil, et la scène dessine les siens : **en double**.
  Les décors des scènes animées sont donc repeints sans eux (`room-morning`, `room-night`, `room-dawn`), avec les cinq qui
  manquaient (`terrace`, `villa-door`, `salon-gold`, `meeting-room`, `living-night`) : run 47081251676, les deux rendus.
  La rue peinte en `paint` a une voiture au fond malgré la consigne : à repeindre s'il choisit ce rendu.
- **Brouillons de textes** : une accroche par short (`publish.hook`, non validée) et la description du film.

Rien n'est validé par lui : le style du héros, le rendu des décors et l'animation lui sont montrés ensemble.


## « تخيّل لو… » : le film prêt à jouer en 16:9 et en vertical, sur fonds unis (2026-12-03)

- **Le film préparé avec sa voix** (5:08, quatre prises : les trois shorts et ses répliques propres) et regardé d'un
  bout à l'autre sur des planches (une image toutes les 1,5 s en 16:9, toutes les 3 s en vertical).
- **Le cadre 16:9** : la scène du short à 0,78 au milieu d'un décor large (à 0,83 les titres et les badges sortaient
  en haut), la bordure de nuages plus fine, le sous-titre ancré en bas sur une ligne (`caption.flow`), le chapitre et
  le nom de la page cernés ; le titre de la première image, trop haut, se pose à côté du héros (`wide`).
- **Corrigé sur les planches** : aucun voile sous les versets du film (le voile est maintenant automatique sous tout
  verset, `reciting`, dans les shorts aussi) ; un gag décalé d'une phrase quand le film dit sa propre réplique avant
  celle du short (`reused`) ; l'histoire suivante visible 0,35 s avant sa phrase (coupe nette) ; **la scène du jour
  sans fin, propre au film, n'était pas dessinée** (40 s sur la première image du short) : `noon` (le soleil qui ne
  bouge pas, l'horloge qui tourne, les piles de travail, l'oreiller sur la tête).
- **La référence du tafsir sous une réplique de sens** s'écrit maintenant dans ce film (`refs`). **Constaté** : les
  films d'avant ne l'écrivent pas (seuls leurs shorts) ; laissés tels quels, à lui dire.
- **Limite dite franchement** : ce 16:9 est la scène du short au milieu d'un décor large (le héros fait environ 44 %
  de la hauteur). Des scènes recomposées pour le 16:9, le héros plus grand, feraient un meilleur film YouTube, pour
  environ une journée de travail : sa décision, sur images.
- Le film vertical (Facebook) joue les mêmes scènes dans le cadre du short ; son chapitre et le nom de la page cernés.

Rien n'est validé par lui. Les décors peints sans meubles (run 47081251676) attendent derrière le décor large d'essai
(run 47069735693).


## « تخيّل لو… » : la caméra du film, et ce qu'ont appris les premiers décors peints (2026-12-03)

- **La limite dite au-dessus est levée** (sans le lui demander : dans le sens de son choix d'avant, « dessins refaits
  en 16:9 » ; à lui montrer sur images) : chaque scène du film a son plan (`cam: [z, x, y]`, `toward` pour passer d'un
  plan à un autre sur un mot), et ce que le short pose au-dessus de la tête (étiquette, bulle, fenêtre, horloge) se
  pose à côté du héros dans le film (`film` de `draw`, `Tag wide`, `InFilm`). Le héros fait 60 à 65 % de la hauteur au
  lieu de 44 %. Le short et le film vertical sont inchangés (revus sur planches).
- **Ce que la première passe a raté**, vu sur les planches : titres, bulles et cheveux coupés par la bordure de nuages
  (comptée 40 px, elle en couvre 70 : la règle est y − 490/z) ; « تالت يوم » coupé en haut ; la dernière réplique du
  film écrite sur la fenêtre de `rise` (fenêtre poussée à droite, plan gardé large) ; la bulle « مش جاي! » sur la tête.
  La règle pour cadrer est dans `docs/model.md`.
- **Le film vertical** : le chapitre et le nom de la page, en or pâle, se perdaient sur les décors clairs ; blancs
  cernés, comme dans les shorts.
- **Les seize premiers décors peints** (run 47081251676, huit décors en deux rendus) : douze bons, quatre à refaire.
  « moonlight » a peint une fenêtre et une lampe allumée dans la chambre de nuit, aux murs clairs ; « rainy » de la
  pluie dans la chambre ; « framed pictures » deux portraits de personnes ; un salon doré est venu avec des lettres.
  Consignes refaites (`content/sets/takhayyal.yaml` : la nuit dite sombre sans nommer de lumière, un cadre dit ce
  qu'il montre, des lettres → une autre graine) et relancées (run 47111746958), avec **les neuf décors larges du
  film** (`content/sets/takhayyal-wide.yaml`, run 47111773385 : les meubles aux bords, le milieu nu).
- **Les deux rendus comparés sous de vraies scènes** (cinq scènes des shorts, A dessin animé, B peint) et envoyés.
  Avis de la session : A, le rendu de ses vignettes de référence, un seul monde à l'encre avec le héros ; B cache
  mieux le flou d'un plan serré et c'est celui qu'il a choisi pour « بس ربنا قال ». Son choix, sur images.

- **Couvertures et vignette redessinées** (vues en les rendant : l'ancien gabarit, un titre fin sur un voile sombre,
  n'avait rien du style demandé, et la vignette à trois panneaux était illisible à 170 px) : la couverture d'un short
  est sa première image, avec le titre que la scène dessine (`titled`) ; deux vignettes dessinées pour le film
  (`takhayyal-rich`, `takhayyal-three`), l'accroche dans les lettres des sketches (`face: sketch` d'une option). Les
  mots proposés (« 3 أمنيات · تخيّل لو · اتحققت كلها؟! ») et le dessin sont à choisir par lui.
- **Ni jumeaux TikTok** : `platforms: [facebook, instagram, youtube]` (la Page a quitté TikTok le 2026-11-29) ; le film
  vertical d'un film sans TikTok se rend seul (`videos.py`, `only: tall`).

Rien n'est validé par lui : le style du héros, le rendu des décors, la vignette et les vidéos attendent sa parole.

## « تخيّل لو… » : des bruitages enregistrés (earshot), une seule chambre sous trois lumières (2026-12-03)

Le propriétaire indique un dépôt : « https://github.com/Leonxlnx/earshot I think this one can be helpful and u can
continue ».

- **Ce que c'est** : des effets sonores pour un agent qui n'entend pas (MIT, v1.0.0, commit `7a7f7c5`) : 922 sons
  rendus par du code, dont 309 appris d'enregistrements du domaine public (rien n'est livré en audio), et deux modèles
  d'écoute ouverts (CLAP, AST) qui disent ce qu'un fichier donne à entendre. Sans clé, sur un processeur, gratuit.
  Lu avant d'être lancé (réseau : le téléchargement des modèles et une critique par Gemini, en option) ; installé à
  part, hors du dépôt.
- **Avis de la session** : utile là où les sketches étaient faibles. Leurs sons étaient du bruit filtré (`whoosh`,
  `buzz`, `impact`…), deux à quatre par short, et rien dans la première demi-seconde. Un sketch vit de bruitages
  justes sur des actions visibles.
- **Fait** : une banque de 21 sons enregistrés (`content/sfx/`, `tools/trial/foley.py`, `docs/model.md`), posés sur
  les scènes des trois shorts (le film les reprend) : `tharwa` 9, `daawa` 10, `sarmad` 7. Chaque short s'ouvre sur un
  son (le téléphone qui vibre, le tonnerre, le réveil), 0,45 s avant le premier mot. Jamais sous un verset : les
  outils s'arrêtent, vérifié en préparant les trois shorts et le film.
- **Ce que l'écoute a refusé** : sept sons choisis à l'aveugle (un tissu entendu comme des pièces, un soupir comme une
  explosion, un bâillement, une chute, une porte, un ballon, un tic d'horloge seul) : remplacés ou abandonnés.
  « un réveil qui sonne » donnait un marimba : la sonnerie est une recette écrite dans la banque (un timbre de vélo
  frappé 25 fois par seconde), le seul son qui a une hauteur, parce que c'est un réveil (`rings`).
- **Ce qui n'est pas pris** : la critique par Gemini (sa clé, son quota, un son envoyé dehors), le serveur MCP, tout
  son musical (refusé par `foley.py`), et earshot dans le rendu : les 21 fichiers sont commités avec leur origine.
- **Les limites** : les modèles disent si un son est bien la chose nommée, pas s'il est bon ni drôle (son auteur le
  dit) ; les niveaux sont réglés par la mesure ; les sons humains refaits (le sursaut, le ronflement, la foule) sont
  ceux qu'il faut écouter d'abord. **Son oreille décide, sur les vidéos** : garder, en retirer, ou revenir aux sons
  d'avant (les sons faits sont toujours là, les autres séries ne changent pas).
- **Un nom pris** : le premier `coins` enregistré portait le nom d'un son fait, que `sfx.py` joue d'abord : il
  n'aurait jamais été entendu. Renommé `coin-rain` ; `tests/test_foley.py` refuse la collision.
- **Des fichiers que git ignorait** : `*.wav` est ignoré dans ce dépôt ; la banque est partie avec sa liste et son
  verrou, sans un son, et le workflow `film` s'est arrêté sur « no sound » (run 47123421217). `content/sfx/*.wav` est
  gardé (`.gitignore`), et un test refuse un fichier de la banque que git ignore ou ne tient pas.
- **Un bruitage couvre-t-il un mot ?** Essayé dans la session, sans outil au dépôt : chaque réplique sous laquelle un
  son joue, transcrite par Whisper seule puis avec ses bruitages (17 répliques). Les mêmes mots dans les deux cas ;
  quatre écarts d'orthographe sur des mots que Whisper écrit déjà mal sans bruitage (« يزعّق », « رمى »). Ce n'est pas
  une écoute : un indice qu'aucun mot n'est couvert, rien de plus.
- **Une fausse alerte, corrigée** : en additionnant les pistes d'un short (voix, ambiance, effets), deux moments de
  `tharwa` passaient la pleine échelle (+1,0 dB). La session a écrit un garde-fou dans `sfx.py`, puis mesuré la
  vidéo rendue : -2,0 dBFS. Le rendu joue les pistes mono 3 dB plus bas en stéréo ; rien ne saturait. Garde-fou
  retiré (un commit et son retour), run de trop annulé ; ce qui reste : la mesure se fait sur la vidéo (`docs/model.md`).
- **Une seule chambre** : les quatre décors repeints (run 47111746958) passent les règles (ni fenêtre, ni lampe, ni
  personne, ni lettre, une nuit sombre), mais la chambre de nuit et celle du matin gris sont venues avec d'autres
  meubles que celle du matin : la chambre du héros changeait d'une scène à l'autre. La nuit et le matin gris sont
  désormais **la peinture du matin, étalonnée** (`grade` d'un décor, `tools/trial/sets.py --grade`, `docs/model.md`),
  dans les deux rendus ; les décors larges du film feront de même.
- **Une chambre nue** : vue sous les scènes, l'armoire de la chambre peinte est là où chaque scène dessine sa fenêtre
  (une fenêtre devant une armoire). Une scène apporte tous ses meubles : la chambre est redemandée nue, en deux
  prises (run 47123426344, annulé, puis 47128306443) ; d'ici là les shorts jouent sur la chambre à l'armoire.

**Ses quatre réponses, le même jour**, les trois shorts rendus et envoyés (run 47124524713 ; images de comparaison des
deux rendus et des deux vignettes), par questions à choix :

- le son : « Keep them as placed » : les bruitages enregistrés restent tels que posés ;
- les décors : « A · cartoon » : le rendu B (peint) sort des fichiers de peinture et du dépôt, les prochains décors
  se peignent en un seul rendu (deux fois moins de temps) ;
- le héros : « I validate هاني as drawn » ;
- la vignette du film : « 1 · the rich man, these words » : `thumbnail.use: rich`, « 3 أمنيات · تخيّل لو · اتحققت كلها؟! ».

Les vidéos elles-mêmes ne sont pas validées : la chambre nue et le film sur ses décors larges restent à rendre.

## « تخيّل لو… » : les décors larges sous le film, sa fin dans la rue (2026-12-03)

Après ses quatre réponses, ce qui restait avant de rendre le film : ses décors en 16:9 (run 47111773385, neuf décors,
lancé avant son choix du rendu A : seules les images `cartoon` servent).

- **Six décors larges posés** (`video/public/takhayyal/<id>-wide-cartoon.jpg`, `PAINTED`) : la villa, la terrasse, le
  salon doré, le bureau, le salon du soir, la rue. Chacun regardé seul (ni personne, ni lettre), puis sous les plans du
  film sur des images tirées du film préparé (17 puis 11 puis 8 images) : rien de dessiné ne tombe sur un meuble peint.
- **La chambre large, elle, est refusée** : « at the far right » n'a pas tenu l'armoire hors des plans (une caméra de
  1,3 montre les trois quarts du décor), et quatre scènes dessinaient leur fenêtre dessus, comme dans les shorts. Elle
  est redemandée nue, en deux prises (run 47132886607, après celui de la chambre des shorts) ; les chambres de nuit et
  du matin gris en seront étalonnées.
- **La fin du film** : sa dernière réplique, écrite en grand, tombait sur la fenêtre de la chambre, et le nom de la
  page sur les cheveux du héros (film vertical). Ses deux dernières répliques se jouent désormais dans la rue du matin,
  comme la fin de chaque short (`film-send`, scène `walk`) : mêmes mots, même prise, seule l'image change. Et le héros
  **entre et s'arrête** au lieu de marcher sur place : tenue quinze secondes sous l'appel puis sous l'écran de fin,
  une marche sur place est un tapis roulant. Les trois shorts finissent de même. En 16:9 ce plan est plus large que
  les autres, pour que la réplique écrite en grand reste au-dessus de ses cheveux.
- **Une page écrasée, rendue** : `tools/trial/script.py --film takhayyal`, relancé pour voir les durées, a remplacé la
  page du script qu'il a validée, écrite à la main (`docs/scripts/takhayyal.md` ; restaurée de git, rien n'est parti
  au dépôt). L'outil refuse désormais d'écrire sur une page qui ne le nomme pas (douze pages à la main sur
  vingt-sept) : `--out <autre fichier>` pour lire la sienne (`tests/test_script_page.py`).

À faire : choisir la chambre nue des shorts et celle du film quand elles sont peintes, rendre les trois shorts, le
film en 16:9 et en vertical, les lui envoyer avec les textes à valider et la question du calendrier.

## « تخيّل لو… » : la chambre dessinée, plus peinte (2026-12-03)

La chambre nue des shorts est revenue en deux prises (run 47128306443), **refusées toutes les deux** : la première un
coin de pièce, la plinthe en biais, le sol entre 75 et 83 % de la hauteur selon le côté ; la seconde de face, mais le
sol à 85 % de la hauteur (les pieds des personnages sont à 72 %), une porte à gauche et un tableau au milieu, sous la
fenêtre des scènes et sous le titre de la première image. Sur l'une comme sur l'autre, le lit dessiné à plat tenait
sur le mur. Recadrer, étirer ou redresser l'image : écartés (un décor de 576 px de large ne supporte ni l'un ni l'autre).

- **Décision de la session** (ce qui ne touche pas un choix de lui : il a choisi le rendu « A · cartoon », et la
  chambre dessinée est dans ce rendu, à plat et cernée) : **la chambre est dessinée** (`ROOMS`, `Room` de
  `video/src/trial/Takhayyal.tsx`) : un mur, une plinthe, un plancher, le bord du plafond, aux couleurs du matin, de la
  nuit et du matin gris ; la jonction du mur et du sol juste au-dessus des pieds, la même dans le short et dans le
  film. Aucun tableau au mur : chaque place tombait sous une fenêtre, une horloge ou le titre d'une scène.
- **Regardée sous ses scènes** : seize images des shorts `tharwa` et `sarmad`, douze du film en 16:9, six du film
  vertical : le lit, la table de nuit, le tapis et les piles tiennent sur le sol dans les trois lumières. Ce qu'on y
  perd, dit franchement : la chambre est plus simple que les décors peints (la villa, le salon) ; c'est aussi ce que
  montrent les miniatures qu'il a envoyées, un fond uni derrière le personnage.
- **Ce qui part** : les trois images peintes de la chambre (`room-*-cartoon.jpg`), ses lignes dans les deux fichiers de
  décors, `grades`. L'étalonnage d'un décor d'après un autre reste dans l'outil pour un autre lieu ; son test a son
  propre fichier (`tools/trial/sets.py` lit aussi un fichier par son chemin). Le run 47132886607 (la chambre large
  nue) ne sert plus : ses images restent des candidates dans la pré-release, aucune n'entre au dépôt.
- **Un plan du film corrigé au passage** : après le verset de « le jour sans fin » (`noon`), la caméra montait
  l'horloge du mur sous le nom du chapitre ; plan `[1.4, 520, 992]` au lieu de `[1.5, 520, 1020]`.

- **Rendus** (workflow `film`, runs 47140327439 et 47140333927, neuf minutes chacun) : les trois shorts (1:03, 1:07,
  1:04), le film en 16:9 (5:08) et en vertical, les couvertures, la vignette `rich` ; chaque vidéo regardée sur ses
  planches (format, durée, −16,1 LUFS).
- **Un défaut vu sur la planche du film vertical, corrigé** : sa deuxième réplique (« فلوس من غير حساب… », 62 lettres)
  prenait trois rangées, l'anglais écrit sur la troisième. La règle de taille comptait la surface (1,85 rangée : deux
  rangées), pas les mots : aucune coupe entre deux mots ne donnait deux rangées qui tiennent. `captionSize` pose
  désormais les mots rangée après rangée pour le sous-titre des sketches (0,54 em par lettre). **Mesuré, pas estimé** :
  les 82 répliques des trois shorts et du film posées dans Chromium avec Cairo Black et Amiri (une lettre fait de 0,44 à
  0,57 em selon la réplique) ; l'ancienne règle en laissait deux sur trois rangées, toutes deux dans le film vertical
  (l'ouverture, et « يعني الإنسان ساعات بيدعي بالشر… ») ; la nouvelle aucune, pour 2 à 4 px de moins sur une douzaine de
  répliques. Les trois shorts tenaient déjà ; ils sont rendus de nouveau pour que chaque fichier soit celui du code.
  Le film en 16:9 n'emploie pas cette règle (`caption.flow`).

À faire : les lui envoyer avec les textes à valider et la question du calendrier.

## « تخيّل لو… » : validée par le propriétaire (2026-12-03)

Envoyés : les trois shorts (1:03, 1:07, 1:04), le film en 16:9 et le film vertical (5:08), rendus depuis `670f6fd`
(runs 47145567963 et 47145573350), la vignette `rich`, les trois couvertures, `publication-takhayyal.md` et son
`-9x16.md`. Quatre questions à choix ; ses réponses :

- **« I validate the 5 videos »** : les trois shorts, le film en 16:9 et le film vertical tels qu'envoyés (voix, dessins,
  la chambre dessinée, bruitages, ambiance, les trois couvertures) : `validated` de `tharwa`, `daawa`, `sarmad` et
  `takhayyal`, `tall.validated` (`montage`).
- **« I validate all the texts »** : titres, accroches des shorts, descriptions YouTube : `publish` dans `validated`,
  `hook.validated` des trois shorts, `publish.film_validated`.
- **« I validate the 15 sources »** : 42:27, 10:11, 28:71, 28:72, 28:73, 17:11 et les neuf passages d'Ibn Kathir et
  d'al-Muyassar que les répliques de sens nomment : `status: validated`. `tafsir.saadi.42.27` (la scène du tapis ;
  aucune réplique ne le nomme) n'était pas dans la question : il reste `proposed`.
- Le calendrier : **« Let's avance this in the schedule after the مخير او مسير »**, sa réponse à lui, aucune des options
  (la session recommandait le lundi 4 janvier, premier lundi sans film). Lu ainsi : le film le lundi 14 décembre, ses
  shorts du 15 au 17. Ce que cela déplace n'est pas dit : la grille exacte lui est demandée avant tout changement de
  `docs/retention/calendar.md`.

**Une erreur de la session, trouvée en inscrivant.** Le texte Facebook du film vertical, tel qu'envoyé, était la forme
longue (titre, description entière, crédits : environ 1 700 caractères) : le fichier du film n'avait pas d'accroche
(`publish.hook`), et `publish.py --tall` retombe alors sur la légende du premier film. Sa règle du 2026-11-22 est
400 caractères au plus ; `tests/test_facebook_length.py` ne mesure pas une légende à crédits, il n'a rien vu. Son « all
the texts » ne vaut donc pas pour ce texte-là : une légende courte est proposée (`publish.hook` du film, reprise de la
description, 313 caractères avec le titre et les hashtags), `tall.validated` ne porte que `montage` jusqu'à sa parole,
et le texte dit « pas encore validé » (quran-reels n'en publie rien). Un test de plus : seule la première histoire
(publiée avant la règle) garde une légende Facebook à crédits.

## « تخيّل لو… » : au calendrier le 14 décembre, sa légende Facebook, vers `main` (2026-12-03)

Trois questions à choix, après l'entrée précédente ; ses réponses :

- **« 14 Dec, the rest +1 week »** : le film le lundi 14 décembre, ses shorts du 15 au 17 (Facebook, Instagram, YouTube).
  Les trois films d'après gardent leur ordre, une semaine plus tard chacun : « وتحسبونه هيّنًا » du 21 au 24 décembre,
  « سؤال صعب » du 28 au 31, « إزاي أعملها؟ » du 4 au 8 janvier. « لاحظت الفرق؟ » 3 retrouve le vendredi 1er janvier ;
  les huit shorts de janvier suivent dans le même ordre, le stock finit le samedi 16 janvier (le mardi 12 avant).
  L'autre grille proposée (seul « وتحسبونه هيّنًا » reculait, au 4 janvier) et le maintien du 4 janvier : non retenus.
  La session a dit le prix (trois films finis attendent une semaine de plus) et n'avait pas d'objection.
- **« A · the three wishes »** : la légende courte du film vertical, « فلوس من غير حساب، دعوة الغضب، وليل ما بيخلصش… هاني
  جرّب التلاتة. » / « Money without count, an angry prayer, a night that never ends… Hany tried all three. » (313
  caractères avec le titre, la ligne de la voix IA et les hashtags) : `publish.hook.validated`, `tall.validated` avec
  `publish`.
- **« Open and merge the PR »** : `main` fusionné dans la branche (30 commits, dont « فاهمينها غلط » : les deux séries
  gardées dans `Trial.tsx` et dans la table des bruitages, `rewind` et `clock` ajoutés à `SOUNDS` ; les sources et cette
  histoire, ajoutées des deux côtés, mises bout à bout), puis la PR, ses checks, la fusion, `page-files` pour
  `takhayyal` et `takhayyal-9x16`, sa page.



## « تخيّل لو… » : sur `main`, publique, sur sa page ; le lien d'une ligne du calendrier (2026-12-03)

Suite de l'entrée précédente (son choix « Open and merge the PR »).

- **PR #117** : checks verts (`video`, `content`), fusionnée (méthode `merge`).
- **`page-files`** sur `main` pour `takhayyal` et `takhayyal-9x16` (run 47174635744) : les pré-releases publiques
  `page-takhayyal` (le film 16:9, sa vignette « l'homme riche », les trois shorts, leurs couvertures) et
  `page-takhayyal-9x16` (le film vertical) tiennent les fichiers que les textes nomment, les mêmes octets que ceux
  qu'il a validés (empreintes comparées avec les vidéos envoyées).
- **Sa page** « Films et shorts à publier » : « تخيّل لو… » en tête (film, film vertical, trois shorts, leurs textes),
  le calendrier du jour. Refaite avec des vidéos-témoins pour les seize films et séries déjà là ; les 59 cartes
  d'avant sont identiques, seuls `index.html` et les dix médias de la série sont envoyés (129 fichiers, environ
  235 Mio sur 256).
- **Un lien faux sur sa page, corrigé** (`gallery.py`) : une ligne du calendrier dont « Texte » ne nomme que la section
  (« Short 2 ») prenait le texte de la ligne d'avant. Le vendredi 25 décembre (« لاحظت الفرق؟ » 2) menait ainsi au
  short 2 d'une autre série, déjà avant ce changement de grille, et le samedi 9 janvier (« كلمة من القرآن » 3) depuis
  lui. La page lit maintenant la release de « Fichiers » (`<doc>-candidate`), comme quran-reels, qui ne s'y trompait
  pas : ce qui se publie n'a jamais été faux, seul le lien « Voir et copier » l'était. Les 66 lignes comparées avant et
  après : ces deux-là changent, aucune autre. Un test.
- **`tools/trial/witness.py`** : les vidéos-témoins, que chaque session refaisait à la main (plusieurs fois depuis le
  18 novembre) ; la marche à suivre dans le skill `release-render` (§7).
- **À voir avec lui** : la bande-annonce de la chaîne compte « dix séries » (une série nouvelle au calendrier : refaire
  le temps des séries, puis le workflow `trailer`) ; une entrée `trials` dans quran-reels à la sortie du 14 décembre.

## La bande-annonce reste telle quelle (2026-12-03)

Question à choix, après la mise en ligne de « تخيّل لو… » : la bande-annonce de la chaîne (49 s, validée et épinglée le
22 novembre) montre dix séries ; « تخيّل لو… », « بس ربنا قال » et « والنبي ﷺ علّمنا » n'y sont pas. Les ajouter demandait un
rendu (aucune requête de voix : la narration ne compte pas les séries), sa validation, et qu'il la remplace à la main sur
YouTube et dans les publications épinglées. La session recommandait de le faire une seule fois, à la revue du
20 décembre. **Sa réponse : « Leave the trailer as it is ».** La règle de `CLAUDE.md` (« une série nouvelle au calendrier :
refaire le temps des séries, puis le workflow `trailer` ») est remplacée : la bande-annonce ne se refait que sur sa demande.

Le même jour, dans quran-reels (PR #149) : la série entre dans `trials` (`config/insights.yaml`), jugée à la revue du
20 décembre par l'audit par série.


## Deux scripts écrits : les paraboles jouées et Yusuf en trois chemises (2026-12-03)

**Sa demande** : « Yes continue writing », après « تخيّل لو… » : les deux autres séries qu'il avait choisies le
2 décembre (« Les 3 »).

**Sa décision sur les gens d'une parabole** (question à choix : sa règle dit que les gens d'un récit du Coran ou d'un
hadith ne sont pas dessinés ; ceux d'une parabole, des personnes supposées, peuvent-ils l'être ?). Sa réponse : « We can
mix and be smart so go with one for the story but when we say a lesson or moral we can do animation with expressive
figure and some gag to show the moral ». **Lue ainsi par la session**, et écrite dans la règle de `CLAUDE.md` : pour le
récit de la parabole, l'option 1 (des bonshommes sobres au visage simple, seulement quand le texte dit lui-même que c'est
un exemple, qui font ce que le texte dit, sans gag inventé sur eux) ; la morale jouée à part, aujourd'hui, par un
bonhomme expressif, gags compris.

**Ce qui est écrit, rien n'étant validé** :

- **« واضرب لهم مثلًا »** (`docs/scripts/amthal.md`) : trois paraboles enseignées par le Prophète ﷺ, choisies avec les
  critères du skill `choose-format` : le bateau (Bukhari 2493, avec 8:25 : Ibn Kathir cite le hadith sous ce verset), la
  monture perdue (Bukhari 6308, extrait, avec 42:25 : de même), la tige et le cèdre (Bukhari 5644, avec 2:155 : ce lien
  est le nôtre). Le hadith est lu par une vraie voix et joué phrase par phrase, la morale rejouée en sketch par هاني,
  puis « والقرآن قال: » et le verset entier. Le film `amthal` (≈ 5:30) ajoute 39:27.
- **« تلات قمصان »** (`docs/scripts/yusuf.md`) : 12:18, 12:26-28, 12:94-96 ; le film `yusuf` (≈ 6:35) ajoute le rêve
  (12:4), 12:84, 12:93, le rêve accompli (12:100, avec sa ligne d'avertissement sur la prosternation) et Bukhari 3390.
  Personne n'est dessiné, l'exemple de vie est montré par un objet lui aussi.
- **43 sources au registre, `proposed`** : 16 versets, 23 passages de tafsir, 4 hadiths de Bukhari avec leur lecture
  (`bukhari_audiobook`, coupée aux pauses : 2493 en 32,9 s, 6308 en 27,7 s, 5644 en 16,7 s, 3390 en 9,5 s). L'extrait de
  6308 est pris par script entre les guillemets du texte : ses premiers mots cités sont ceux d'Ibn Mas'ud, pas le hadith.
- Les mots des hadiths des deux pages sont copiés du registre par script (chaque mot une fois, dans l'ordre), jamais tapés.

**Ce que la session lui a dit** (dans les deux pages, « Ce que la session lui dit franchement ») : une lecture de hadith
de 28 à 33 s n'a jamais été mesurée chez nous (21 s au plus) ; 1:30 par short quand Facebook et Instagram regardent 4 à
13 s ; le lien du troisième short des paraboles est le nôtre ; « من رجل » (Bukhari 6308) lu comme un homme supposé ;
Bukhari 6308 plutôt que Muslim 2747a ; « 8 jours » est une parole d'Ibn Abbas, pas le Coran ; 44 s de récitation d'une
traite dans le short 2 de Yusuf ; l'exemple de vie de Yusuf sans bonhomme s'écarte de sa règle du 20 novembre.

**Ses réponses, le même jour** (questions à choix, chaque option nommait ce qu'elle validait) : « I validate the parables
script » (les trois shorts, les répliques propres au film, l'homme de Bukhari 6308 en bonhomme sobre) ; le nom « واضرب لهم
مثلًا » · *A Parable* ; « I validate the Yusuf script » (avec « 8 أيام » sur la première image du short 3 et les exemples de
vie par des objets) ; « I validate both names » (la série « تلات قمصان », le film « قصة سيدنا يوسف في 3 قمصان · The story of
Yusuf in 3 shirts »). Restent à lui : l'image de Yusuf avant toute voix, les vidéos, les lectures, les textes, les dates.

### 2026-12-03 (soir) · Les paraboles dessinées, les images de style de Yusuf

**Demandé** : « Yes continue writing », après ses quatre validations du jour (les deux scripts, les deux noms) : la
production qui suit un script validé, les paraboles d'abord, puis Yusuf, dont l'image lui est due avant toute voix.

**Fait, sans voix (les dix requêtes du jour étaient dépensées)** :

- **Les trois shorts des paraboles sont dessinés d'un bout à l'autre** (`video/src/trial/Amthal.tsx`, sur le moteur des
  sketches) et vus sur planches, en brouillon (98 s, 87 s, 87 s) : le hadith joué phrase après phrase dans une image de
  livre (ciel de papier, filet doré, bonshommes sobres ou personne), la morale par هاني sur ses décors, le verset sur
  l'image du récit. Corrigé sur planches : le titre sur le nom de la série, les pailles du tirage au sort trop petites,
  une phrase de hadith sur deux rangs qui touchait sa traduction, une pluie sur les gens de la parabole que le script
  n'a pas (retirée), le cèdre tombé qui sortait du cadre puis descendait sur les textes (il repose sur ses branches).
- **Écart avec la page du script, à lui dire avec les vidéos** : les phrases 5 et 6 du bateau (« si on les laisse… »,
  « si on les retient… ») se jouent l'une après l'autre, pas en image partagée : deux demi-bateaux ne se lisent pas sur
  un téléphone. Le naufrage n'est pas montré : l'image s'éteint.
- **Les images propres au film** (ouverture, deux liaisons, « ليه أمثال؟ », le mushaf ouvert de 39:27) et le film en
  brouillon (5:25), vu sur 67 images. **Un défaut du lecteur des films trouvé là** : une liaison que le film seul
  raconte, dernière scène de son tronçon, prenait les temps de la première réplique du tronçon suivant (`saidIn`) ;
  corrigé pour ce cas seulement, vérifié sur les données de « تخيّل لو… » : rien ne change dans ce film validé.
- **Les voix des paraboles** : planifiées le 4 décembre (quatre requêtes, textes 144 à 147).
- **Yusuf** : la chemise dessinée dans ses trois états (`video/src/trial/Yusuf.tsx` : entière et tachée sur le seuil,
  déchirée dans le dos et pendue dans la salle, pliée et claire sur un chameau au loin), quatre décors peints en deux
  styles (workflow `sets`, run 47191240256, pré-release `yusuf-sets-candidate` : aucun personnage, aucun animal, aucun
  texte dans les huit images, regardées une à une), et **les trois premières images en A (peint) et en B (sobre)**,
  envoyées avec une question à choix. Avis de la session : B, parce que la chemise y est la seule chose claire ; aucune
  mesure ne dit lequel retient le mieux.

**Reste à lui** : le style de Yusuf (avant toute voix de cette série) ; puis, pour les deux séries, les vidéos, les
lectures des hadiths, les textes, les dates.

### 2026-12-04 · Les paraboles avec leur voix, livrées ; Yusuf dessiné d'un bout à l'autre

**Demandé** : la suite de « Yes continue writing » (2026-12-03) : la production des deux séries dont il a validé le
script. Ses deux choix sur l'image de Yusuf, le soir du 3 (questions à choix) : **« B · sober »** (des décors sombres et
calmes, la chemise seule chose claire) et **« I validate the shirt »** (la chemise telle que dessinée dans ses trois
états, personne de dessiné).

**Les voix** : huit requêtes le 4 décembre (workflow `voice-test`, une par texte) : les paraboles (textes 144 à 147)
et Yusuf (148 à 151), chaque phrase retrouvée dans sa prise (`tools/audio/align.py`). À lui dire : la voix dit
« قميص » à l'égyptienne dans `rih` et dans les répliques du film, avec le ق dans `damm` et `qudda` (d'après Whisper) ;
« كل داء دواه في ضده » entendu à 71 % ; refaire une prise coûte une requête par texte.

**Les paraboles (« واضرب لهم مثلًا »), livrées** :

- Rendues par le workflow `film` (runs 47300036252, puis 47304803639 pour le film seul après une correction) : `safina`
  1:33, `rahila` 1:24, `khama` 1:23, le film 5:14, à -16 LUFS ; chaque vidéo regardée sur ses planches. Corrigé sur
  planches avec la voix : le cèdre qui tombait avant sa réplique, le pupitre du mushaf sous un sous-titre, le titre de
  la deuxième parabole qui sortait du cadre du film.
- **Deux vignettes dessinées** pour le film (`AMTHAL_ART` : `ship`, le bateau seul ; `three`, les trois images côte à
  côte), dans les lettres des vignettes de sketches ; `use: ship` en attendant son choix.
- Envoyées le 4 décembre : les quatre vidéos, les trois couvertures, les deux vignettes, les textes
  (`docs/retention/publication-amthal.md`). La session a vu des planches d'images, elle n'a pas entendu les vidéos.
- **Le film vertical pour Facebook** : en 9:16 le film montrait, pour ses images propres (ouverture, liaisons,
  conclusion), la première image de chaque short avec son titre. Ces scènes sont maintenant aussi dans la table des
  shorts, mises en page pour le cadre vertical (les trois images l'une sous l'autre, puis sur une page debout) ; le
  16:9 n'a pas bougé (vérifié sur images). Un sous-titre de sketch qui porte « صلى الله عليه وسلم » prenait trois
  rangées par-dessus sa traduction : la formule compte pour un seul mot quand on choisit sa taille (`captionSize`).
  Une légende courte pour Facebook (`publish.hook` du film, reprise de l'ouverture validée), proposée.
  `tests/test_title_order.py` : un titre qui commence par un nombre (« 3 أمثال… ») commence bien en arabe.

**Yusuf (« تلات قمصان »)** :

- **Les décors** : les neuf lieux peints en « sobre », en 9:16 (workflow `sets`, run 47295556111) et en 16:9 pour le
  film (run 47295573423), regardés un à un, agrandis. Effacés par la session, notés dans `content/sets/yusuf.yaml`
  et `yusuf-wide.yaml` : une petite silhouette debout sur une crête du ciel de nuit (9:16) ; des oiseaux dans le ciel
  du puits, des bosses sur la crête du chemin, deux cadres au mur de la salle (16:9). La « fenêtre » de la maison est
  peinte comme une ouverture jusqu'au sol : les scènes la prennent telle qu'elle est.
- **Le moteur sobre** (`quiet()` de `video/src/trial/Yusuf.tsx`, `docs/model.md`) : un décor peint, la chemise
  dessinée dessus, personne ; les exemples de vie par des objets (un écran, un message daté, un téléphone qui attend) ;
  les chameaux au loin, en ombre, sans cavalier. Les trois shorts dessinés d'un bout à l'autre et vus sur planches.
- **Le film** : chaque scène replacée dans le cadre 16:9 (un lieu a deux peintures, reliées par un repère : `MARKS`),
  vu sur 68 images ; deux scènes propres à son ouverture (`sight` : la maison vue de dehors, sa porte éclairée ;
  `all` : les trois chemises) ; en 9:16, son ouverture sans les titres des shorts (`open`).
- **Deux vignettes dessinées** (`YUSUF_ART` : `three`, les trois chemises ; `blood`, la première seule, en grand) ;
  `use: three` en attendant son choix : elle dit le film, et la chemise tachée seule ressemblerait à la couverture du
  short 1. La couverture du short 2 a sa propre scène (`cover` : la chemise plus bas, sous le titre).
- Textes proposés : `docs/retention/publication-yusuf.md` et `-9x16.md` (légende courte du film vertical).

**Reste à lui** : pour chaque série, les vidéos (film vertical compris), les lectures des hadiths (Bukhari 2493,
6308, 5644 ; 3390), la vignette, les textes, les sources (12 et 28, `proposed`), la date.

**Ses réponses sur les paraboles (2026-12-04, questions à choix, après l'envoi du film vertical : run 47311070394,
5:14, -16,1 LUFS, vu sur planches)** : « The 3 readings and the 12 sources » (les lectures de Bukhari 2493, 6308 et
5644, `recording.status: validated` ; les douze sources du registre), « A · the ship » (la vignette du film), « I
validate all the texts » (titres, accroches, descriptions YouTube, hashtags, légende Facebook du film vertical :
`hook.validated`). **Les cinq vidéos ne sont pas validées** : à leur question il a répondu par une idée, en français,
« commencer par النبي صلى الله عليه وسلم ضرب مثل avant de citer les amthal pour que les gens continuent à regarder,
qu'en penses-tu ? ». `validated` des quatre fichiers s'écrira avec les vidéos (`publish` dans `what`) : écrit avant,
il ferait dire à `rules.py` que les répliques sont figées.

**L'ouverture des paraboles, son idée et son choix (2026-12-04)**. Son idée : commencer par « النبي ﷺ ضرب مثل » avant
de citer les paraboles, « pour que les gens continuent à regarder ». L'avis de la session, donné avec la question à
choix : oui dans le film, non dans la voix des shorts. Dans le film, la phrase existe déjà (sa deuxième réplique,
« تلات أمثال ضربها النبي صلى الله عليه وسلم… وكل مثل فيهم بيتكلم عنك ») : il suffit de l'échanger avec la première, sans
requête de voix. Dans un short, dite par la voix, elle prendrait les 2,5 premières secondes, celles où le spectateur
décide (26 % seulement passent 3 s sur khidr-01, et nos shorts sont regardés 4 à 8 s en moyenne sur Facebook) ; la
première image ne porterait qu'elle, et le short la redirait 7 s plus tard (« النبي صلى الله عليه وسلم ضرب بيها مثل: ») ;
trois requêtes de voix de plus. La session a donc proposé de l'écrire : son nom donne l'autorité dès la première image,
le fait étrange reste dit en premier. **Sa réponse : « Film dit, shorts écrit »**.

Fait le même jour, sans requête de voix :

- **Le film** : ses deux premières répliques échangées, tirées de la même prise (`in_take_order` de
  `tools/trial/film.py` ; `rules.py` l'accepte pour un film et le dit en information ; un test) ; il s'ouvre sur les
  trois images côte à côte, là dès la première image (elles arrivaient une à une et laissaient une page vide), plus
  petites en 16:9 pour ne pas toucher les bords ni le nom de la page. 5:14, Whisper entend les deux coupes entières.
- **Les trois shorts** : « مثل ضربه النبي ﷺ » en pastille au-dessus du titre de la première image (`above` de
  `SketchTitle`, contexte `Alone` : le short seulement, ni la couverture ni le film), le titre écrit à 78 % pour lui
  laisser la place sous la ligne du nom de la série. Un premier essai sous le dessin recouvrait le sous-titre arabe.
- Les cinq vidéos sont rendues de nouveau (workflow `film` : `all`, puis `tall`) et lui sont renvoyées ; leur
  validation et la date restent à lui.
- **À mesurer** : les trois shorts à 48 h (accroche à 3 s, durée regardée) contre ceux de « تخيّل لو… », même moteur,
  sans la pastille ; un seul changement entre les deux n'est pas isolé (le sujet change aussi) : une direction, pas
  une preuve.

**Yusuf, ses réponses du 2026-12-04** (questions à choix, après l'envoi du film 16:9, run 47309741330, et du film
vertical, run 47311432936 : 6:28 chacun, -16,1 LUFS, vus sur planches, pas écoutés ; la session lui a dit ce que son
oreille seule juge : « قميص » dit de deux façons selon les prises, « كل داء دواه في ضده » entendu à 71 %, « إسحاف » pour
« إسحاق » dans la lecture d'après Whisper) :

- « Je valide les 5 vidéos » : `validated` des quatre fichiers (voix, montage, décors, sons, ambiance, couvertures ; la
  vignette et le montage vertical dans le fichier du film), sans `publish` : les textes restent à valider.
- « La lecture et les 28 sources » : Bukhari 3390 (`recording.status: validated`) et tout le registre de la série.
- « A · les trois chemises » : la vignette du film (`use: three`).
- « Shorts : la ligne, film inchangé » : son idée des paraboles, proposée ici par la session avec une image A/B. Sur
  les shorts, « من قصة يوسف عليه السلام » au-dessus du titre de la première image, entre deux filets, le titre à 80 %
  (`above` de `Title`, `alone` du contexte : le short seulement), parce que le nom de Yusuf n'y était nulle part et
  que la voix ne le dit qu'à 4 s. Pour le film, l'avis de la session, qu'il a suivi : ne pas échanger ses deux
  premières répliques, ses trois chemises sont une énigme que le spectateur peut deviner, résolue à 0:09, et son
  titre comme sa vignette disent déjà Yusuf (dans les paraboles, les trois images ne voulaient rien dire sans le nom
  du Prophète ﷺ). Les trois shorts sont rendus de nouveau (run 47355865027), à contrôler sur planches et à lui renvoyer.

**Ses trois dernières réponses, le 2026-12-04** (questions à choix, après l'envoi du film vertical des paraboles, run
47353736225, et des trois shorts de Yusuf rendus avec leur ligne, run 47355865027 : 1:08, 1:27, 1:33, vus sur planches) :

- « Je valide les 5 vidéos » des paraboles, avec la nouvelle ouverture : `validated` de `safina`, `rahila`, `khama` et
  d'`amthal` (avec `publish`, les textes étant validés depuis le matin), `tall.validated`, `film_validated`. La session
  lui avait dit que rien n'était écouté et que la réplique d'ouverture du film, dite en deuxième par la voix, a
  l'intonation d'une suite.
- « « قصة يوسف: » sur YouTube » : tous les textes de Yusuf validés (`publish` dans `validated.what`, `hook.validated`,
  `film_validated`, `tall.validated`), et `youtube_title` sur les trois shorts : « قصة يوسف: » en tête (97, 90, 95
  caractères), Facebook et Instagram gardant le titre court. La raison donnée : aucun titre de short ne disait Yusuf,
  et « قصة يوسف » est ce qu'on cherche ; à mesurer sur `search_pct`.
- « Yusuf 11 janv., paraboles 18 janv. » : `docs/retention/calendar.md`. Yusuf, le film le lundi 11 janvier (premier
  lundi sans film), ses shorts les 12, 13, 14 ; les paraboles, le film le lundi 18, ses shorts les 19, 20, 21. Les six
  shorts qui tenaient cette semaine reculent : « بص تاني » 1, 2, 3 aux 15, 16 et 22 janvier, « خريطة كلمة » 1, 2, 3 aux
  23, 25 et 26 ; le stock finit le mardi 26 janvier, le lundi 25 n'a pas de film. La session déconseillait décembre
  (les films des 21 et 28 décembre et du 4 janvier ont déjà reculé une fois).
- Le calendrier relu par le lecteur de quran-reels (`themepub/calendar.py` de `main`) : 74 lignes, aucun problème ;
  les deux films liés à leurs deux textes (16:9 pour YouTube, vertical pour Facebook).

Les deux séries sont entièrement validées. **La suite, le même jour** :

- **PR #120** : checks verts (`video`, `content`), fusionnée (méthode `merge`).
- **`page-files`** sur `main` pour `yusuf`, `yusuf-9x16`, `amthal`, `amthal-9x16` (run 47363062489) : les quatre
  pré-releases publiques tiennent les fichiers que les textes nomment ; les dix vidéos ont les mêmes empreintes que
  celles qu'il a reçues et validées, les couvertures de Yusuf rendues de nouveau sont identiques aux premières.
- **Le contrôle de quran-reels** (`check_upcoming` de `themepub/run.py`, `main`, lancé dans la session sur ce
  calendrier et ces textes, les fichiers publics atteints pour de bon) : du 9 au 27 janvier, chaque ligne trouve sa
  vidéo par plateforme et ses fichiers, aucun problème ; les titres YouTube des shorts de Yusuf commencent par
  « قصة يوسف: ».
- **Sa page** « Films et shorts à publier » : Yusuf et les paraboles en tête (film, film vertical, trois shorts, leurs
  textes), le calendrier du jour ; « آية وحكايتها » 3, publié par quran-reels ce 4 décembre à 16 h (`themes.json`),
  barré et sorti de la page. Les 63 autres cartes sont identiques à celles d'avant.
- **La page aurait dépassé ce que tient un artefact** (≈ 280 Mio pour 256 avec les deux séries ; `gallery.py` ne le
  voyait pas : il compte les vidéos-témoins, 85 Mo). Les quatorze aperçus de films en faisaient presque la moitié :
  ils passent à 15 images par seconde et en mono (`preview` de `gallery.py` ; « تخيّل لو… » en 16:9 : 9,0 → 5,5 Mo,
  la même lisibilité sur une image arrêtée), les shorts ne changent pas. Les huit films déjà en ligne sont repris de
  leurs releases publiques, encodés de nouveau et envoyés d'abord (mêmes chemins), puis les deux séries et la page :
  147 fichiers, ≈ 239 Mio. La marche à suivre est dans le skill `release-render` (§7).
- **À mesurer** (dans `trials` de quran-reels, PR à part) : Yusuf à partir du 11 janvier (le film contre les films du
  lundi, les trois shorts et leur part de recherche sur YouTube avec « قصة يوسف: »), les paraboles à partir du 18 (les
  shorts contre ceux de « تخيّل لو… », même moteur, sans la ligne de première image).

## « فيه ناس كده », des sketches dialogués : le pilote et l'épisode 4 validés (2026-12-04 et 05)

**Sa demande (2026-12-04)** : « une série animée funny comme cela, par exemple sur الحسد », d'après un sketch filmé qu'il
a envoyé (analysé en texte seulement : `reference/hasad-sketch-analysis.md` ; il a précisé ensuite que la vidéo entière
est plus longue que l'extrait). **Ses choix, par questions à choix, le même jour** : une galerie de défauts, une rue et
un personnage-type par épisode ; pour le pilote, « الحسود », le ressort de la référence (le regard qui abîme), **contre
l'avis de la session**, à condition de dire que le mauvais œil est vrai (Muslim 2188), que tout malheur n'est pas
l'œil (le « تطيّر », Bukhari 5754) et ce qui protège, le Coran d'abord (la sourate 113) ; le hadith en carte, son sens
dit par le narrateur ; une voix par personnage ; un seul pilote ; le nom « فيه ناس كده » (la session recommandait « ناس
شارعنا ») ; « قول ما شاء الله » en réplique de personnage, sans carte d'Ibn Majah 3509 (la politique des hadiths ne
change pas). **Script du pilote validé le 2026-12-04** (`docs/scripts/hasud.md`).

**Ce qui a été fait pour le pilote** :

- **Plusieurs voix dans un short** (`speakers` du fichier : une prise par voix, une requête chacune ; la bouche de celui
  qui parle bouge au niveau de sa prise ; `rules.py`, `prepare.py`, leurs tests ; `docs/model.md`, « Plusieurs voix » ;
  skill `narration-takes`). Pas de bulle : la réplique s'écrit en bas comme les autres.
- **Les dessins** (`video/src/trial/Nas.tsx`, sur le moteur des sketches de « تخيّل لو… ») : la rue, ses boutiques,
  « الحسود », « الجار », « الحاج ».
- **Les voix** : le narrateur `Algieba`, « الحسود » `Fenrir`, « الجار » `Algenib`, « الحاج » `Charon` (quatre requêtes,
  les 4 et 5 décembre) ; chaque phrase retrouvée, aucun verset ni parole du Prophète ﷺ dits par la synthèse.
- **Le rendu** (workflow `film`, run 47498541566, release brouillon `nas-candidate`) : **1:59, contre « ≈ 1:30 »
  annoncé au script**. L'estimation de la session ne comptait ni les deux cartes tenues à l'écran, ni la sourate
  entière (21 s) : le sketch finit à 0:47, la partie sourcée dure 72 s.

**Les épisodes 2 à 5 (sa demande du 2026-12-04 au soir)** : « Je veux en attendant preparer un autre vidéo en se
concentrer plus sur le sketch ». Ses choix : « On prend les 4 » sujets proposés (« الحشري », « جاي حالًا!! »,
« البخيل », « المنفوخ ») et la forme « Sketch 50 s + 20 s » : le sketch d'abord et plus dense, puis une seule carte de
hadith, un verset court entier, une phrase de sens, l'appel. **Quatre scripts validés un à un le 2026-12-04**
(`docs/scripts/nas-2-5.md`, qui garde aussi les notes de production de chaque épisode). Les quatre sont dessinés
(brouillons muets : 1:18, 1:17, 1:19, 1:21) ; les voix des épisodes 2 et 4 sont faites le 5 décembre (le palier du
jour entier, avec celles du pilote) ; **l'épisode 4 est rendu** (run 47501229714 : **1:16**, le sketch finit à 0:41).
La banque de bruitages enregistrés passe à 36 sons (`content/sfx/`).

**Ses validations du 2026-12-05 (questions à choix)**, la session lui ayant dit la longueur du pilote, son avis (la
garder : ces trois choses rendent le gag honnête, et les quatre autres épisodes mesureront la forme courte) et les
deux coupes possibles sans nouvelle voix (≈ 1:51 sans la ligne de sens après la sourate ; ≈ 1:44 sans le passage sur
le « تطيّر », déconseillé) :

- « Je valide la vidéo et les 4 voix » : le pilote tel qu'envoyé (1:59 : montage, dessins, bruitages, couverture) et
  ses quatre voix ;
- « Je valide les textes et « Some People » » : titre « الحسود وصل!! · The envier is here!! », accroche, description
  YouTube, hashtags, et le nom anglais de la série ;
- « Je valide les 10 sources » : Muslim 2188, Bukhari 5754, Tirmidhi 2058, 113:1-5, al-Muyassar et as-Sa'di sur 113:5 ;
- « Je valide tout pour l'épisode 4 » : la vidéo de 1:16, le personnage du radin, sa voix `Puck`, les bruitages, la
  couverture, les textes (« البخيل عازمنا!! · The miser's treating us!! ») et ses trois sources (Bukhari 1442, 17:29,
  al-Muyassar sur 17:29).

Inscrit sur sa parole : `validated` de `hasud.yaml` et de `bakhil.yaml`, `hook.validated`, le nom et les textes
communs dans `nas.yaml`, les 13 sources au registre, `docs/retention/publication-nas.md`.

**Un outil corrigé en passant** (`tools/trial/publish.py`) : une série se valide une vidéo à la fois. Les épisodes
sans voix n'ont pas de section et sont nommés en tête (`not_voiced_yet`) ; la tête ne parle que des vidéos validées,
et une vidéo rendue mais pas encore validée le dit dans sa propre section (`one_by_one`). Sans cela, « pas encore
validé » écrit en tête aurait retenu les deux épisodes validés dans quran-reels (`themepub/texts.py` : relu avec son
lecteur, les deux sont « prêts »).

**Sa page** « Films et shorts à publier » : la série en tête, avec ses deux épisodes validés (aperçu, couverture,
textes à copier) ; les 147 autres fichiers et les 19 autres sections sont ceux du 4 décembre. `tools/trial/gallery.py`
supposait qu'une série se livre dans l'ordre et s'arrêtait sur « a short is missing before one that is there » : il
garde maintenant les shorts dont la vidéo est là, où qu'ils soient dans la série, et retrouve leurs textes par leur
numéro de publication (« ## Short 4 »), plus par leur place dans le fichier (`delivered_shorts`, `sections_of`, leurs
tests). **La page pèse ≈ 248 Mio sur 256** : les aperçus de ces sketches sont lourds (5,8 et 4,3 Mo) ; les trois
épisodes suivants n'y tiendront que si des vidéos publiées en sont sorties d'ici là, à recompter avant l'envoi.

**Ce qui reste** : la prise de « الحاج » de l'épisode 2 à refaire (elle ne dit pas « كام؟ »), les voix des épisodes 5
et 3 (9 requêtes le 6 décembre), les rendus des épisodes 2, 5 et 3, ses validations une à une ; puis une date, `main`,
`page-files`. La série n'est pas au calendrier.

## Un ordinateur : une session peut tourner chez lui (2026-12-05)

**Ce qu'il a dit** (en anglais) : « now i have a laptop how can i continue working or repo from my laptop ? », puis :
travailler sur l'ordinateur en parallèle du cloud « for some time and then stop option 1 when evrything is fine », et
« make sure that evrything in the repo skills and command ... so the session from my laptop continue with our best
practice », « i think i will make the repo private ? ».

**Ce que l'audit a trouvé.** Les règles et les dix skills étaient dans le dépôt. Manquaient : quatre outils qui ne
vivaient que dans le dossier de travail de la session (les images en série d'un seul paquet et leurs planches,
l'inscription d'une validation de sources, la relecture d'un texte par le lecteur de quran-reels) ; un moyen de prendre
un fichier d'une release brouillon autrement qu'à la main ; un hook de démarrage muet hors du cloud ; des skills qui
nommaient des outils GitHub que les sessions n'ont plus, et des adresses publiques lues sans jeton ; aucune page sur
une machine à lui.

**Fait** (sans décision de sa part : outils et documentation) :

- `tools/trial/stills.cjs`, `tools/trial/sheet.py`, `tools/trial/release.py`, `tools/trial/reels_reads.py`,
  `tools/sources/approve.py` (ses tests : `tests/test_sources_approve.py`), essayés pour de bon dans la session ;
- `scripts/session-start.sh` : hors du cloud, il dit ce qui manque sur la machine (outils, `gh` connecté,
  `PIXABAY_API_KEY`, la branche) ; `tools/trial/splice.py` ne suppose plus le navigateur du cloud ;
- `docs/local-environment.md` : installer, la liste de huit points qui dit « tout va bien », ce qui change pour une
  session, les gestes GitHub par `gh` (les mêmes aux deux endroits), deux endroits en même temps, et ce que coûterait
  un dépôt privé ;
- les skills `narration-takes`, `release-render`, `new-scene`, `find-hadith-recording` et `CLAUDE.md` renvoient à ces
  outils.

**Dit franchement** : « arrêter l'option 1 » ne peut vouloir dire qu'arrêter d'y *travailler* : les workflows, les
secrets et les tâches planifiées (ce qui publie à 10 h et à 16 h) restent dans le cloud, un portable dort. Et le
dépôt privé coûte les rendus gratuits : environ 7 000 minutes d'Actions en 30 jours ici, contre 2 000 par mois pour
un dépôt privé d'un compte gratuit ; quran-reels, qui lit ce dépôt sans jeton, cesserait de publier les vidéos
thématiques tant qu'il n'a pas un jeton et un changement de code ; quran-reels lui-même ne peut pas devenir privé
(GitHub Pages, et Instagram qui va chercher les MP4). Chiffres et liste : `docs/local-environment.md`, §6.

**Ses quatre réponses, le même soir** (questions à choix) :

- le dépôt privé : « Not yet: after laptop test » : il reste public, la question revient avec la vitesse de rendu de
  sa machine ;
- la branche de la session vers `main` : « Yes, PR and merge now » : l'ordinateur part de `main` et travaille sur sa
  propre branche (la série « فيه ناس كده » y arrive telle qu'elle est : le pilote et l'épisode 4 validés, les épisodes
  2, 3 et 5 dits non validés, sans date) ;
- son ordinateur : « Linux » ;
- les deux autres dépôts : « quran-reels now, the other later » : quran-reels préparé tout de suite (la ligne « pas de
  PC », une page pour une session chez lui), book-vs-science quand la chaîne reprendra.

Fait le même soir : la PR #122 de ce dépôt (checks verts, fusionnée : `main` porte le guide, les outils et la série
telle qu'elle est) et la PR #151 de quran-reels (`CLAUDE.md`, `docs/ordinateur.md`), fusionnée de même. **À faire à la
reprise de book-vs-science** : sa ligne « depuis son téléphone (pas de PC) » et sa page pour une session chez lui.

## « فيه ناس كده » : les épisodes 5, 3 et 2 rendus avec leurs voix (2026-12-06)

**D'où ça part** : ses scripts validés un à un le 4 décembre ; les dessins faits ; neuf prises de voix à demander le 6
(le palier gratuit donne dix requêtes par jour). Aucun message de lui ce jour-là : la session s'est réveillée par sa
tâche planifiée, qui n'est pas une validation.

**Les voix.** Neuf requêtes, neuf prises alignées et gardées (`content/trial/takes/`) : l'épisode 5 (narrateur,
« المنفوخ » = `Orus`, « الجار », « الحاج »), l'épisode 3 (narrateur, le retardataire = `Umbriel`, « الجار », « الحاج »),
et la réplique de « الحاج » de l'épisode 2, refaite. Une dixième requête (cette réplique, avec une direction sur son
dernier mot) a été refusée par le palier (429) : rien n'a été fait ni dépensé. Le workflow `voice-test` ne garde qu'un
run en attente : les runs se lancent l'un après l'autre.

**« كام؟ »** (épisode 2). Whisper écrit « وإنت… مرتبك » sans « كام », sur la prise du 5 comme sur celle du 6. La session
avait écrit le 5 que le mot n'était pas dit ; mesuré le 6, c'était faux : la prise coupée juste avant sa dernière
syllabe donne encore « وإنت مرتبك » en entier, la dernière syllabe est donc un mot de plus, un « كام » court. La prise
du 6, où il est 4 dB plus fort, est gardée ; c'est son oreille qui juge, à 0:38 de la vidéo.

**Deux manques des outils, comblés** (`docs/model.md`) :

- **une pause posée à la main** (`pauses` d'un short ; `prepare.py`, `rules.py`, `tests/test_pauses_by_hand.py`, skill
  `narration-takes`) : « الحاج » étire « وإنت… », Whisper le compte court, et « مرتبك كام؟ » s'écrivait 1,3 s avant
  d'être dit. `align.py` n'est pas touché : les vidéos validées sortent identiques ;
- **un son baissé là où il tombe** (`sfx: [[son, quand, -5]]` ; `tools/trial/sfx.py`, `tests/test_sfx.py`) : au premier
  rendu de l'épisode 3, le clic de la clé tombait sur un mot fort et la vidéo écrêtait (+0,15 dBFS à 0:10). La note
  du 3 décembre (« +1 dB dans la somme fait −2 dBFS dans la vidéo ») était incomplète : l'AAC laisse un clic dépasser
  son niveau d'environ 2 dB. `prepare.py` prévient maintenant avant le rendu ; rien n'est baissé qui ne soit écrit dans
  le fichier.

**Les rendus** (workflow `film`, `only`, release brouillon `nas-candidate`) : l'épisode 5 (run 47628423753 : **1:31**,
−16,7 LUFS, crête −2,8 dBFS), l'épisode 3 (run 47630994037, après un premier rendu écarté : **1:16**, −16,3 LUFS,
crête −2,2 dBFS), l'épisode 2 (run 47629733497 : **1:16**, −16,4 LUFS, crête −4,2 dBFS). Chaque vidéo relue sur ses
planches : les gestes tombent sur leurs phrases, le verset est récité seul, sans un son dessous.

**Dit à lui** : l'épisode 5 fait 1:31 contre « ≈ 1:17 » annoncé (le sketch finit à 0:56 : le vantard parle
lentement) ; le « كام؟ » court ; « ما هو… فيه إشارة! » dit d'un souffle ; le quota de voix du jour dépensé ; sa page
à ≈ 248 Mio sur 256.

**Envoyées à lui le 2026-12-06**, avec leurs couvertures ; textes proposés dans `docs/retention/publication-nas.md`
(`publish.py --film nas`).

**Validés par lui le même jour**, par trois questions à choix, une par épisode, chacune avec ses textes en aperçu :
« Validate all of episode 5 », « Validate all of episode 3 », « Validate all of episode 2 ». Pour chacun : la vidéo
telle qu'envoyée, le personnage tel que dessiné et sa voix (`Orus`, `Umbriel`, `Sadachbia`), les bruitages, la
couverture, les textes, et ses sources (dix en tout, passées à `validated` par `tools/sources/approve.py`). L'option
« Shorten it first » lui était offerte pour l'épisode 5 : il le garde à 1:31 ; l'option « Redo « كام؟ » » pour
l'épisode 2 : il garde la prise. Inscrit dans les trois fichiers (`validated`, `hook.validated`), dans le registre et
dans les textes (quran-reels lit les cinq vidéos « ready »). **Les cinq épisodes de la série sont validés.**

**La date et `main`, ses deux réponses du même jour** (questions à choix). La date : « Decide at the review of
13 December » (la session recommandait les dimanches libres à partir du 3 janvier, un sketch par semaine, avec ses
mesures propres ; l'autre option : du 27 au 31 janvier, après le stock) ; la série se place donc à la revue, avec
« فاهمينها غلط » et « الصاحب ساحب », et le point est noté pour elle dans `docs/insights.md` de quran-reels. `main` :
« Yes, PR and merge now » : PR #123 (les trois épisodes, leurs prises, leurs textes, leurs sources, les deux outils),
puis `page-files` pour `nas` (la pré-release publique `page-nas`).

**Sa page** : comptée sur la liste des fichiers de l'artefact, elle pesait 248,25 Mio sur 256. « سنريهم آياتنا » 3,
publié le 5 par quran-reels (`themes.json`), est barré au calendrier et en sort (3,87 Mio) ; les aperçus des épisodes
2, 3 et 5 pèsent 3,65, 3,66 et 4,21 Mio : les trois ensemble dépassent de 170 Ko. Les épisodes 2 et 3 y sont ajoutés
le 6 (la page : 251,84 Mio) ; l'épisode 5 quand la vidéo suivante est publiée et sort (« بس ربنا قال » 1, le 6 à 16 h, libère 1,9 Mio ; le
film du 7, 12,5 Mio avec le quiz 3). Les quiz 4 à 6, publiés sur la page test en novembre, y sont toujours (6,45 Mio) :
le calendrier de la page test n'est pas lu par `gallery.py` ; laissés, ce qu'ils deviennent est sa décision (point
noté pour la revue).

**Sa réponse, le même jour** : « u can delete the quiz from the page ». Lu par la session comme les quiz 4 à 6, ceux
de la question (le quiz 3 sort le 7 sur Instagram et quitte la page de lui-même) ; dit à lui. La règle est dans
l'outil, pas dans une liste à la main : un short qu'une série donne à une autre page seulement (`elsewhere` de
`quiz.yaml`) n'est plus sur sa page, ni sa carte ni ses médias (`other_page` de `gallery.py`,
`tests/test_gallery_calendar.py`). La place libérée (6,45 Mio) a laissé entrer l'épisode 5 de « فيه ناس كده » le jour
même : **les cinq épisodes sont sur sa page**, qui pèse 249,66 Mio (149 fichiers) ; le réveil prévu à 16 h 40 pour
l'épisode 5 est annulé. Le point de la revue du 13 est mis à jour dans quran-reels (la question des quiz n'est plus à
poser). « بس ربنا قال » 1, prévu le 6 à 16 h, sera à barrer au calendrier, une fois publié, à la prochaine mise à jour de la page.

## Le relevé du dimanche du dépôt stats remplace les captures (2026-12-06)

Le propriétaire a créé le dépôt privé `mssnoussi92/quran-words-daily-stats` : chaque dimanche, une session lit TikTok
Studio, YouTube Studio et Meta Business Suite dans son Chrome et écrit un relevé par plateforme (CSV, résumé, ses tableaux
de bord) et un rapport. **Sa décision, le même jour** : ce relevé **remplace les captures TikTok et l'export de YouTube
Studio**, **complète ce que l'API ne donne pas**, et la revue de la semaine le lit avec `insights.json`. Ses quatre
choix (questions à choix, les recommandations de la session) : la revue automatique passe de 09:23 à **20:23** le
dimanche (le relevé du 6 a été poussé vers 14 h) ; le relevé est **importé dans la page « Statistiques »** de quran-reels
(`quran-reels insights import-stats`, PR #154 de quran-reels : sur le relevé du 6, 172 entrées rattachées, dont 21
vidéos thématiques TikTok sur 22 par leur titre anglais) ; les **captures restent en secours** (skill `record-stats`) ;
**les propositions sont faites dans la revue seulement**, le rapport du dépôt stats donne les faits. Et « Spectateurs »
de Business Suite pris pour la portée des reels Facebook. Quatre données manquent encore à l'extraction (« Ont choisi de
regarder » par Short YouTube, l'accroche TikTok par vidéo, les avis « Qualité du contenu » de Meta, la légende TikTok
exacte) : il les ajoute lui-même dans sa session du dépôt stats (son choix). Ici : `CLAUDE.md` et les renvois
`record-stats` et `weekly-review`.

## L'ordinateur passe les huit points (2026-12-06)

**Ce qu'il a demandé** (en anglais) : la première session sur sa machine, lancée dans un dossier vide, installe tout
elle-même (« i prefer that claude do all things, i will only create a folder and start claude code and give him a
prompt »), clone les deux dépôts, puis passe les huit points de `docs/local-environment.md` (§3) ; aucune requête de
voix (le quota du jour était dépensé : six runs de `voice-test` le matin), rien de publié ni de lancé, rien de validé
touché ; le rendu, un test.

**Ce qu'on a trouvé.** git, gh (connecté) et curl y étaient ; **ffmpeg n'était pas installé et la clé Pixabay n'était
pas dans `~/.bashrc`**, bien que donnés pour faits ; un Node 26 était dans `~/.local/bin` (son `homelab`). Sa réponse
quand la session lui a donné la commande root à taper : « le prompt est faux, je veux que tu lances tout, et moi je
peux mettre le mot de passe ». La session l'a lancée par `pkexec` (une fenêtre de mot de passe sur son écran), et a
demandé la clé par une fenêtre `zenity` qui l'écrit dans `~/.bashrc` sans passer par la conversation.

**Installé** : ffmpeg 6.1.1, uv 0.13.13, nvm 0.41.0 et Node 22.23.5, l'identité git depuis `gh api user` (son login
et son adresse noreply GitHub), les deux clones, la branche `work/laptop-setup`, les dépendances de `video/` et le
navigateur de Remotion. Ce qui a marché, dans l'ordre, et les pièges (une connexion lente : `npm ci` en `ETIMEDOUT`
une fois, le modèle Whisper qui échoue par xet et passe en HTTPS en 30 minutes ; le premier hook qui efface le
navigateur de Remotion) : `docs/local-environment.md`, §2.

**Les huit points** (§3, chacun avec ce qu'on y a vu) : 1, le hook ne signale rien ; 2, 186 tests passés et 1 sauté
(`test_sfx.py`, numpy absent de la commande, ici comme dans `validate.yml`), en 12 minutes ; 3, 0 erreur (611
sources ; 28 films et séries) ; 4, `typecheck` en 52 s ; 5, le brouillon de `ghafur` (clip en 14 minutes, dix images,
leur planche) ; 6, **en échec d'abord** : `release.py <tag> --out <dossier> '<motif>'`, la forme écrite dans l'outil,
`CLAUDE.md` et le skill `release-render`, répondait « unrecognized arguments » (argparse : un positionnel `nargs="*"`
est rempli, vide, avec le tag). La session s'est arrêtée dessus ; **son choix** (question à choix) : « Corriger
l'outil » : `parse_intermixed_args()`, `tests/test_release_args.py` ; puis la prise `D-trial-ghafur.flac` téléchargée,
identique octet par octet ; 7, le connecteur de sa page est là (lue par `get_artifact`, rien publié) ; 8, **en échec
d'abord** (le modèle Whisper, 1,6 Go, pas téléchargé : 112 erreurs DNS) ; son choix : « Télécharger seul, puis
rendre » ; puis le rendu.

**La mesure** : `ghafur`, 1 663 images en 15 min 04 s, **1,84 image par seconde** contre environ 4 dans le cloud
(Celeron N5100, 4 cœurs, 16 Go ; `--concurrency=4 --crf=21` ; Chrome ouvert à côté) ; `check.py` juste (55,45 s,
−16,2 LUFS). Ce que cela fait aux rendus : `docs/local-environment.md`, §6.

**La veille**, sa question en cours de route : sous Xfce, sur secteur, sa machine ne se met déjà pas en veille par
défaut ; son choix « Jamais sur secteur » est posé explicitement (§2), et les longs travaux de la session tournent
sous `systemd-inhibit`.

**Ses trois réponses, le même jour** (questions à choix) :

- le dépôt privé, reposé avec la vitesse mesurée (4 h 40 chez lui pour un film, ses trois shorts et leurs jumeaux
  TikTok, contre 70 minutes sur GitHub ; la règle « zéro dépense » exclut des minutes payées) : « Rester public »,
  la recommandation de la session (`docs/local-environment.md`, §6) ;
- la branche : « Oui, PR et fusion » ;
- trois améliorations vues dans la journée : « Les trois, sur cette branche ». Faites et essayées : le hook remet le
  navigateur de Remotion après son `npm ci` sur l'ordinateur (réinstallation forcée : « Remotion's browser: ok ») ;
  `stills.cjs` résout ses chemins (`../build/bundle` passe) ; numpy dans la commande des tests (`CLAUDE.md`, le guide,
  `validate.yml`) : `test_sfx.py` tourne enfin, dans la CI aussi (PR #126 : 198 passés et 1 sauté, contre 185 et 2 sur
  `main` ; le sauté, sans doute `test_sets.py`, qui saute sans ffmpeg, absent du job `validate`).

## 2026-12-06 · « فيه ناس كده » le matin de la semaine du 14

Sa demande, le soir : « on continue comme ça la semaine du 14 aussi sans récitation du matin et on publie les sketch
validés », puis ses réponses aux questions à choix : « Les 5 sketch pour le moment et on crée 2 autres avant samedi »,
« Partout, revu le 13 ». Contre l'avis de la session, dit avant : il décide la deuxième semaine avant d'avoir vu la
première, et c'est sur YouTube que le reel du matin compte le plus (médianes à 48 h du 2026-12-02 : 907 vues contre 276
pour un short thématique ; Instagram 6 contre 128, Facebook 252 contre 207 ; heures différentes). Les cinq épisodes
(`page-nas`) à 10 h du lundi 14 au jeudi 17 et le samedi 19, Facebook, Instagram et YouTube ; Al-Kahf garde le
vendredi 18 ; le dimanche 20, le reel revient, sauf épisode nouveau validé à temps. La revue du 13 regarde les
accroches sur YouTube à 10 h et propose, s'il le faut, de garder le reel sur YouTube. `calendar-matin.md` ;
`config/schedule.yaml` de quran-reels.


## 2026-12-07 · « فيه ناس كده » 6 et 7 : les voix, l'épisode 6 validé

Les deux épisodes de sa demande du 2026-12-06 (« on crée 2 autres avant samedi »), « أبو وشّين!! » (`wishshen`) et
« يوم نحس!! » (`nahs`), scripts validés par lui le 2026-12-06 (`docs/scripts/nas-6-7.md`), dessinés le même soir.

**Les voix** : sept requêtes le matin du 2026-12-07 (le narrateur `D` des deux, « أبو وشّين » en `Achird`, « المتشائم » en
`Enceladus`, « الجار » des deux en `Algenib`, « الحاج » de l'épisode 6 en `Charon`) ; la huitième, « الحاج » de l'épisode 7,
refusée (429) : trois requêtes du jour venaient d'ailleurs que ce dépôt ; elle est redemandée le lendemain. Cinq runs
lancés d'un coup, trois annulés par le groupe de concurrence de `voice-test` avant toute requête : relancés l'un après
l'autre, rien de dépensé, noté dans le skill `narration-takes` (§8). Dans la prise de « المتشائم », Whisper écrit
« تلاتاشر » en chiffres (« 13 ») : l'alignement plaçait « لأ… » 1 s trop tôt ; deux pauses posées à la main
(`pauses` de `nahs.yaml`), lues sur l'enveloppe.

**L'épisode 6** rendu par le workflow `film` (run 47778918417, `only: wishshen`, release brouillon `nas-candidate`) :
1:19, −16,6 LUFS, crête −1,9 dBFS, vu sur planches (les gestes sur leurs répliques, la carte de Bukhari 6058 et ses trois
écrans anglais, 9:119 récité seul à l'écran, la carte de fin) ; « قصدي » y est dit à l'égyptienne, « أصدي ». Envoyé avec
sa couverture et ses textes. **Tout validé par lui le 2026-12-07** (question à choix : « Je valide tout l'épisode 6 » :
la vidéo de 1:19 telle qu'envoyée, le personnage et sa voix `Achird`, les bruitages, la couverture, les textes à coller,
ses quatre sources : Bukhari 6058, 9:119, al-Muyassar et as-Sa'di sur 9:119). **La voix `Enceladus` de « المتشائم »**
gardée par lui sur sa prise (« Garder Enceladus »), à valider sur la vidéo de l'épisode 7.

**Le même jour** : l'épisode 6 est public (`page-files` pour `nas`) et prend **le matin du dimanche 20 à 10 h**, comme il
l'avait décidé le 6 (« le premier validé pour le dimanche 20 ») : sa ligne dans `calendar-matin.md`, le matin du 20 retiré
de `config/schedule.yaml` de quran-reels (les reels reviennent le lundi 21), la tâche planifiée des sketches du matin
étendue au 20. Rappel dit à lui, sans changer sa décision : sur YouTube, le reel du matin fait 907 vues à 48 h contre 276
pour un short thématique ; la revue du 13 regarde ce point. **Sa page** : l'épisode 6 ajouté, « بس ربنا قال » 1, publié le
6, barré au calendrier et sorti ; 252,34 Mio sur 256. Les shorts du matin (`calendar-matin.md`) n'en sortent pas
d'eux-mêmes : `gallery.py` ne lit que `calendar.md` (« والنبي ﷺ علّمنا » 1, publié ce matin, y est encore).

## 2026-12-08 · « فيه ناس كده » 7 validé, en réserve ; les shorts du matin quittent sa page

**La dernière voix** : « الحاج » de l'épisode 7 en `Charon`, la requête refusée la veille, faite le matin du 2026-12-08
(une requête). **Le rendu** par le workflow `film` (`only: nahs`, release brouillon `nas-candidate`) : 1:34, −16,4 LUFS,
crête −4,5 dBFS, contre « ≈ 1:24 » estimé (la carte de Tirmidhi 1614, dite par le narrateur, et 27:47 font 35 s). Vu sur
planches : un défaut dans le plan du rétroviseur (« ماله وشّي؟! », 1,2 s), l'enseigne « بقالة » derrière le nom de la
série en haut ; le plan recadré plus haut (`MIRROR_Z` de `Nas.tsx`) et l'épisode rendu de nouveau (run 48018822006),
sans requête de voix. Envoyé avec sa couverture et ses textes. **Tout validé par lui le 2026-12-08** (question à choix :
« Je valide tout l'épisode 7 » : la vidéo de 1:34 telle qu'envoyée, la voix `Enceladus` de « المتشائم », les textes à
coller, ses trois sources : Tirmidhi 1614, 27:47, al-Muyassar sur 27:47). **Sa date** : « En réserve, placé à la revue du
20 » (son choix ; la revue aura les chiffres à 48 h des cinq premiers sketchs, du 14 au 19), noté pour elle dans
`docs/insights.md` de quran-reels.

**Sa page** : `gallery.py` lit aussi `calendar-matin.md` (`ALSO`, `--also`) : une ligne barrée du calendrier du matin y
sort sa vidéo, comme celles de `calendar.md`. Barrés ce jour, d'après `themes.json` et `themes-matin.json` de quran-reels :
le film « مخيّر ولا مسيّر؟ » et le quiz 3 (Instagram) du lundi 7, « والنبي ﷺ علّمنا » 1 du matin du 7. L'épisode 7 y entre.

## 2026-12-20 · Les dimanches de janvier : « فيه ناس كده » 7, puis « فاهمينها غلط »

**Sa décision à la revue du 20 décembre** (quran-reels, ticket #166 ; question à choix : « Ép. 7 le 3, Ghalat ensuite », la
recommandation de la session) : « فيه ناس كده » 7, « يوم نحس!! », le dimanche 3 janvier à 16 h ; « فاهمينها غلط » 1 à 4 les
dimanches 10, 17, 24 et 31 janvier à 16 h ; Facebook, Instagram et YouTube (`docs/retention/calendar.md`). Les dimanches de
janvier étaient libres : une vidéo de plus, sans retirer le reel du matin. Les chiffres de la revue : les sketches du matin
(14 au 19 décembre) ont fait mieux que les reels et les accroches sur YouTube (703 vues à 48 h, n = 3, contre 537 pour les
accroches) ; les sketches en général, 1 218 sur YouTube en médiane (n = 5, « تخيّل لو… » 1 à 4 098), contre 410 pour les autres
shorts de 16 h. Fichiers publics (`page-nas`, `page-ghalat`) ; `tools/trial/reels_reads.py` : les cinq vidéos « ready »,
et le lecteur de quran-reels rattache chaque dimanche à sa vidéo. « الصاحب ساحب » reste en réserve. **La production après le
26 janvier se décide à la revue du 3 janvier** (son choix ; la session recommandait des sketches en shorts, sans film 16:9 :
les cinq films mis en ligne par quran-reels ont fait 31 vues au plus sur YouTube).


### 2026-12-20 · Un quiz 7 pour Instagram, « «سفرة» في سورة عبس؟ »

Sa demande du soir : « sur Instagram il faut produire un épisode de quiz pour lundi » (le film du lundi 21 n'y va pas ; les
trois quiz de la Page étaient sortis). Avis donné avant : le quiz 3 a fait 1 398 vues à 48 h sur Instagram, comme les autres
vidéos de décembre (1 248 en médiane, 25 vidéos), mais aucun commentaire, sa raison d'être ; son gain est de remplir le lundi
d'Instagram. Trois choix proposés (« سفرة » recommandé, « نعمة الله » 14:34, un quiz de la page test signé de nouveau) :
**script « سفرة » validé** le même soir (80:15 : les anges, al-Muyassar, as-Sa'di, Ibn Kathir avec Ibn Jarir ; la nuit du
quiz 2). Sources au registre, coupe de 80:11-16 (la fin de 80:16 sur l'enveloppe), voix : **la première prise lisait
« سُفرة »** (mesure des voyelles : F2 ≈ 980 Hz), refaite avec le mot voyellé dans la réplique (la règle de `voice-spelling`,
oubliée avant la requête) ; deux requêtes. Rendu par le workflow `film` (run 50685720087, 0:49), **tout validé par lui le
2026-12-20** (« je valide tout » : la vidéo, la voix, la couverture, la légende Instagram, les 11 sources). Au calendrier le
lundi 21 décembre à 16 h, Instagram seul (`content/trial/safara.yaml`, `docs/scripts/quiz.md`, « Short 7 »).

**Sa page** (« oui, republie la page ») : le quiz 7 y entre, en tête ; barrés au calendrier d'après `themes.json` et
`themes-matin.json` de quran-reels, les vidéos publiées du 8 au 20 décembre (13 lignes de `calendar.md`, 10 de
`calendar-matin.md`) sortent de la page : 24 cartes et 48 médias, et six sections entières (« تخيّل لو… », « والنبي ﷺ علّمنا »,
« بس ربنا قال » 2 à 5, « مخيّر ولا مسيّر؟ », « سنريهم آياتنا », « آية وحكايتها »). Refaite sur des vidéos-témoins
(`witness.py`), les cartes restantes identiques à la page en ligne ; seuls `index.html` et les deux médias du quiz envoyés.
Elle pèse ≈ 167 Mio sur 256.

### 2026-12-21 · TikTok : un essai des sketches « تخيّل لو… » en arabe

À la revue du 2026-12-20, les accroches anglaises de la chaîne TikTok ne font pas mieux que ses premières vidéos (604 vues
et 3,4 s regardées, n = 4, contre 636 et 3,8 s) ; son choix : TikTok ne reçoit plus que les brouillons du du'a. Puis sa
question (« Tu recommandes qu'on produise quelque chose pour TikTok ? ») : la session déconseille une production nouvelle
(rien ne dit encore quelle forme y marche, et la voix gratuite est comptée) et propose un essai qui ne coûte aucune
requête de voix. **Son choix** (question à choix : « Tester 3 sketches validés ») : les trois shorts de « تخيّل لو… » tels
qu'ils sont sur la Page, en égyptien sous-titré en anglais. `tiktok` ajouté aux `platforms` de `takhayyal.yaml`, les trois
jumeaux rendus signés `@quran.words.daily` par le workflow `film` (`only: tiktok`, run 50694801120 : 1:03, 1:07, 1:04,
−16 LUFS, vus sur planches), leurs légendes TikTok les mêmes que sur Instagram (`publication-takhayyal.md`). **Vidéos et
légendes validées par lui le 2026-12-21** (« Je valide les 3 vidéos et les 3 légendes »). Au calendrier TikTok, en
brouillon à 11 h, les 23, 24 et 25 décembre (`calendar-tiktok.md`, fichiers `page-takhayyal`) ; jugé à la revue du
3 janvier (`trials` de quran-reels, `docs/tiktok.md`).

### 2026-12-21 · Une série nouvelle, « أعطى كل شيء خلقه », et l'essai de la 3D (prêt, pas lancé)

Deux reels Facebook envoyés par le propriétaire (l'éléphant en pâte à modeler de « سر الخلقة », le mari qui ronfle de
« ASAP ») : analysés sur leurs images et leur son (`reference/khalq-styles-analysis.md`). Sa proposition : l'éléphant
comme base d'une série « ولله في خلقه شؤون ». **Avis donné** : un dicton, pas un texte, et souvent ironique ;
« أعطى كل شيء خلقه » (20:50) porte la thèse de chaque épisode ; pas d'ouverture « تخيّل… » (la série « تخيّل لو… ») ;
aucun chiffre sans source. Sa question « pourquoi on ne peut pas produire de 3D ? » : la référence vient très
probablement d'une IA vidéo (payante, ou une carte graphique) ; la vraie 3D est gratuite mais coûte des jours
d'outillage et un rendu lent sans carte graphique. **Ses choix** (questions à choix) : le nom « أعطى كل شيء خلقه », les
animaux d'abord, un essai côte à côte (le même plan de 5 s en vraie 3D, Three.js, et en faux 3D, FLUX en pâte à
modeler animé en calques). **Pas lancé, à sa demande** : choix et styles enregistrés, l'essai prêt
(`content/sets/khalq.yaml`, la fiche de `docs/themes.md`), il donne le go.


### 2026-12-27 · Quiz 8 « «أمّة» في سورة يوسف؟ » : le quiz expliqué par un sketch de la rue

Sa demande après la revue du 27 (« Prépare quelque chose pour Instagram pour demain » ; le film « سؤال صعب » du lundi 28
n'y va pas) : une vidéo neuve de « معاك 5 ثواني », plutôt qu'un short validé de la réserve (« الصاحب ساحب » 1 était recommandé).
Sa condition : l'explication « dans le style d'une vidéo qui a été bien vue ». Mesuré : « فيه ناس كده » est la série la plus vue
à 48 h sur les trois plateformes (n = 6 : Facebook 512 vues contre environ 200, Instagram 1 526, YouTube 742) ; le quiz 7, sur la
nuit générée, avait fait 4 vues sur Instagram. Le quiz se pose donc comme les autres (muet, cinq secondes), puis se joue dans la
rue de la série (`UMMA_SCENES` de `Nas.tsx`) : le café voilé sous la question, le verset et le sens ; « الجار » et « الحاج » du
pilote avec leurs voix validées ; la scène des saisons de « جاي حالًا!! » pour « une longue durée ». Le mot : « أُمَّةٍ » de 12:45
(al-Muyassar, as-Sa'di : une durée) ; les deux mauvais choix sont de vrais sens du même mot (28:23, 16:120 : leurs numéros écrits,
jamais dits, `sources` de type `ayah`). **Script validé par lui le 2026-12-27** (« Je valide le script ») ; trois voix (narrateur,
« الجار », « الحاج » : trois requêtes), coupe de 12:45 (11,76 s), rendu par le workflow `film` (run 52177560240 : 0:55,
−16,4 LUFS, vu sur planches) ; la couverture d'un dessin de la rue écrit son propre titre (Cover.tsx), refaite au run suivant. **Tout validé par lui le 2026-12-27** (« Je valide tout » : la vidéo, les trois voix, la couverture, la légende Instagram,
les 7 sources). Au calendrier le lundi 28 décembre, Instagram seul, à 16 h (`calendar.md`, fichiers `page-quiz`).

### 2026-12-27 · « إنت نحلة ولا دبّانة؟! », le pilote en 3D (« أعطى كل شيء خلقه », épisode 1)

Son go : « Let's try to create a 3d pilote and take in our mind the statics we alrzady have », puis l'abeille et son hadith.
**Les chiffres d'abord** (`dataset.json`, 46 vidéos ; détail et limites dans `docs/scripts/khalq.md`) : rester 3 s va avec les
vues (0,76), les partages aussi (0,81), un personnage au problème visible et un gros titre retiennent 50 à 70 % ; d'où la mouche
qui parle, l'abeille muette, le titre en question sur soi, le sketch fini à 24 s et l'appel à envoyer en compliment.
**Ses choix** (questions à choix) : « Blender, vraie 3D », « L'abeille », « Oui, ce hadith seulement », « Je valide le script
« نحلة » ». **La 3D** : `bpy` 5.3.1, gratuit, Cycles sur processeur ; deux personnages, sept décors et 22 plans en argile
(`tools/clay/`), posés sur les temps des deux voix ; un brouillon entier à 25 % en six minutes sur GitHub, regardé sur planches,
puis la pleine taille. **Corrigé sur le brouillon** : la mouche passait devant la poubelle au lieu d'y plonger, la branche
cassait sans que cela se voie, l'abeille sortait du cadre deux fois et passait sous le texte de la carte. **Le hadith** : un
seul, admis par son id (`hadith.exceptions`), jamais lu, le jugement d'al-Albani exigé par les tests ; dans le livre d'al-Bayhaqi
lui-même, le mot est « عود شجر » et une version est la parole du Compagnon (écrit dans la fiche, dit à lui le 28).
**Rendu final le 2026-12-28** : 766 images de Blender en pleine taille (workflow `clay`, dix parts), montage dans la session
(1:12, −16,7 LUFS), la carte du hadith remontée au-dessus des ailes (`cardRoom`) ; la bande muette se lit dans le run qui l'a
dessinée (`clip.run`, gardée 7 jours), pour que le workflow `film` mette la vidéo finie dans `khalq-candidate`.

### 2026-12-28 · « الكوتش ولعة » 1, « شاف رسالتك… وما ردّش؟! » : la satire racontée

Sa demande pendant le rendu de l'abeille : une vidéo d'un autre style, après avoir revu les styles déjà discutés. **Ses choix**
(questions à choix) : « A · La satire racontée », « Je valide le script « شاف رسالتك » », le nom « الكوتش ولعة ». Une seule requête de
voix (`186-trial-seen`), 17:53 par Tawfiq As-Sayegh (16,2 s), dix-sept scènes dessinées dans `Coach.tsx` sur les bonshommes de
« تخيّل لو… ». **Sa correction pendant les dessins** : « وحشتني… تيجي نتعشّى؟ » fait penser à une relation amoureuse → « عندي
مشكلة… ومحتاجلك » (écrit à l'écran, la voix ne change pas) ; inscrit dans `content/wording.yaml`. **Sous-titre mot à mot**
(`caption.words`). **Deux bruitages de plus** (`door-knock`, `door-open`) : un coup seul s'entendait comme un choc, trois
coups comme « on frappe à la porte » (modèle d'écoute, « strong »).

### 2026-12-28 · Les yeux doublés des bonshommes : la cause trouvée et corrigée

Vu sur le premier rendu de « شاف رسالتك » : un œil de l'image d'avant restait sous le nouveau. Dans le visage partagé des
sketches (`Takhayyal.tsx`), l'œil et le sourcil d'un même côté portaient la même clé React ; quand un sourcil apparaissait,
l'ancien œil n'était pas retiré. **Les images fixes ne le montrent jamais** (chacune part d'une page neuve) : le défaut est
passé sur toutes les planches depuis le 3 décembre. Clés séparées, un test (`tests/test_face_keys.py`), et un outil,
`tools/trial/same.py`, qui liste ce qui diffère entre une vidéo validée et sa version refaite. **Touchées et déjà
publiées** (laissées telles quelles) : « تخيّل لو… » 1 au moins, par moments. **À venir** : le quiz 8 (0:19-0:31 et 0:39-0:55,
sous le voile) et « يوم نحس!! » (0:25-0:27 et 0:39-0:42) refaits ; rien d'autre n'y change, même son ; à remplacer sur sa parole.

### 2026-12-28 · « الكوتش ولعة » 1 validé, et deux épisodes sur le couple

**L'épisode 1 : tout validé par lui** (« Je valide tout l'épisode 1 » : la vidéo de 1:12, la voix, la couverture, le titre,
l'accroche, la description, le nom anglais « Coach Spark », ses deux sources).

**Sa demande après l'avoir vu** : « un autre vidéo ou 2 comme celui là, la علاقة بين الأزواج ». Deux sujets de tous les jours,
sans menace ni rupture : le « مفيش » qui cache une journée dure (30:21) et le plat qui manque de sel (Bukhari 5409, 25:74).
**Ses choix** (questions à choix) : une femme anonyme se dessine, voilée et en robe longue (« A · Dessinée, voilée », sur
images ; la première dessinée ici, règle ajoutée à `CLAUDE.md`), « Je valide le script « مفيش » », « Je valide le script
« ملح » ». **Bukhari 5409 est la description du Compagnon**, pas une parole du Prophète ﷺ : champ `described_by` au registre,
et un test qui refuse de la montrer comme sa parole. **Deux requêtes de voix** ; « مالِك » au féminin et « إيدَك » au masculin
vérifiés à la mesure des voyelles, l'écran ne les vocalisant pas. **Vingt-huit scènes** (`video/src/trial/CoachPair.tsx`) :
le canapé qui s'allonge et gèle, puis se rapproche pendant le verset ; la montagne de sel. Vu au premier regard : منى debout
avait un pantalon sous sa robe (corps commun aux bonshommes), `Dress` le couvre.

**Avant l'envoi, le même jour** : les deux débuts bougent dès la première image (une poussée lente, le geste qui demande), plus
aucune bulle vide, le visage de منى dégagé, les bruitages baissés là où ils saturaient (0,0 dBFS → −1,0). Rendus par le workflow
`film` (1:23 et 1:17, release brouillon `coach-candidate`).

### 2026-12-28 · L'abeille et les deux épisodes du couple validés ; quatre dates en janvier

**Ses réponses** (quatre questions à choix) : « Je valide tout l'abeille » (la vidéo de 1:12, la voix de la mouche et sa dernière
réplique, « أنا بحاول أهو… », écrite pour être chuchotée et dite à voix haute, la couverture, les textes, le nom anglais « He Gave
Everything Its Form », ses trois sources), « Je valide tout l'épisode 2 », « Je valide tout l'épisode 3 », et « Les 2, 9, 15 et
22 janvier » : l'abeille le 2, « الكوتش ولعة » 1, 2 et 3 les 9, 15 et 22, à la place de shorts sur clip filmé ou à dessin
simple ; huit changent de date et remplissent la fin janvier (`docs/retention/calendar.md`). Huit sources validées.

**Les yeux doublés** (question à choix, avec les images avant et après) : « Remplacer les deux ». Le quiz 8 et « يوم نحس!! »
corrigés remplacent les fichiers publics le jour même (`page-files quiz nas` ; seuls leurs fichiers diffèrent des anciens), le
quiz avant sa publication de 16 h.

**Fusionné et public le même jour** (PR #138, `page-files khalq coach`) ; la page « Films et shorts à publier » refaite : l'abeille,
les trois « الكوتش ولعة » et le quiz 8 y entrent, ce qui est sorti du 21 au 27 décembre en sort. **Vu avant la fusion** : `clay.yml`
partait sur tout push qui porte `tools/clay/ask.json`, donc la fusion aurait relancé un rendu 3D entier ; `main` en est exclu.

**« Est-ce qu'on a des séries produites mais pas planifiées ? »** (sa question, le même jour) : tout ce qui est validé comparé aux
quatre calendriers et à ce que quran-reels a publié. Neuf vidéos n'avaient aucune date (« الصاحب ساحب », « ذكر وحكايته », les adhkar à
lire) et trois quiz (4 à 6) n'étaient sortis que sur la page test. Le short 3 de Moussa et al-Khadir paraît sans date dans ce relevé :
il est publié depuis le 15 novembre, à la main. **Ses deux choix** (questions à choix) : « Les 9, du 1er au 10 février » et « Oui,
sur Instagram seul » pour les quiz, les lundis 4, 11 et 18 janvier. Il avait fait retirer ces quiz de sa page le 2026-12-06, parce
que la Page ne les publiait pas : elle les publie, ils y reviennent (`page_too` de `quiz.yaml`, lu par `gallery.py`).
**29 sources validées par lui le même jour** (question à choix : « Je valide les 29 sources ») : celles que ces vidéos, déjà
validées, avaient encore « proposées » au registre (Tirmidhi 3575 et sa lecture, 13 versets, 15 passages de tafsir). **La
revendication YouTube du 10 décembre** : il regarde « Voir les options » et envoie une capture ; la même voix (Ryadussalihin.org) est
dans le film du 4 janvier, les shorts des 6 et 8 janvier et ceux des 4 et 6 février.

**La revendication du 10 décembre, sa réponse (2026-12-28)** : « La revendication porte sur sourat Hadid et j'ai muter cette
partie ». C'est donc la récitation (57:22 par Tawfiq As-Sayegh, short 3 de « مخيّر ولا مسيّر؟ »), pas la voix du hadith : rien à
changer dans « سجود السهو » ni dans « ذكر وحكايته » 1. La vidéo reste ainsi, le verset affiché sans le son : la refaire perdrait
ses vues pour une vidéo de dix-huit jours. Un short de plus d'une minute revendiqué est bloqué partout par YouTube : le seul
encore à sortir avec cette sourate est `dathur` (57:21), le 6 février. **Le dimanche 7 février** : il veut une vidéo ce jour-là, la
veille du ramadan (attendu le lundi 8, selon l'annonce) ; le reste du ramadan se décide avec lui à la revue du 3 janvier.

**Les deux vidéos du ramadan, produites le même jour (2026-12-28)** : trois idées proposées, sa réponse : « Fait 1 et 3 ». La
première est « رمضان داخل!! » (`ramadan`, « فيه ناس كده » 8, Tirmidhi 2380 et 7:31), la troisième « فاتتك صفحة… يبقى رمضان ضاع؟! »
(`safha`, « الكوتش ولعة » 4, Bukhari 6465 et 15:99). **Scripts validés par lui** (deux questions à choix : « Je valide le script
« رمضان داخل » », « Je valide le script « فاتتك صفحة » ») et la date du second : « Jeudi 11 février ». Cinq requêtes de voix
(textes 189 à 193 ; une voix nouvelle, `Alnilam`, pour « المخزّن »). **La prise de « الجار » répétait « علبة تمر »** : la première fois
est gardée, la prise coupée à 4,95 s, sans autre requête. Dessins : `video/src/trial/NasRamadan.tsx` et
`video/src/trial/CoachPage.tsx` (deux fichiers à part, qui prennent la rue et les personnages de `Nas.tsx` et de
`Coach.tsx`) ; rendus par le workflow `film` (1:24 et 1:13), aux brouillons `nas-candidate` et `coach-candidate`.
**Un hadith dont la question compte** : Bukhari 6465 commence par « سُئِلَ النبي ﷺ أيّ الأعمال أحبّ إلى الله » ; `scripts/validate.py`
refusait un extrait qui ne commence pas aux paroles du Prophète ﷺ : `asked: true` au registre le permet, avec son test.
**Changé en le dessinant** : à côté de 15:99 (« حتى يأتيك اليقين », la mort), une borne de pierre au bord du chemin se lisait
comme une tombe : c'est un panneau de bois en flèche.
**Tout validé par lui le même jour** (deux questions à choix : « Je valide tout « رمضان داخل » », « Je valide tout l'épisode 4 » :
vidéos, voix, couvertures, textes et leurs six sources). Au calendrier : le dimanche 7 et le jeudi 11 février, à 16:00.
