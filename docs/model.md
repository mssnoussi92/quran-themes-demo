# Le modèle : un film et ses shorts

Référence du modèle validé par le propriétaire le 2026-11-11 sur l'histoire de Moussa et d'al-Khadir (un film
de 7:47 et trois shorts). **Décision du même jour : les épisodes doivent être réécrits en suivant ce modèle**
(scènes nouvelles, scripts améliorés, ambiance). Ce fichier dit de quoi une vidéo est faite, où cela s'écrit,
avec quels réglages, et ce que les outils ne font pas encore. La marche à suivre est dans les skills
(`.claude/skills/` : `new-theme`, `write-hook`, `new-scene`, `narration-takes`, `release-render`) ; l'histoire
des décisions dans `docs/retention.md`.

Le dossier s'appelle encore `trial` (l'essai) : `content/trial/`, `tools/trial/`, `video/src/trial/`, et les
compositions `Trial916`, `TrialFilm169`, `TrialFilm916`, `TrialCover916`, `TrialThumb169`, `TrialThumbFrame`. Ce n'est plus un essai.

## Ce qu'on livre

| Vidéo | Format | Pour |
| --- | --- | --- |
| Le film, moins de 10 min | 16:9 | YouTube |
| Le même film en vertical (à l'essai, 2026-11-12 : demande du propriétaire) : même voix et même minutage, les images des shorts, les textes où un short les met ; `<files>-film-9x16.mp4`, composition `TrialFilm916`, demandé par `only: tall` (jamais dans `all`), release brouillon à part `<files>-9x16-candidate`, texte par `publish.py --tall` | 9:16 | Facebook (toute vidéo y est un Reel ; Instagram refuse plus de 3 min) |
| 3 à 6 shorts, chacun tient seul | 9:16 | Facebook, Instagram, YouTube Shorts |
| Les mêmes shorts signés `@quran.words.daily` | 9:16 | TikTok |
| Une couverture par short, une vignette pour le film | 9:16, 16:9 | grille du profil, YouTube |
| Titre et texte à coller, par vidéo et par plateforme | un fichier | le propriétaire publie à la main |

## Ce qu'est une vidéo du modèle

- **L'image** : un clip filmé de nature (mer, lune, ciel), muet, ralenti et bouclé, et **dessus des silhouettes
  dessinées à contre-jour** de ce que dit le texte : des choses et des lieux. Une personne anonyme (une scène type, le
  spectateur) peut être une silhouette ou un bonhomme, sans visage sauf quand un visage simple montre la différence
  (propriétaire, 2026-11-19), jamais un prophète, un Compagnon, une personne connue ni quelqu'un d'un récit du Coran
  ou d'un hadith (propriétaire, 2026-11-15). Le clip dit
  le lieu et l'heure, le dessin dit l'événement.
- **Le verset est récité sur sa scène** (Tawfiq As-Sayegh), son texte au-dessus de l'image, le mot récité en
  or, la traduction dessous ; un verset long passe par pages de 14 mots au plus. Plus de carte sombre.
- **La narration** (voix de synthèse, en égyptien) s'écrit phrase par phrase au rythme de la voix, la dernière
  phrase d'une réplique en or. La voix continue quand l'image change : aucun silence de transition.
- **Une ambiance sous la narration**, un enregistrement de terrain par image, **jamais sous un verset ni un
  hadith** : elle s'éteint avant, vaut zéro pendant, revient après.
- **Un short** = une question, le verset, le sens, ce qu'on ne voit pas, un exemple de vie, la phrase à
  retenir, puis ce qui relie au suivant et l'appel à suivre.
- **Le film** = les shorts repris réplique par réplique (mêmes prises de voix), plus ses propres répliques
  (ouverture, liaisons, conclusion), en chapitres ; le rappel d'abonnement deux fois ; 12 secondes d'image
  calme à la fin pour l'écran de fin de YouTube.

## Où cela s'écrit

```
content/trial/<short>.yaml     un short : clip, ambiance, couverture, textes de publication, segments
content/trial/<film>.yaml      un film : chapitres, vignette, textes de publication (le premier s'appelle film.yaml)
content/voice-test/NN-trial-<id>.txt   le texte dit par la voix : les répliques du fichier, une par ligne, dans l'ordre
content/trial/takes/<voix>-trial-<id>.flac   la prise de la voix pour ce texte (une requête Gemini), gardée
tools/trial/clip.py            le clip filmé (Pixabay, hors dépôt)
tools/trial/prepare.py         un short -> video/public/trial/<id>-<voix>.json (minutage) ; --film <id> : le film
tools/trial/film.py            le film (appelé par prepare.py --film)
tools/trial/sources.py         un verset ou un hadith du registre, prêt à jouer : textes, coupe du récitateur, lecture, nivelage
tools/trial/script.py          le script d'un film et de ses shorts en une page à valider, avec les durées estimées
tools/trial/ambience.py        la nappe d'ambiance d'une vidéo ; --mix : la poser sous une vidéo déjà rendue
tools/trial/publish.py         les textes à coller
tools/trial/check.py           contrôle d'un rendu : format, durée, volume, planches d'images
tools/trial/splice.py          quelques secondes d'une vidéo re-rendues et raccordées, le reste copié tel quel, prouvé image par image
tools/trial/gallery.py         la page du propriétaire : le calendrier de publication en tête (lu dans docs/retention/calendar.md), aperçus allégés, couvertures, textes à coller avec un bouton Copier (dossier build/gallery, publié en artefact privé)
tools/trial/stills.cjs         beaucoup d'images d'un seul paquet (depuis video/) : `<id>:<image>,…` d'un short ou d'un film, ou `<nom>=<props>` ; tools/trial/sheet.py : leurs planches
tools/trial/release.py         les fichiers d'une release de ce dépôt, brouillons compris : les lister, les prendre (par `gh`)
tools/trial/reels_reads.py     ce que quran-reels lira d'un publication-<doc>.md : chaque vidéo prête ou en attente (son lecteur, d'un clone à côté)
tools/sources/approve.py       sa validation de sources, sur sa parole : deux lignes par source (`--what recording` : une lecture), ou rien
tools/trial/rules.py           les règles sur les fichiers d'un film ; tools/trial/videos.py : ses vidéos et images, pour le workflow film
tools/audio/align.py           chaque phrase d'un texte retrouvée dans une longue prise
tools/tts/gemini.py            la voix (dans le workflow voice-test : la clé est un secret du dépôt)
video/src/trial/               Trial.tsx (short), Film.tsx (film), Cover.tsx (couverture, vignette),
                               Boat.tsx, Home.tsx, Wall.tsx (premier film), Dua.tsx (le du'a), Signs.tsx, Kalima.tsx, Count.tsx, Farq.tsx, WordMap.tsx, Sual.tsx, Lens.tsx, Quiz.tsx, Dhikr.tsx, Sahw.tsx et Hayyin.tsx (les séries) : les dessins
video/public/trial/            (ignoré) données préparées, clips, audio
build/trial/ambience/          (ignoré) enregistrements d'ambiance téléchargés
video/out/                     (ignoré) rendus
```

### Un short (`content/trial/<id>.yaml`)

| Champ | Ce que c'est |
| --- | --- |
| `id` | son nom, celui du fichier ; c'est aussi la clé de son dessin (`PICTURES` de `Trial.tsx`, `WIDE` de `Film.tsx`) |
| `handle` | la signature (`@quran_words_daily`) ; celle de TikTok vient de `content/publish.yaml` (`handles`) |
| `clip` | `source: clay` : la vidéo en argile faite pour ce short (`tools/clay/`, « La 3D en argile » plus bas), avec `clip` (son nom), `sharp: true` (sans le flou des fonds) et `rate: 1` ; sinon le clip filmé : `source: pixabay`, `id`, `author`, `page` ; `take`, ce qu'on en garde (`from`, `seconds` : le passage qui sert ; `height` : un 4K réduit ; `pingpong: true` : le passage à l'endroit puis à l'envers, un ciel qui boucle sans saut ; `slow: 5` : cinq fois plus lent, images fondues, pour ce qui n'arrive qu'une fois, un soleil qui se couche sur tout le short, avec `rate: 1`), appliqué par `tools/trial/clip.py` ; et comment il se pose dans le cadre 9:16 : `position` (recadrage), `shift` (px, vers le bas ou le haut, pour laisser sa place au texte), `brightness`, `veil` (la part du voile sombre posé en haut derrière le texte, 1 par défaut ; moins pour une scène de plein jour, dont le ciel doit rester un ciel de jour), `ground` (couleur derrière), `horizon` (hauteur de l'horizon : l'image grandit lentement autour), `rate` (vitesse, 0,85 par défaut) ; `landscape` : les mêmes réglages pour le 16:9 du film, et `side` (le côté du dessin, le texte prend l'autre) |
| `ambience` | l'enregistrement sous la narration : `source: bigsoundbank`, `id`, `title`, `author`, `licence`, `page`, `from` et `seconds` (l'extrait bouclé), `level` (LUFS de la nappe) |
| `verses` | seulement dans le premier film : l'ancien épisode préparé d'où viennent ses versets ; un fichier sans `verses` lit le registre (`tools/trial/sources.py`) |
| `voices` | les voix connues : `D` (Gemini, Algieba), `V` (VoiceTut, secours), `X` (brouillon muet) |
| `text` | son texte de voix : `content/voice-test/<text>.txt` |
| `speakers` | seulement pour un short à plusieurs voix (« فيه ناس كده ») : la voix de chaque personnage, `<label>: { text: <son texte de voix>, who: <le personnage dessiné> }` ; une narration dite par lui porte `voice: <label>` (voir « Plusieurs voix dans un short ») |
| `pauses` | rare : une pause posée à la main dans une prise, `<texte de voix>: { <phrase, comptée de 1>: [début, fin] }` en secondes de la prise, lue sur son enveloppe (`tools/audio/listen.py --envelope`), quand Whisper place une phrase à la mauvaise seconde (une prise d'une réplique, un mot étiré avant « … » : « وإنت… مرتبك كام؟ », 2026-12-06) ; la phrase commence à la fin de cette pause ; `prepare.py` la refuse si ce n'est pas un silence de la prise (une prise refaite : la relire ou l'enlever), et le dit dans sa sortie (« pause set by hand ») ; à dire au propriétaire |
| `cover` | la couverture 9:16 : `scene` montrée, `title` en grand, `tag` au-dessus, `focus` (hauteur du sujet), `at` (la seconde du clip, tel que le short le joue, que montrent la couverture et le panneau de la vignette : sans lui, le début du clip), `file` (nom du fichier livré) |
| `publish` | `title` et `description` (ar, en), `hook` (`ar`, `en` : l'accroche de la légende courte de Facebook, Instagram et TikTok, reprise de la description ; `validated` : la date du « je valide » du propriétaire), `part` (son numéro dans la série) |
| `segments` | dans l'ordre : `narration: <nom>` avec `scene` et `lines` (`ar`, `en` ; `kept: <épisode>.<scène>` pour une réplique validée reprise d'un ancien épisode), `verse: quran.S.A` ou `reading: hadith.<recueil>.<n>` (lu par une vraie voix) avec `scene` ; `card: hadith.<recueil>.<n>` avec `part` (un dhikr à lire, adhkar à enregistrer, 2026-11-17 : l'extrait d'une partie du registre, sans enregistrement, à l'écran le temps de le lire, sans aucun son que l'ambiance ; `count` et `label`, nos mots, « 3 مرات », « بعد المغرب » ; `hold` pour forcer sa durée) ; la narration qui suit une carte peut porter `on_card: true` : elle est dite pendant que la carte reste à l'écran, ses répliques ne s'écrivent pas, la carte dure le temps de la voix (0,6 s avant, 1 s après), au lieu d'une carte muette puis de la voix (demande du propriétaire, 2026-12-03, sur « فاهمينها غلط ») ; `verses: [quran.S.A, quran.S.B, …]` : des versets qui se suivent, récités d'une traite (un récitateur qui enchaîne des versets courts ne laisse aucun silence où couper : leurs coupes se touchent, posées par `recitation.py --set`) ; sur une narration, `sources: [<id>, …]` : ce sur quoi elle repose, écrit à l'écran en référence et dans la description, jamais lu (le hadith dont elle raconte le récit avec ses mots, le passage de tafsir d'où vient le sens qu'elle dit ; depuis le 2026-12-03, « تلات قمصان » : **un verset qu'elle raconte avec ses mots**, `quran.S.A`, dont le numéro s'écrit, « يوسف 15 » · *Yusuf 12:15* : notre voix n'en dit toujours aucun mot, chaque réplique est comparée à tous les versets du registre ; le tafsir d'un verset ainsi raconté est accepté comme celui d'un verset récité, et les crédits le nomment « told in the narration's own words ») |
| `script_validated`, `validated` | la parole du propriétaire : le script, puis la vidéo (`what` : ce qu'elle couvre) ; jamais écrits par l'IA de son propre chef |

Une réplique (`lines`) est coupée en phrases après « ، … . ! ؟ : » : chaque phrase s'écrit quand la voix la
dit. `scene` est le nom d'un état du dessin (`holed`, `fleet`, `sail`, `sea` pour le bateau) : l'image passe de
l'un à l'autre en fondu.

### Une série (`content/trial/<id>.yaml`, avec `shorts`, sans `chapters`)

Des shorts qui tiennent seuls, sans film (la première : `ayah`, « آية وحكايتها », `docs/themes.md`) : `id`, `files`,
`title` (ar, en), `shorts` (dans l'ordre de publication : chaque short annonce le suivant), `handle`, `publish`
(`series`, `hashtags`, `narration`, `out`). `script.py --film <série>` et `rules.py --film <série>` la lisent comme un
film, et toute la chaîne aussi depuis le 2026-11-12 : préparation (des versets récités d'une traite, la référence
d'une narration), rendu par le workflow `film` (des shorts, pas de 16:9), textes à coller, page du propriétaire.
Une série pour une autre page (`ma3ak`, la page test Meta, 2026-11-18) a son `handle` (`@ma3ak.5.thawani`) et ses
`platforms` (`[facebook, instagram]` ; par défaut les quatre de la Page) : ni jumeau TikTok au rendu (il serait signé du
nom TikTok de la Page), et `publish.py` n'écrit que les textes de ses plateformes, signés de son nom (2026-11-19).

**Le style d'enquête de « سنريهم آياتنا »** (`signs`, 2026-11-12, validé par le propriétaire sur trois images de
style) : ce qui s'ajoute au short, et sert à toute série qui en aurait besoin.
- `clip: { source: generated, kind: night, seconds: 20 }` (ou `kind: room`, les murs d'une salle de prière à l'aube, pour « إزاي أعملها؟ » : la fenêtre, le rai de lumière et le tapis sont dessinés par `Sahw.tsx`) : un ciel de nuit que `tools/trial/clip.py` dessine avec
  ffmpeg (aucun téléchargement, rien à créditer ; `setsar=1`, sans quoi le compositeur de Remotion ne lit pas le clip).
- `photos:` : les photographies que les dessins montrent (`{file, credit, licence, page}`, fichiers dans
  `video/public/signs/`, ici ESA/Webb et ESA/Hubble en CC BY 4.0, que leurs conditions veulent créditées sur l'image
  même) ; `publish.py` les crédite (« Images: … »).
- Une source `science` dans le registre (`content/sources/science.yaml` : `ref.year`, `url`, `label` ar et en
  écrits à l'écran, `claim`, `checked` : les pages où la session a vérifié le fait) : une narration peut reposer
  dessus (`sources:`), jamais un verset ni une lecture.
- **Plus de verset coupé** (propriétaire, 2026-11-19 : « ne jamais couper ayah au milieu ») : un verset se récite entier ; `upto` ne reste que dans les 18 shorts validés avant (`CUT_BEFORE_THE_RULE` de `tools/trial/rules.py`, qui le refuse ailleurs). Ce qui suit les décrit.
- `upto: N` sur un segment `verses` d'un seul verset : il n'en récite que les N premiers mots, jusqu'à un signe de
  pause (la signature : 41:53 jusqu'à « أنه الحق ۗ ») ; dans un short comme dans un film (`film.py`, 2026-11-15 : le film de la caverne
  s'arrête dans 18:21 avant la mosquée bâtie sur eux).
- `pause: N` avec `scene` (et des `sfx` si besoin) : un moment sans aucun texte, le dessin seul et ses bruitages (« الصاحب ساحب », 2026-11-19 : les moments joués sans un mot) ; l'ambiance continue dessous, comme sous une narration. Dans un film aussi depuis « تخيّل لو… » (`film.py`, 2026-12-03 : `{ pause: N, picture, scene }`).
- `silent: true` sur un segment de narration (le début rapide de « خريطة كلمة », demande du propriétaire, 2026-11-14) :
  la réplique est écrite à l'écran, aucune voix ne la dit, elle n'est pas dans le texte de la voix ; minutée d'après sa
  longueur, comme un brouillon, et `hold: N` la tient au moins N secondes, le temps de la lire. `at_once: true` l'écrit
  entière dès son début, au lieu d'une phrase après l'autre (la question du quiz, coupée par un « … », 2026-11-17).
- `sfx: [[son, secondes]]` sur un segment : des effets sonores (`tools/trial/sfx.py` : `scan`, les tics du compteur
  sur la grille ; `impact`, le nombre qui tombe ; `whoosh` ; `pops` ; `click` ; `lock`), faits par le code (rien à
  créditer), **aucun son musical**, **jamais sous un verset ni un hadith** (l'outil s'arrête plutôt) ; une piste
  jouée sous la vidéo comme l'ambiance. La liste entière est en tête de `sfx.py` (`crack`, l'écran qui se casse, ajouté
  le 2026-12-03) ; un son que rien ne fait est refusé par `tests/test_sfx.py`. **Dans un film** (2026-12-03) : les
  `sfx` d'un segment du film, et, pour un `reuse` de toutes les répliques d'un segment de short, ceux que ce segment a
  dans son short (`sfx: []` sur le segment du film : aucun) ; `scan` n'y est pas encore joué.
  **Le niveau se lit sur la vidéo rendue, pas sur la somme des pistes** (2026-12-03) : la voix et les effets sont
  mono, et le rendu les joue 3 dB plus bas dans chaque canal stéréo (la sonie ne change pas). Un coup tombé sur un
  mot fait +1 dB au-dessus de la pleine échelle dans la somme brute et -2,0 dBFS dans la vidéo : la ligne « peak »
  de `check.py` dit ce qui est vrai. **Pas toujours** (2026-12-06, « جاي حالًا!! ») : un clic sec (`lock`) tombé sur un
  mot fort faisait +1,2 dBFS dans la somme et **+0,15 dBFS dans la vidéo**, écrêté : l'AAC laisse un clic dépasser son
  niveau de 2 dB environ. Depuis : **un son se baisse là où il tombe**, par une troisième valeur, des décibels, jamais
  plus fort (`sfx: [[lock, "phrase 1 +0.15", -5]]`), et `prepare.py` **prévient avant le rendu** quand la voix et les
  sons passent +0,5 dBFS ensemble (`sfx.with_voice` : la seconde, le son). Les vidéos déjà rendues n'en changent pas :
  rien n'est baissé qui ne soit écrit dans le fichier.
  **Les sons enregistrés** (2026-12-03, `content/sfx/`) : le bruit d'une chose vraie que l'image montre (un téléphone
  qui vibre sur une table, une voiture qui ne démarre pas, un verre qui casse, un coq) ne se fait pas avec du bruit
  filtré. `content/sfx/bank.yaml` nomme chaque son, `tools/trial/foley.py` le rend avec earshot
  (github.com/Leonxlnx/earshot, MIT, que le propriétaire a indiqué ; épinglé par son commit dans la banque), le coupe
  et l'écrit en `content/sfx/<nom>.wav` (16 bits, mono, 48 kHz ; 36 sons, 3,7 Mo) ; `sfx.py` joue le fichier tel quel,
  sous le même nom qu'un son fait (`sfx: [[glass, 1.6]]`) : préparer une vidéo ne demande ni earshot ni réseau.
  `bank.lock.json` dit d'où vient chaque son (le modèle d'earshot, les enregistrements du domaine public dont il est
  appris, tous CC0 : rien à créditer), l'empreinte du fichier, et **ce qu'un modèle d'écoute a entendu** (`--hear`) :
  une session n'entend pas, un son n'entre que si le modèle l'entend comme ce que la banque dit (`says` ; sept
  candidats choisis à l'aveugle ont été refusés ainsi). Ce modèle dit si le son est bien cette chose, pas s'il est
  bon : l'oreille du propriétaire juge, sur les vidéos. **Rien de musical** : `foley.py` refuse une note, un
  instrument, une percussion, un synthétiseur (la sonnerie du réveil, une chose qui sonne, le dit par `rings`).
  Niveaux (`lufs`, les 400 ms les plus forts ; la voix est à -16) : -18 pour un coup sur lequel tombe un gag, -22 à
  -26 pour un son qui dure sous la voix. Un son de plus : une ligne dans `bank.yaml`, `foley.py --only <nom> --hear`
  (la commande est en tête de l'outil), le fichier et le verrou commités ; un nom déjà pris par un son fait est
  refusé (`tests/test_foley.py`).
- `casts: [pov, figure]` dans le fichier d'une série (« une image, puis le verset », 2026-11-15 : « je veux qu'on essaye
  A et B ») : chaque short est dessiné deux fois, la prop `cast` choisit le dessin (`pov` : le spectateur est la
  caméra ; `figure` : une silhouette anonyme sans visage, `Figure` de `video/src/trial/Lens.tsx`, ses poses et sa
  marche) ; `tools/trial/videos.py` liste chaque short dans chaque dessin (`…-blackout-pov.mp4`,
  `…-blackout-figure.mp4`) ; la page montre les deux, les textes à coller les nomment tous deux.
  `published_cast: figure` (« بص تاني », choix du propriétaire, 2026-11-16 : « les 3 en B, la silhouette ») met ce
  dessin en tête de la ligne des fichiers de `publish.py` : c'est lui que quran-reels publie (il prend le premier
  `.mp4` de la ligne).
- `cut: {drop: [...]}` dans le fichier d'un short : la version courte pour Facebook et Instagram (60 à 75 s), la même
  prise de voix, les mêmes versets et images, moins ce que `drop` nomme : un segment de narration (`depth`), une
  réplique (`"close:2"`, indice à partir de 0) ou un verset (son id) ; un élément qui ne correspond à rien est une
  erreur. `open_with: [<narration>]` met ces segments en tête de la version courte (propriétaire, 2026-11-15 :
  « le hook doit partir d'abord » : la question la plus forte ouvre la vidéo), chacun avec ses phrases de la prise. `prepare.py --cut` écrit `<id>-<voix>-cut.json` (`"version": "cut"`) et des fichiers en `-cut` ; `videos.py`
  ajoute la vidéo `…-cut` (props `"version":"cut"`), jamais pour TikTok ni YouTube. **Pour quran-reels** (la convention, 2026-11-15) : une
  fois la coupe validée par le propriétaire (`cut.validated`), `publish.py` ajoute à la ligne des fichiers du short, après
  la couverture, « · version courte pour Facebook et Instagram : `<short>-cut.mp4`, 1:13 » ; `page-files` la rend
  publique avec les autres. La ligne garde sa forme : le premier `.mp4` reste le short entier (YouTube, TikTok), et un
  lecteur qui l'ignore publie le short entier partout, comme avant. quran-reels prend `-cut.mp4` pour Facebook et
  Instagram quand la ligne en nomme un ; les textes sont les mêmes. Pour la mettre dans la release brouillon sans rien re-rendre
  de validé : workflow `film` avec `only: cut` (les seules versions courtes du film), puis `page-files`.
- `lang: en`, `subtitles: fr`, `drawing: <short>` dans le fichier d'un short (la chaîne TikTok, choix du propriétaire du
  2026-11-29 : `docs/tiktok.md`) : **une version dans une autre langue**. Chaque réplique a ses deux clés (`en` dit par la voix
  et écrit en grand, `fr` en sous-titre) ; `prepare.py` fait entendre la prise en anglais à Whisper (`align.py`, `listen.py`,
  `lang`), la chronologie garde `ar` pour ce qui est dit et `en` pour le sous-titre, et dit `lang` et `sub_lang` à
  `Trial.tsx` (`PhraseText`). **Peu de texte, une phrase à la fois** (son choix, 2026-11-29 : « ne pas avoir beaucoup de
  texte ») : la narration écrit en grand la seule phrase que dit la voix (coupée comme partout après « … , . ! ? : »), son
  morceau de sous-titre français sur une ligne dessous, la référence d'un hadith ou d'un tafsir en petit (pour Tirmidhi,
  avec le jugement d'al-Albani, `references(grades=True)`) ; la première réplique, l'accroche, est écrite entière sur la
  première image. Pendant un verset : l'arabe un peu plus petit, le mot récité en or, la traduction anglaise (Sahih
  International) en grand et la française (Hamidullah) dessous, plus petite (sa demande sur les premiers rendus, même jour) ;
  ni référence ni crédit sous le verset. La dernière réplique (l'appel à
  suivre) porte le nom de la page et **les crédits** : les versets (`Quran 21:87-88`), le récitateur, les traductions, puis ce
  sur quoi repose la narration. `rules.py` refuse un sous-titre coupé en un autre nombre de morceaux que sa réplique.
  `drawing` reprend les dessins,
  les scènes et la mise en page d'un short (ses scènes gardent leurs noms) ; le badge de la série et les étiquettes d'une
  frise, des mots arabes, n'y sont pas. `rules.py` demande `publish.title.en` et `.fr`, et refuse six mots de suite de la
  traduction anglaise d'un verset dans la voix. La série : `content/trial/tiktok.yaml`.
- `tail: <secondes>` dans le fichier d'un short : le temps gardé après le dernier mot (1,2 s sinon) ; `kanud-en` tient son
  dernier écran 3 s, pour les crédits et pour passer la minute que TikTok rémunère (`docs/tiktok.md`).
- `opening: { word: <id d'un verset>, index: <n>, voice: <1 à 3>, validated: … }` dans le fichier d'un short (essai du
  propriétaire, revue du 2026-11-29 : les vidéos thématiques perdent plus de la moitié de leurs spectateurs dans leurs
  premières secondes, la bande-annonce s'ouvrait sur un mot) : **l'écran du mot** avant le short, environ 2,5 s. Le mot
  d'un verset du registre (sa place parmi les mots du verset, 0 le premier, -1 le dernier ; jamais tapé), en grand et en
  or, « تعرف معناها؟ » et « Do you know what this word means? » dessous, sur le clip seul sous un voile (le dessin de la
  première scène arrive quand l'écran s'en va) ; la voix du narrateur pose la question `voice` de la prise de l'écran des
  reels (voix D, `D-trial-reel-hook`, `content/voice-test/109-trial-reel-hook.txt`, validée le 2026-11-23 : aucune
  requête nouvelle) et **ne dit jamais le mot** : il est écrit, puis récité dans le short. `prepare.py` en fait le premier
  segment (`kind: "opening"`) et décale le reste du short d'autant, sans rien y changer ; `Trial.tsx` le dessine
  (`OpeningText`) ; `rules.py` refuse un mot hors registre, une place qui n'existe pas, une question qui n'est pas dans la
  prise, et un verset que le short ne récite pas (la réponse doit être dans le short). Jamais dans une version courte.
  Les trois shorts de l'essai : `womb` (12 décembre), `kanud` (26 décembre), `haluu` (5 janvier).
- `drop: [...]` dans le fichier d'un short (propriétaire, 2026-11-20, « après le verset on parle trop ») : ce qui sort de
  la version entière et de son jumeau TikTok, même grammaire que `cut.drop` (`"meaning:0"`, un segment, un verset) ; la
  version courte garde sa propre liste, `cut.drop`, validée à part (« le reste de sa coupe ne change pas »).
  Les répliques restent dans le fichier, dans le texte de la voix et dans la prise : aucune requête de voix, `rules.py`
  compare toujours le texte à toutes les répliques ; `prepare.py` coupe la prise autour d'elles, `script.py` les barre
  (« coupée ») et ne les compte pas, `rules.py` non plus dans sa durée.
- `caption` du layout d'un short (`LAYOUTS` de `Trial.tsx` ; « آية وحكايتها » 2 à 4, 2026-11-20) : la narration après le
  premier verset en sous-titre, en bas et plus petite (deux lignes au plus), l'anglais dessous ; le dessin garde le
  milieu. L'accroche (avant le verset) et l'appel à s'abonner (la dernière réplique, son choix) gardent leur place en grand.
  **Les sketches** (« تخيّل لو… », 2026-12-03) : `caption: { …, always: true, face: "sketch" }` : toute la narration en
  sous-titre dès la première réplique (la première image porte son propre titre, dessiné), dans la police épaisse des
  titres (Cairo Black, blanc cerné de noir, la dernière phrase en jaune) ; plus de voile ni de zoom lent sur l'image (des
  décors clairs, des coupes franches avec une petite poussée à chaque scène) ; le nom de la page et celui de la série
  cernés de même ; l'appel à suivre garde le haut du cadre, dans la même police. Les scènes : `sketch()` de
  `video/src/trial/Takhayyal.tsx` (un décor peint et un dessin par scène, `at(n)` : depuis la n-ième phrase de la voix,
  comptée sur toutes les narrations de la scène, `said` de `Trial.tsx` ; `imagined` : la bordure de nuages ; `dreams` : la
  seconde où elle se referme, `wakes` : celle où elle éclate ; `grey` : le décor sans ses couleurs, l'image arrêtée ;
  le sol à 1350, le sous-titre dessous). **Sous un verset, le voile est automatique** (`reciting` de `Trial.tsx`, reçu
  par le dessin en `recited`) : un voile sombre sur toute l'image, sa bordure comprise, de 0,45 s avant le verset à
  0,6 s après, dans le short comme dans le film ; une scène n'a rien à déclarer.
  Un gag et son bruit tombent sur le mot : `at(n)` pour l'image, `sfx: [[impact, "phrase 2"]]` pour le son, jamais une
  seconde comptée à la main (elle bouge avec la prise) ; « phrase 2 +0.3 » : un peu après le mot (la foule qui voit le
  sol s'ouvrir) ; un nombre négatif : avant le segment (le son de la toute première image, à -0.45 : il s'entend
  avant le premier mot). Le titre de la première image commence sous la ligne du badge
  (y ≥ 470), et rien ne monte au-dessus de 780 dans la scène de la dernière réplique : l'appel à suivre s'écrit là.
  Un décor ne contient rien de ce qu'une scène dessine elle-même (lit, fenêtre, réveil, bureau, voiture) : il serait
  en double (`content/sets/takhayyal.yaml`). **Dans le film** (16:9) : les mêmes scènes, à 0,78 au milieu d'un décor
  peint en large (`sketch(scenes, FILM)`, `TAKHAYYAL_WIDE` ; `WIDE_K`, `WIDE_TOP` : la zone 272 à 1657 du short, de
  −691 à 1771 en largeur), la bordure plus fine (`WIDE_PUFF`) et le voile à la taille du film ; `Film.tsx` les joue
  sans clip et sans zoom (`SKETCHES`), chaque histoire coupée net juste avant son premier plan, la narration en
  sous-titre ancré en bas (`SKETCH_LAYOUT`, `caption.flow` : l'arabe sur une ligne à la plus grande taille qui tient,
  l'anglais et la référence dessous, jamais l'un sur l'autre), le chapitre et le nom de la page cernés. Un titre trop
  haut pour le 16:9 se place ailleurs dans le film (`wide: [x, y]` de `SketchTitle`, contexte `InFilm`).
  **Une ligne au-dessus du titre, dans le short seulement** (les paraboles, 2026-12-04, son choix « Film dit, shorts
  écrit ») : `above: "<texte>"` de `SketchTitle` écrit une pastille (jaune sur encre, « ﷺ » dessiné par la police arabe)
  au-dessus du titre, qui s'écrit alors à 78 % et finit à la même hauteur ; seulement quand le short se joue lui-même
  (contexte `Alone`, donné par `alone` de `Trial.tsx`) : ni la couverture, ni le film, ni le film vertical ne la
  portent, le film le dit par sa voix. Une scène s'ouvre poussée de 5 % : ce qui est en haut monte d'environ 30 px sur
  la première image, la pastille est posée pour rester sous la ligne du nom de la série (`py0 − 80`). Sans `above`,
  rien ne change (« تخيّل لو… », validé).
  Le sous-titre d'un sketch tient sur deux rangées dans le short et dans le film vertical : `captionSize` pose ses mots
  rangée après rangée (0,54 em par lettre de Cairo Black, mesuré sur 82 répliques, 2026-12-03) ; une réplique du film
  de plus de 60 lettres s'y écrit plus petit (48 à 52 px), jamais sur trois rangées avec l'anglais dessus.
  **La caméra du film** (2026-12-03) : sans elle le héros ne fait que 44 % de la hauteur du 16:9 et tout se joue dans
  le tiers du milieu. Une scène donne `cam: (u, at) => [z, x, y]` : z fois plus près, le point (x, y) de la scène posé
  au point (960, 464) du cadre, borné pour que le décor couvre toujours l'image ; `toward(a, b, k)` passe d'un plan à
  un autre sur un mot (`ease(at(n), …)`). **La règle pour cadrer** : à z, l'image montre de y − 490/z (sous la bordure
  de nuages, qui mange environ 70 px ; y − 595/z sans bordure) à y + 585/z (où commence le sous-titre), et 1135/z de
  chaque côté ; un personnage debout sans rien au-dessus de la tête : `[1.45, x, 1015]` (il fait alors 60 à 65 % de la
  hauteur). Ce que le short pose au-dessus de la tête (étiquette, bulle, fenêtre, horloge) se pose **à côté** du
  personnage dans le film : `draw` reçoit `film` en cinquième paramètre, `Tag` prend `wide: [x, y]`, les éléments
  partagés lisent `InFilm`. Le short et le film vertical n'en voient rien (`cam` ne sert qu'au cadre large, jamais à
  une couverture). Une scène dont la dernière réplique s'écrit en grand en haut reste large (`rise` : z 1,1). Chaque
  plan se règle sur des images (`npx remotion still TrialFilm169 … --frame=N`), jamais de tête. **Les décors larges**
  (`content/sets/takhayyal-wide.yaml`, 1024×576 agrandis à 1920×1080, `<id>-wide-<rendu>.jpg`) : les meubles nommés
  « at the far left / far right », le milieu nu (la scène s'y dessine) ; sous un plan à 1,45 ils sont un peu flous,
  ce qui passe derrière un dessin net. **Un décor que les scènes meublent se dessine, il ne se peint pas** (2026-12-03) :
  la chambre du héros (`ROOMS`, `Room` : un mur, une plinthe, un plancher, aux couleurs du matin, de la nuit et du matin
  gris, la même dans le short et dans le film). Peinte trois fois, elle gênait : une armoire là où chaque scène dessine sa
  fenêtre ; puis, demandée nue, un coin en perspective, ou un sol à 85 % de la hauteur quand les personnages sont à 72 %
  (un lit dessiné à plat tenait sur le mur). Un décor peint sert là où la scène ne pose que des personnages (la villa,
  le salon, la rue, le bureau). **Un même lieu peint sous une autre lumière ne se peint pas deux fois** : peintes à part,
  la chambre de nuit et celle du matin gris avaient d'autres meubles que celle du matin ; un décor
  `grade: { of: <décor>, as: night }` est l'image de l'autre, étalonnée par ffmpeg (`grades` du fichier,
  `tools/trial/sets.py <nom> --grade video/public/<nom>`), jamais envoyé à peindre (aucun fichier ne s'en sert depuis
  que la chambre est dessinée ; `tests/test_sets.py` le tient). Les gags
  tombent sur le mot (`saidIn` : les phrases des narrations du film qui montrent cette scène ; quand la scène a des
  répliques reprises d'un short, `reused` dans les données du film, seules celles-là comptent : une réplique propre au
  film dite avant ne décale pas le gag ; un tronçon reste 0,7 s sous le suivant, dont la première réplique commence
  alors : elle ne compte plus pour une scène qui a ses propres répliques, corrigé le 2026-12-03 sur la liaison des
  paraboles, sans rien changer aux films déjà validés). **Une scène propre au film** (`noon` : le jour sans fin) se dessine dans la
  table des scènes de son short, sinon `sketch()` montre la première scène à sa place. **La référence du tafsir sous
  une réplique de sens** (`sources:` d'une narration du film, ou celles de la réplique reprise) est écrite par
  `film.py` (`refs`) et montrée par le film des sketches seulement : les films d'avant ne l'écrivent pas (constaté le
  2026-12-03, laissés tels quels). Le film vertical joue les mêmes scènes dans le cadre et avec le layout du short.
  **Plusieurs voix dans un short** (« فيه ناس كده », 2026-12-04 : des sketches dialogués). `speakers` du fichier nomme
  la voix de chaque personnage (`H: { text: 153-trial-hasud-hasud, who: hasud }` ; le label est dans `voices`, jamais
  `D`, `X` ni `V`), et une narration qu'il dit porte `voice: H` ; sans `voice`, c'est le narrateur. Une prise par voix,
  une requête chacune (`content/trial/takes/<label>-<texte>.flac`). `rules.py` compare chaque texte de voix aux
  répliques de sa voix et refuse à un personnage ce qui est au narrateur (`sources`, `on_card`, `subscribe`) ; « la voix
  de synthèse ne dit ni verset ni hadith » vaut pour chaque voix. `prepare.py` coupe chaque réplique dans la prise de sa
  voix et écrit sur le segment `speaker` (le personnage) et `mouth` (l'ouverture de sa bouche image par image, d'après
  le niveau de sa voix : grande ouverte sur les syllabes les plus fortes seulement, fermée en trois ou quatre images).
  `Trial.tsx` donne au dessin `talking(who)` ; une scène de `sketch()` le reçoit en sixième paramètre (`talk`) et le
  passe au visage (`open` de `FaceSpec` : `look(face, x, y, talk("hasud"))`). Un brouillon avec `--takes` joue les
  voix déjà enregistrées, les autres restent muettes (quatre voix s'enregistrent sur deux jours quand le quota du jour
  est pris).
  **Une rue dessinée** (`video/src/trial/Nas.tsx`) : le décor de cette série n'est pas peint, parce que les scènes le
  changent (rideaux de fer qui tombent, volets, lampe, robinet, soir) : `Street` (`x0` : où commence le plan dans la
  mesure de la rue ; `shut`, `win`, `lamp`, `water`, `dusk`, `board`, `zoom` pour un gros plan), cinq boutiques
  (`BUILDINGS`), les plans dans `VIEW`. Les personnages sont des `Hany` habillés autrement (`Look` : `under` et `over`
  pour un bonnet, une moustache, une barbe ; `long` pour un pantalon) ; الحاج, assis, a son propre dessin (`Hagg`).
  **Une carte de hadith posée sur un sketch** voile l'image comme une récitation (`reciting(…, cards)` de `Trial.tsx`) :
  ses décors sont clairs, la carte ne s'y lirait pas. Ce qui tombe se dessine après ce sur quoi cela tombe (la pancarte
  après le trottoir) et à côté des jambes d'un personnage, jamais derrière : sinon son bruit n'a pas d'image.
  **Mot à mot** (« الكوتش ولعة », 2026-12-28) : `caption: { …, words: true }` : une phrase à la fois, sur une ligne, le mot
  dit en jaune (son temps : sa part des lettres de la phrase, la voix n'a pas de temps par mot). Les scènes du conteur sont
  dans `video/src/trial/Coach.tsx` (rayons `Sun`, conversation `Message`/`Contact`, photo qui brûle `Photo`, slogan `Slogan`,
  fissure `Crack`, redessinée par-dessus le voile du verset).
- `OVERLAYS` et `LAYOUTS` de `video/src/trial/Trial.tsx` : ce qu'un short dessine au-dessus du voile sans bouger
  (le badge de la série, la frise des dates) et où ses textes se placent ; les dessins, photos et frises de la série
  sont dans `video/src/trial/Signs.tsx`. `verseGap` (50 par défaut) : de la référence d'un verset à son texte ; Amiri
  Quran dessine un signe de pause (ۚ ۖ ۗ) haut au-dessus de sa ligne, et sur la première ligne d'un verset il entre dans
  la référence à 50 px (2:286 de `masaa`, 72 px ; il faut environ 70 px à 66 px de texte, 62 à 40).

**« كلمة من القرآن »** (`kalima`, 2026-11-13) : le short du modèle (un clip filmé, des silhouettes dessinées), plus le
mot de l'épisode écrit en grand, en or, dès la première image (jamais dit par la voix : le récitateur le dit le premier)
et le badge de la série au-dessus du voile (`KALIMA_PICTURES`, `KALIMA_OVERLAYS` de `video/src/trial/Kalima.tsx`).
Un épisode peut réciter plusieurs versets séparés (`stone` : 4:49, 4:124, 35:13, chacun avec sa narration).

**« معاك 5 ثواني », le quiz** (`quiz`, 2026-11-17 ; script validé le même jour) : la question écrite sur la première image,
trois choix, un compteur de cinq secondes, la réponse, puis le verset récité et son sens. Ce qui s'ajoute au short :
`quiz:` dans son fichier (`head`, les mots du Coran de la question, par leurs positions dans le verset, `-1` le dernier ;
`blank`, la fin à deviner, qui ne se remplit qu'avec la bonne réponse ; `choices`, `ar` et `en` pour un choix en égyptien,
ou `verse`, `from`, `to` pour des noms pris dans un verset, `right` sur la bonne, `icon` ; `both: true` quand la réponse
est « les deux » ; `speakers`, les deux versets face à face de « qui l'a dit »), lu par `tools/trial/quiz.py`, qui écrit
`video/src/trial/quizData.ts` depuis le registre ; la question est un segment muet (`silent`, `hold: 6.8`, la réponse
à 5 s) avec `sfx: [[count, 0], [impact, 5.0]]` (`count` : cinq tics, `tools/trial/sfx.py`) ; ce qui ne bouge pas est
dessiné au-dessus du voile (`QUIZ_OVERLAYS`), le lieu dessous. Un mauvais choix est un vrai sens ou un vrai nom du Coran,
jamais une invention, et n'est jamais écrit dans le verset.

**Le style compteur, une option** (propriétaire, 2026-11-13 : « enregistre ce style comme option à utiliser si ça
fonctionne, pour une série ou dans une partie »). Il vient d'une vidéo de « إعجاز عددي » qu'il a trouvée attirante ; ce
qu'on en garde est une version à nous, retournée vers la vérification. **Pour** un épisode ou une partie qui compte ou
qui compare (un mot du Coran et ses occurrences, deux versets presque pareils, une affirmation chiffrée qui circule) ;
**pas pour** une histoire, où le clip filmé et ses silhouettes restent le modèle. Rien n'est mesuré : à essayer sur un
épisode avant de l'étendre. Images de style : `docs/retention/count-style-yawm.jpg` (`count-style-frame.py`, cinq images
d'un épisode « يوم 365 » de « سنريهم آياتنا »). **Construit le 2026-11-13** pour l'épisode `days` : `video/src/trial/Count.tsx`
(les dessins, réglés sur le temps de chaque scène) et `tools/trial/count.py` (les comptes refaits sur le Quranic Arabic
Corpus, écrits dans `video/src/trial/countData.ts`, avec leurs tests) ; un autre épisode y ajoute ses données et ses scènes.
Repris le 2026-11-14 pour le pilote sans voix de « خريطة كلمة » (`qalb`) : `tools/trial/wordmap.py` (le mot, ses
occurrences, ses formes, ses sourates, la première et la dernière fois, `video/src/trial/mapData.ts`) et
`video/src/trial/WordMap.tsx` (la grille et les particules de `Count.tsx` ; les mêmes points regroupés en barres, une
pastille par occurrence, par forme puis par sourate ; la première et la dernière fois entourées puis cadenassées).
- **Un nombre fait de particules** qui se rassemblent ; un « = » entre deux comptes.
- **Les comptes en chiffres « 365 »**, pas en chiffres arabes orientaux (propriétaire, 2026-11-13) : dans le nombre en
  particules, la bande des règles, les répliques et les légendes. **Depuis le 2026-11-17, tous les nombres** (sa règle,
  `CLAUDE.md`) : badges, références, dates et chapitres compris ; seul le numéro qui ferme une ayah dans le texte
  coranique (۝١٩) reste comme dans le mushaf.
- **La grille des 6 236 versets** (une pastille par verset, dans l'ordre du mushaf, de droite à gauche) : en or les
  versets du mot compté ; en anneau vide ceux qu'une règle retire ; un second mot dans une autre couleur.
- **La bande des règles**, au pied de l'image, à la place de la frise des dates de « سنريهم آياتنا » : chaque règle de
  comptage et le nombre qu'elle donne (475, 445, 375, 365), celle qu'on raconte allumée.
- **Le verset** récité, le mot compté en or, un schéma dessous (les phases de la lune sous 10:5).
- **Ce qui ne change pas** : nos polices (Amiri, Amiri Quran, Lora), la nuit et l'or, le badge de la série et la
  signature ; une affirmation qu'on réfute est montrée **comme une affirmation** dès la première image (« بيقولوا »,
  entre guillemets, un « ؟ » dessus), jamais dite par notre voix (skill `write-hook`) ; chaque
  nombre est compté par un script sur le Quranic Arabic Corpus, jamais tapé, et la règle de comptage est écrite à
  l'écran.

### Un film (`content/trial/<id>.yaml`, avec `chapters`)

| Champ | Ce que c'est |
| --- | --- |
| `id`, `files` | son nom (le premier : `film`) ; `files` : le début du nom des vidéos livrées (`khidr-film-16x9.mp4`, `khidr-short-<n>-<id>.mp4`) ; `ambience_after: true`, le premier film seulement : son ambiance a été posée sous les vidéos déjà rendues, et ses vidéos validées s'appellent `…-ambience.mp4` (les films suivants sont rendus avec leur ambiance et gardent leurs noms) |
| `text` | le texte de voix de ses répliques propres (une requête pour toutes) |
| `verses` | seulement dans le premier film (ancien épisode préparé) ; sinon le registre |
| `outro` | secondes d'image calme à la fin (12) |
| `thumbnail` | la vignette : `title`, `tag`, `panels` (les shorts montrés côte à côte, le premier à droite), `file` ; et ses **vignettes dédiées**, `options` (voir plus bas) |
| `publish` | `title`, `series` (le nom de la série, repris par les shorts), `description`, `hook` (pour le film en 9:16 sur Facebook, comme un short), `hashtags` (2 ou 3, ceux du thème), `narration` (la ligne qui déclare la voix IA, par voix), `out` (où écrire les textes à coller) |
| `chapters` | chacun : `id`, `title` (ar, en : un chapitre YouTube), `number`, `segments` |

Un segment de film est l'un de : `reuse: <short>.<narration>` (les répliques d'un short, sa prise telle
quelle ; `lines: [..]` pour n'en prendre que certaines), `narration: <nom>` avec ses `lines` (répliques propres
au film), `verse: quran.S.A`, `reading: hadith.<recueil>.<n>` (hadith lu par une vraie voix ; `part: <nom>` n'en joue qu'une partie : le registre
du hadith liste `parts` (`excerpt_ar`, `excerpt_en` copiés du texte, `recording` : `start`, `end`, `heard`, `status` dans
la lecture entière, qui lui donne lecteur, fichier et licence, sauf si la partie nomme les siens : une autre voix qui dit ces mots,
le dhikr dit par un récitateur dans « ذكر وحكايته », ses temps sont alors dans son propre fichier) ; sans `part`, toute la lecture : un short joue une
partie, le film le tout ; un hadith en carte dont l'extrait garde la question posée au Prophète ﷺ porte `asked: true` au registre :
`scripts/validate.py` veut sinon que l'extrait commence à ses paroles, Bukhari 6465). `picture` (un
short) et `scene` disent l'image, gardés d'un segment au suivant ; `shots` donne une image par phrase
(l'ouverture) ; `subscribe: true` fait passer le rappel d'abonnement pendant ce segment.

**Les répliques propres d'un film dans un autre ordre que sa prise** (les paraboles, 2026-12-04) : une prise ne se
retouche pas, mais ses répliques peuvent se jouer dans un autre ordre, sans requête de voix. Le texte de voix reste
tel qu'il a été dit ; le fichier du film écrit ses segments dans l'ordre joué. `film.py` retrouve chaque réplique dans
la prise par ses mots (`in_take_order` : les mêmes répliques, mot pour mot, une réplique dite deux fois comptée deux
fois) ; `rules.py` l'accepte pour un film seulement et le dit en information (« the film plays its own lines in
another order… »), et refuse toujours un mot changé, comme un short dont deux narrations seraient échangées
(`tests/test_trial_rules.py`). À écouter après coup : une réplique dite pour suivre une autre peut sonner autrement
en premier (Whisper entend les deux coupes entières sur `amthal` ; l'oreille du propriétaire juge).

**Un hadith joué phrase par phrase** (les paraboles, « واضرب لهم مثلًا », 2026-12-03). Une lecture entière s'écrit d'un
bloc, entre « », pendant toute sa durée ; une parabole se joue au contraire à mesure qu'elle est lue. Le registre le
dit dans la lecture elle-même, `recording.phrases` : une ligne par phrase du lecteur, `words` (combien de mots
affichés elle compte, dans l'ordre), `at` (la seconde du fichier où il la commence, mesurée sur l'enveloppe : il
respire entre deux phrases) et `en` (du premier au dernier mot, à partir de 1, de la traduction publiée qui la dit).
Rien n'y est tapé : les mots sont découpés dans les textes du registre. `scripts/validate.py` refuse des phrases qui
ne font pas tous les mots affichés, qui ne se suivent pas dans la lecture, ou dont l'anglais saute un mot de la
traduction entre deux phrases (son début, « Narrated… said, », et un renvoi final peuvent rester dehors).
`tools/trial/sources.py` (`phrases_of`) donne alors à la vidéo `phrases` (`start`, `text`, `en`) ; `Trial.tsx`
(`ReadingPhrases`) n'écrit que la phrase en cours, en or, là où le gabarit écrit ses sous-titres, sa traduction
dessous, la référence et le lecteur pendant toute la lecture ; et `said(scène, n)` d'un dessin compte ces phrases :
le dessin d'une parabole avance avec les mots du hadith (dans le film aussi, `saidIn`). Sans `phrases`, rien ne change.
Une partie de hadith (`part`) n'en a pas encore.

**Les deux mondes d'une parabole** (`video/src/trial/Amthal.tsx`, sur le moteur des sketches, `sketch()` de
`Takhayyal.tsx`). Le récit du hadith est une image de livre : ciel de papier, encre, un filet doré double autour du
cadre (`border`, donné à `over` de la scène), des bonshommes sobres (`Man` : le `Stick` gris de « الصاحب ساحب », qui ne
font que ce que dit la phrase lue) ou personne (la tige et le cèdre). La morale est le monde de هاني, sur ses décors,
sans filet. Les deux ne se mêlent jamais dans une image. Une scène peut dessiner son propre fond sur tout le cadre
(`back(frame, u, t, at)` ; `null` : le décor peint ou dessiné de `set`) et un dessus hors caméra (`over`) ; `Wide`
porte un dessin fait pour le short dans le cadre du film. **Ce qui n'est jamais montré** : le naufrage (« هلكوا جميعا »
est lu, l'image s'éteint avant), et là où le texte parle d'Allah seuls les mots restent sur le désert vide.
**Les images propres au film** (`SAFINA_FILM`, `RAHILA_FILM`, `KHAMA_FILM` : `first`, `trio`, `page`, `why`, `leave`,
`green`, `book`) : l'ouverture (une image par phrase, les trois côte à côte, puis gardées sur une page de cahier), les
deux liaisons, un mushaf ouvert sans main ni mot dessiné (des traits) pour 39:27. Dans le cadre du film, un dessin a le
x du short de -690 à 1770 et, au-dessus de ses sous-titres, le y du short de 272 à 1360. **Elles sont dans les deux
tables** (`AMTHAL_WIDE` et, depuis le 2026-12-04, `AMTHAL_PICTURES`) : le film vertical (`only: tall`) joue dans le
cadre du short, et une scène absente de la table du short y montrait la première du short, son titre compris. `draw`
reçoit `film` : en 9:16 les trois images sont l'une sous l'autre (`STACKED`) puis gardées sur une page debout
(`ON_A_TALL_PAGE`, `Page film={false}`). Un short ne nomme aucune de ces scènes : rien n'y change.

**Le moteur sobre de « تلات قمصان »** (`video/src/trial/Yusuf.tsx`, `quiet()`, 2026-12-04 ; son choix « B · sober »).
Ni clip filmé ni bonhomme : un décor peint, la chemise dessinée par-dessus, personne. Le layout dit `still: true`
(l'image ne grossit pas d'elle-même : chaque scène a sa caméra). Une scène (`QuietScene`) a ses décors (`sets`, des
`SetLayer` posés l'un sur l'autre : `id`, `o`, `cam`, `dim`, ce qui lui est attaché, `tied`), ce qu'elle dessine
dessus dans le cadre du short (`draw`) et, dans le short seul, le titre de la première image (`over`). `c.at(n)` : depuis
la n-ième phrase de la voix ; `c.recited` : pendant un verset.
- **Un lieu a deux peintures** : `video/public/yusuf/<id>-sober.jpg` (9:16, `content/sets/yusuf.yaml`) et
  `<id>-wide-sober.jpg` (16:9, `content/sets/yusuf-wide.yaml`, le sujet dans la moitié gauche), et rien n'y est au même
  endroit. `MARKS[id]` donne le même repère dans chacune (`tall`, `wide` : x, y, taille ; le pied d'une porte et sa
  hauteur) et, s'il le faut, où le film le montre (`show` ; par défaut là où l'image du short, posée à gauche du film
  par `LEFT`, l'aurait) : la peinture large est déplacée et agrandie pour que son repère y soit, ce qui est attaché au
  décor le suit, et là où elle finit avant le bord droit elle se fond dans la nuit (ce côté est celui des textes).
  `own` : dessiné dans la peinture même, dans ses coordonnées (la lumière d'une fenêtre : les deux peintures n'ont pas
  la même) ; `wcam` : une caméra propre au film sur la peinture large ; `lower(c, by, …)` : ce que le cadrage de
  gauche couperait par le haut (un téléphone, deux bulles) descend dans le film.
- **Les scènes propres au film** (`sky`, `stars`, `road`, `granary`, `window`, `arrive`, `fulfilled`, `path`, `sight`,
  `all`, `open`) sont dans la table de leur short, donc dans les deux cadres : le film vertical les joue. `open` est
  l'image du `hook` sans le titre que le short y dessine (l'ouverture du film en 9:16).
- **Chaque décor peint est regardé agrandi avant d'être employé** (aucune personne, aucun animal, aucun texte) ; ce que
  la session a effacé est noté dans le fichier des décors (une silhouette sur une crête, des oiseaux, deux cadres au
  mur). Le lecteur des films donne à ces images `said` et `recited` (`QUIET` de `Film.tsx`).
- **Le titre de la première image** (`Title`, dans `over` de la scène `hook`) : deux lignes, hors de la caméra. Depuis
  son choix du 2026-12-04, une ligne au-dessus (`above`, « من قصة يوسف عليه السلام », entre deux filets), le titre à
  80 % finissant à la même hauteur ; seulement quand le short se joue lui-même (`alone` du contexte, donné par
  `Trial.tsx`) : ni le film ni le film vertical ne la portent. La rangée du nom de la série finit vers y = 300 : la
  ligne s'écrit à 352, le titre commence à 458.

### Les vignettes dédiées d'un film (`thumbnail.options`, choix du propriétaire, 2026-11-21)

La vignette à trois panneaux (`TrialThumb169`) a fait 2,54 % de clics sur 6 963 impressions, surtout en vidéo suggérée,
où elle mesure environ 170 px de large. Le propriétaire veut des vignettes dédiées : **une seule scène du film, en pleine
résolution, sans aucun de ses textes, avec une accroche en deux lignes**. `TrialThumbFrame` (1280×720,
`video/src/trial/ThumbFrame.tsx`) montre le film propre (`Film`, prop `clean` : ni verset, ni traduction, ni narration,
ni sous-titre, ni crédit, ni chapitre, ni nom de la page, ni bouton d'abonnement, ni son ; le clip, les dessins et le
voile restent) arrêté (`Freeze`) au moment `at` de l'option, réduit de 1920×1080 à 1280×720. Dessus : un dégradé sombre du
côté du texte, une étiquette dorée (`Tag`) et deux lignes d'arabe (blanche, puis dorée ; 122 px au plus, réduites si une
ligne dépasserait son bloc). Le coin en bas à droite reste vide (YouTube y écrit la durée). Chaque option du fichier du film :

| Champ | Ce que c'est |
| --- | --- |
| `name` | son nom (minuscules, chiffres, tirets) ; il fait le nom du fichier : `<files>-film-thumbnail-<name>.jpg` |
| `art` | **ou** une scène dessinée pour la vignette seule (`video/src/trial/ThumbArt.tsx`, table `ART` : `qarnayn-barrier`…) : le choix du propriétaire du 2026-11-21 (« il ne faut pas toujours choisir des images du film, on essaie de créer une » image ; « entièrement dessinée ») |
| `at` | **ou** un moment du film, `"5:40"` ou des secondes (le temps du film terminé, pas d'une scène) |
| `lines` | les deux lignes d'accroche (jamais une citation ; les mots refusés s'appliquent) |
| `tag` | l'étiquette dorée |
| `place` | `top` (centré en haut), `left` ou `right` (un bloc d'environ 45 % de la largeur de ce côté, texte aligné à droite) |
| `brightness` | facultatif, 1 par défaut : éclaircit l'image seulement (1,3), jamais le texte |
| `file` | facultatif : un autre nom de fichier |
| `face` | facultatif, `sketch` (« تخيّل لو… », 2026-12-03) : l'accroche dans les lettres des titres de sketches, comme sur les vignettes qu'il a envoyées : l'étiquette jaune, la première ligne jaune cernée de noir, la seconde blanche sur un bandeau rouge, chacune aussi grande que son bloc le permet (largeurs mesurées) ; aucun voile sur l'image |

Les options passent par `video/public/trial/<film>.json` (écrit par `prepare.py --film`, avec `thumbnail.options`) ; la
composition lit aussi la ligne de temps `<film>-<voix>.json`. Le workflow `film` les rend avec `only: all` ou `film`, à côté
de `TrialThumb169` (qui reste), et **seules, avec `only: thumbnail`** : il prépare le film (clips et ligne de temps comme
pour `only: film`), ne rend aucune vidéo et **ajoute** les images à la release brouillon `<files>-candidate` sans retirer les
autres fichiers. Le propriétaire choisit l'option sur les images ; rien n'est validé sans lui. Son choix s'inscrit dans
`thumbnail.use` (le nom de l'option) : `publish.py` nomme alors ce fichier sur la ligne du film (« miniature : … »), et
`page-files` le rend public avec les autres (Dhul-Qarnayn : `barrier`, choisi le 2026-11-21).

**Un film tout dessiné se rend sans être préparé** (2026-11-21) : quand toutes les options sont des `art` (aucune `at`) et
que `only` vaut `thumbnail`, le workflow `film` saute les clips, les prises, Whisper et les récitations : il n'écrit que
`<film>.json` (`prepare.py --film` sans voix) et rend les images en quelques minutes au lieu d'une douzaine (décision :
`videos.py --light`). Une seule option `at` garde la préparation complète.

**Une scène dessinée d'abord** (son choix, 2026-11-21) : un ciel vif au crépuscule, une seule chose en grand (le barrage
chauffé au rouge, le coffre d'or, le soleil dans l'eau sombre), la lumière dessinée pour une image lue à 170 px ; les
silhouettes du film (`Qarnayn.tsx`) en plus grand et plus clair, personne dessiné, rien de l'invisible. Une scène dessinée ne
demande aucun clip : elle se rend dans la session (`npx remotion still … TrialThumbFrame … --props='{"film": …, "option": …,
"data": {"film": null, "option": {…}}}'`), et le voile sous le texte y est plus léger. Le moment du film (`at`) reste
possible quand une image du film est la plus forte.

**Les sketches** (2026-12-03) : **la couverture d'un short est sa première image** (`TrialCover916` : la scène avec le titre
qu'elle dessine elle-même, le badge de la série et le nom de la page comme dans la vidéo, ni voile ni second titre ; `titled`
des dessins ; `cover.title` dit les mêmes mots, pour `publish.py` et la page). L'ancien gabarit (un titre fin sur un voile
sombre) était loin du style demandé. **Les vignettes du film** : deux scènes dessinées (`takhayyal-rich` : هاني de près, le
virement sur son téléphone ; `takhayyal-three` : les trois vœux, une tête chacun), des rayons à plat derrière une grande tête,
l'accroche en `face: sketch` ; lues à 170 px avant d'être proposées (l'ancienne, trois panneaux sous un titre fin, y est
illisible). Les mots et le dessin se choisissent par lui (`thumbnail.use`).

```bash
uv run --with pyyaml python3 tools/trial/videos.py --film <film> --only thumbnail --stills   # ce qui serait rendu
npx remotion still <bundle> TrialThumbFrame out/<film>-thumb.png --frame=45 --props='{"film":"<film>","voice":"D","option":"<nom>","data":null}'
```

## La chaîne, dans l'ordre

```bash
cd video && npm ci && cd ..
uv run --with pyyaml python3 tools/trial/script.py --film <film>       # le script en une page, durées estimées : au propriétaire, avant la voix
uv run --with pyyaml python3 tools/trial/rules.py --film <film>        # les règles sur les fichiers (ou --all ; --draft avant que les lectures soient trouvées) : 0 erreur avant d'écrire au propriétaire
python3 tools/trial/clip.py --search "<ce que l'image doit montrer>" --out <dir>   # chercher un clip pour le plan : table et planche
python3 tools/trial/clip.py --look <n> --out <dir>                     # un clip entier sur 16 images, avant de le retenir
python3 tools/trial/clip.py --trial <id> --out <dir>/<id>.mp4          # le clip du short, préparé comme le dit `clip.take` (PIXABAY_API_KEY de l'environnement)

# brouillon sans voix : le script sur ses scènes, aucune requête dépensée
uv run --with pyyaml --with numpy python3 tools/trial/prepare.py --trial <id> --draft --clip <clip>
(cd video && npx remotion still Trial916 out/<id>-0.png --frame=0 --props='{"trial":"<id>","voice":"X","data":null}')

# la voix : workflow voice-test (skill narration-takes), puis la prise dans content/trial/takes/
uv run --with pyyaml --with faster-whisper==1.1.1 --with numpy python3 tools/trial/prepare.py --trial <id> --voice D --takes content/trial/takes --clip <clip>
uv run --with pyyaml --with faster-whisper==1.1.1 --with numpy python3 tools/trial/prepare.py --film <film> --voice D --takes content/trial/takes

# rendus (skill release-render) : un bundle, puis chaque vidéo ; environ 4 images par seconde sur 4 vCPU
cd video && npx remotion bundle src/index.ts --out-dir <bundle>
npx remotion render <bundle> Trial916 out/<files>-short-<n>-<id>.mp4 --concurrency=4 --crf=21 --props='{"trial":"<id>","voice":"D","data":null}'
npx remotion render <bundle> Trial916 out/<files>-short-<n>-<id>-tiktok.mp4 --concurrency=4 --crf=21 --props='{"trial":"<id>","voice":"D","platform":"tiktok","data":null}'
npx remotion render <bundle> TrialFilm169 out/<files>-film-16x9.mp4 --concurrency=4 --crf=21 --props='{"film":"<film>","voice":"D","data":null}'
npx remotion still <bundle> TrialCover916 out/<id>-cover.png --frame=45 --props='{"trial":"<id>","voice":"D","data":null}'
npx remotion still <bundle> TrialThumb169 out/<film>-thumbnail.png --frame=45 --props='{"film":"<film>","voice":"D","data":null,"panels":null}'
cd .. && python3 tools/trial/check.py video/out/<vidéo>.mp4 --data video/public/trial/<id>-D.json
uv run --with pyyaml python3 tools/trial/publish.py --film <film>
```

**Le même chemin en CI, et le chemin normal** : le workflow `film` (dispatch à la main : `film`, `voice`, `only`,
`ambience`, `from_run`) refait les étapes de préparation et de rendu ci-dessus, une vidéo par job, et livre une
release brouillon `<files>-candidate` (secret `PIXABAY_API_KEY` ; `uv run --with pyyaml python3 tools/trial/videos.py
--film <film>` montre ce qu'il rendrait ; voir « Ce que les outils ne font pas encore », point 3).

## La 3D en argile (« أعطى كل شيء خلقه », choix du propriétaire, 2026-12-27)

Une seule vidéo muette, aussi longue que le short, prend la place du clip filmé : Blender la dessine image par image
(`tools/clay/`, 12 par seconde, comme une vraie pâte à modeler), **posée sur les temps des voix déjà faites**
(`tools/clay/timeline.py`). Remotion n'écrit dessus que le titre, les sous-titres, le verset et la carte, sous un voile
(`video/src/trial/Khalq.tsx`). Environ 74 s par image à 1080×1920 sur un serveur de GitHub : une heure à quatorze pour
une minute, jamais à l'heure d'une publication. Marche à suivre : `tools/clay/README.md`. Les règles du dessin restent :
aucun personnage d'un texte, rien de l'invisible ; pendant « وأوحى ربك », l'abeille est seule dans le ciel.

## Réglages (ce que le propriétaire a validé)

| Quoi | Valeur | Où |
| --- | --- | --- |
| Voix | Gemini 3.8 Flash TTS, `Algieba` (D), en égyptien ; secours VoiceTut `Mohammed` (V) | `voices`, workflow `voice-test` |
| Requêtes de voix | 10 par jour (palier gratuit, par projet Google) : une par texte, jamais par phrase ; une prise faite est gardée | `content/trial/takes/` |
| Pauses de la voix | 0,5 s au plus dans une réplique, 0,7 s entre deux | `PAUSE`, `PAUSE_LINES` (`prepare.py`) |
| Où une phrase commence dans la prise | à la fin du silence qui la précède (−38 dB, 0,12 s au moins) ; sans silence entre deux mots, le creux trouvé à −34, −30 puis −26 dB ; une pause finit avant la fin du premier mot de sa phrase et ne sert qu'à une phrase (règle 3, depuis le du'a ; ces deux précisions, ajoutées pour Dhul-Qarnayn, ne déplacent aucune phrase du du'a) ; le premier film garde la règle 2 (un silence, ou rien) | `LOUDER_FLOORS` (`tools/audio/align.py`), `rule_of` (`prepare.py`) |
| Entre deux segments | 0,35 s d'image seule (short) ; 0,2 s entre deux narrations d'un même chapitre (film) | `GAP`, `BETWEEN`, `BETWEEN_LINES` |
| Début, fin d'un short | 0,5 s avant le premier mot (la première phrase est déjà écrite), 1,2 s après le dernier | `LEAD`, `TAIL` |
| Volume | chaque morceau à −16 LUFS : une récitation ou une lecture par un gain mesuré ; la prise de la voix par `loudnorm` en une passe, qui s'arrête jusqu'à 1,9 dB sous sa cible (mesuré sur douze prises), puis, **depuis Dhul-Qarnayn (règle 4)**, par le gain qui manque, posé sur chaque segment coupé (la prise où l'on cherche les phrases ne change pas). Le premier film (règle 2) et le du'a (`rule: 3` dans ses fichiers) gardent le niveau avec lequel ils ont été validés | `tools/audio/build.py`, `trim` et `rule_of` (`prepare.py`) |
| Ambiance | −36 LUFS (20 LU sous la voix), −38 pour un son aigu (grillons) ; part en 0,8 s avant une récitation, revient en 1 s ; ne revient pas entre deux récitations séparées de moins de 4 s ; une image montrée moins de 8 s ne change pas l'ambiance | `ambience.py` |
| Verset | pages de 14 mots au plus, le mot récité en or | `VERSE_PAGE` (`Trial.tsx`) |
| Traduction | deux lignes au plus dans le film, écrite plus petit sinon | `sub.rows` (`Film.tsx`) |
| Rappel d'abonnement (film) | 4 s, le nom de la page devient un bouton « اشترك · Subscribe » qui se remplit ; deux passages : après la première leçon et sur la dernière phrase ; jamais sur un verset, un hadith ou une mise en garde ; jamais avant 30 s | `subscribe: true`, `film.py` |
| Fin du film | 12 s d'image calme, l'ambiance s'éteint sur les 3 dernières | `outro` |
| Rendu | H.264, `--crf=21`, 30 images par seconde | commandes ci-dessus |

## Catalogues

**Clips filmés.** Le clip se cherche pour le plan du short, puis se prépare (propriétaire, 2026-11-11 : « il
faut chercher des clips qui marchent avec notre plan et les préparer », après deux shorts qui se ressemblaient
sous la même lune). La liste ci-dessous est l'endroit où regarder d'abord, pas une limite : elle vient de
quran-reels (`config/backgrounds.yaml` de ce dépôt, 2026-11-05), qui n'a qu'une nuit. Un clip qui n'y est pas se
trouve avec `tools/trial/clip.py --search` (il écarte ce que Pixabay marque généré par IA ou de basse qualité, ce
qui est trop court ou trop petit, ce dont les mots-clés nomment une personne), se regarde en entier avec `--look`
(personne, aucun animal, aucun texte, aucun bâtiment éclairé ; l'heure change-t-elle en cours de clip ?), se
prépare (`take`), s'essaie derrière le dessin, et **se montre au propriétaire avec sa page Pixabay avant d'être
employé** : « proposé » ici jusqu'à sa parole. Licence Pixabay : usage libre, pas de redistribution du fichier
seul, donc jamais dans le dépôt ; l'auteur est cité dans les descriptions.

| Pixabay | Auteur | Ce qu'il montre | Utilisé |
| --- | --- | --- | --- |
| 22183 | Artvan93 | mer calme au crépuscule, horizon rose (31 s) | le bateau |
| 29238 | Dans4 | pleine lune dans de fins nuages (20 s) | le garçon |
| 21488 | josefgadermaier | le soleil qui se couche derrière des arbres, sur un lac sombre, accéléré (26 s ; ralenti cinq fois : il se couche une fois sur tout le short) | Dhul-Qarnayn, le couchant (approuvé par le propriétaire, 2026-11-11) |
| 225408 | AttilaPergel | un fleuve entre deux parois de roche (les Portes de Fer), vu d'en haut, vertical (18 s) ; un petit bateau passe en bas, caché par le sol dessiné | Dhul-Qarnayn, l'argent refusé (approuvé, 2026-11-11) |
| 381 | FlickrVideos | falaises sombres dans la brume du soir (Grand Canyon), accéléré (20 s) | Dhul-Qarnayn, le barrage (approuvé, 2026-11-11) |
| 26085 | TeeFarm | une plaine nue, le soleil bas sur l'horizon (Namibie, un coucher filmé), 4K (73 s ; 30 s gardées) | Dhul-Qarnayn, le levant, dans le film seulement (approuvé, 2026-11-11) |
| 14955 | adege | ciel étoilé au-dessus du Schlern (Dolomites), accéléré, 4K (17 s) : étoiles qui tournent, traînées d'avions, des nuages dans les 4 dernières secondes ; gardé : 12,5 s, en aller-retour (25 s) | du'a, le lieu de prière ; approuvé par le propriétaire le 2026-11-11 (« parfait », sur la planche de comparaison) |
| 190332 | DancingSky | ciel de nuages au couchant sur une plaine, accéléré, 4K (14 s) | le mur |
| 138588 | Natures_Embrace | vagues au couchant, 4K (29 s) | du'a, le grand poisson |
| 4006 | outlinez | petites vagues sur le sable mouillé, lumière dorée, de près (40 s) | |
| 24216 | javlemus | vue du ciel, vagues sur un rivage de sable brun (31 s) | |
| 208635 | SkyScapeDrone | eau claire peu profonde sur le sable, vertical 4K (11 s) | |
| 133508 | Marsel_beijing | vagues sur sable doré, ciel bleu, vertical (10 s) | |
| 22512 | luc_toutsimplement | vue du ciel, sommet alpin rocheux sous la neige (20 s) | |
| 277097 | vecax | sommet enneigé, nuages qui passent, accéléré (18 s) | |
| 228847 | Kanenori | cascade en forêt, vertical 4K (20 s) | |
| 271161 | McPix22 | ruisseau entre des rochers moussus, 4K (27 s) | |
| 174860 | Alex_Sochi7777 | rivière de forêt, petits rapides, 4K (28 s) | |
| 2119 | bellergy | une aube rose vue d'un drone qui s'élève au-dessus d'une colline boisée et découvre une baie et ses îles (25 s ; ralenti cinq fois : il ne se joue qu'une fois) | série « آية وحكايتها », Ad-Duha : **validé** sur la vidéo (2026-11-12) |
| 16139 | AcornStudioSpain | des dunes de jour, un drone qui avance lentement, 1080p (24 s ; ralenti cinq fois) | série, la caravane (62:11) : **validé** sur la vidéo, en plein jour, sans assombrissement (2026-11-12) |
| 16495 | max_bbb | un ciel d'orage bleu sombre au-dessus d'une ligne d'arbres, accéléré, 1080p (16 s ; ralenti sept fois) | série, 39:53 : **validé** sur la vidéo (2026-11-12) |
| 59291 | trilemedia | soleil au-dessus d'une vallée de brume, 4K (19 s) | du'a, la maison |
| 223338 | adege | orage qui s'assombrit sur des collines, accéléré 4K (40 s) | |
| 287510 | Thamnguyen_TBVN | ruisseau de forêt dans des rayons de soleil, 4K (16 s) | |
| 382582 | Matthias_Groeneveld | pinède dans la brume, rayons de soleil, 4K (12 s) | |
| 18420 | Nature-Stock-Footage | forêt de bouleaux en automne, 4K (12 s) | |
| 90998 | domukuk | aurore et étoiles au-dessus d'arbres, aspect en partie artificiel (55 s) | |
| 116167 | NickyPe | cumulus blancs sur ciel bleu, accéléré 4K (30 s) | |

**Ambiances.** BigSoundBank (Joseph Sardin), tout en CC0 (tout usage, crédit non exigé, cité quand même),
fichier direct `https://bigsoundbank.com/UPLOAD/ogg/<id>.ogg`, jamais dans le dépôt. Validées à l'écoute par le
propriétaire le 2026-11-11 :

| N° | Titre | Ce qu'on entend | Utilisée |
| --- | --- | --- | --- |
| 1448 | Small waves and beach #2 | petites vagues sur une plage, prises à 10 m | le bateau |
| 1880 | Campaign at Night #4 | un pré le soir : grillons, rares grenouilles | le garçon |
| 0659 | Wind in a Tree | le vent dans un arbre, quelques oiseaux | le mur |

Un autre enregistrement se choisit sur la page de BigSoundBank (description, durée, « License CC0 » à lire sur
la page même), et le propriétaire l'entend dans la vidéo avant qu'il soit validé. Wikimedia Commons refuse
les recherches depuis une session (trop de requêtes) ; un son fabriqué par le code a été écarté.

## Les règles

Les cinq règles obligatoires de `CLAUDE.md` valent ici comme partout. Dans ce modèle :

- **Citations par id** : un verset est `verse: quran.S.A`, un hadith `reading: hadith.<recueil>.<n>`, résolus
  depuis le registre. Aucune réplique ne contient le texte d'un verset ou d'un hadith.
- **Ce sur quoi une réplique repose** (`sources:` d'une narration, depuis la série « آية وحكايتها ») : un hadith de
  la politique dont elle raconte le récit avec ses mots, ou le passage d'un tafsir de la politique
  (`content/policy.yaml`, `tafsir.editions` : al-Muyassar, as-Sa'di, Ibn Kathir) sur un verset que le short récite.
  Ni lu ni affiché : la référence s'écrit. `rules.py` refuse la voix qui dirait quatre mots de suite du récit. Un
  récit de révélation qui n'est pas dans les recueils de la politique ne se raconte pas.
- **Une source de fiqh** (type `fiqh`, `content/sources/fiqh.yaml`, `content/policy.yaml`, `fiqh.editions` : l'Encyclopédie
  koweïtienne, turath.io 11430) : comme un tafsir (`sources: [fiqh.kuwaiti.24.238]`, jamais lue ni affichée mot pour mot),
  mais sans verset récité à relier. Id `fiqh.<édition>.<volume>.<page>`, une page imprimée par entrée (texte rempli par
  `tools/sources/fetch.py` depuis l'API de turath.io, notes de bas de page comprises) ; à l'écran et dans la description :
  le nom du livre, le volume et les pages, les pages qui se suivent réunies (`الموسوعة الفقهية الكويتية ٢٤/٢٣٨–٢٣٩`,
  `Kuwaiti Encyclopedia of Islamic Jurisprudence 24/238–239`).
- **`digits: latin`** (champ facultatif du fichier d'un short ou d'un film) : les références écrites par
  `tools/trial/sources.py` (« سورة … · الآية 3 », « رواه مسلم 863 », volume et pages de fiqh) prennent les chiffres 0-9 au
  lieu des chiffres arabes-indiens ; le signe de fin de verset dans le texte du verset ne change pas. Sans le champ,
  rien ne change.
- **Jamais de synthèse sur le Coran** : la narration dit la question et le sens avec ses mots à elle ; c'est le
  récitateur qui dit le verset. Un hadith est lu par une vraie voix (lecture validée du registre).
- **Personne de connu dessiné**, et dans ce modèle **personne du tout** : des choses et des lieux. Ni le
  garçon ni ses parents (une maison, une fenêtre allumée), ni Moussa ni al-Khadir (le bateau, le mur).
- **Jamais l'invisible figuré.**
- Ambiance : jamais sous une récitation ni un hadith (contrôlé par `ambience.py`).

Décisions du propriétaire sur les scripts (2026-11-11), à tenir dans chaque script : la skill `write-hook`.

## Ce que les outils ne font pas encore

Le modèle a été construit pour une histoire, puis ouvert au du'a (des idées reçues). Ce qui manque encore ; chacun
dit quoi faire.

1. **Pas d'écriture pour la voix.** Le texte de voix doit être exactement les répliques de l'écran (pas de
   `say_ar`). Un mot mal dit se corrige en le vocalisant dans la réplique même (« الخَضِر »), ou en changeant
   de mot avec l'accord du propriétaire.
2. **Contrôle automatique des fichiers, sauf les dessins.** `tools/trial/rules.py` (CI : `validate.yml` ; tests :
   `tests/test_trial_rules.py`) lit chaque film et ses shorts et refuse : un id absent du registre, exclu, sans texte
   ou du mauvais type ; un hadith hors politique (`content/policy.yaml`) ; une lecture sans enregistrement ; un
   verset sans coupe ; **la voix de synthèse qui dit une citation** (4 mots de suite d'un verset du registre, dans son écriture coranique ou courante, ou d'un
   hadith cité : un filet, pas une preuve) ; un texte de voix qui diffère des répliques ; un `reuse`, des `lines` ou un `subscribe` cassés ; un
   champ obligatoire absent ; une réplique vide ; un titre YouTube de plus de 100 caractères ; **un signe affiché que la
   police de son texte n'a pas** (lu dans les fichiers de `video/public/fonts/` : Amiri Quran pour un verset, Amiri pour l'arabe,
   Lora puis Amiri pour l'anglais). Il avertit des mots
   refusés par le propriétaire (`content/wording.yaml`), de l'arabe standard (`content/dialect.yaml`), d'une première
   phrase d'un seul mot, d'une ligne anglaise de plus de 125 caractères (tant que les vidéos ne sont pas validées), d'un short de plus de 2:05, d'un short
   sans ambiance, de ce qui n'est pas encore validé. **Ce qu'aucun code ne contrôle encore : les dessins** (personne
   dessinée, invisible figuré, première image) et le son de la voix : rappelés en fin de sortie, à vérifier à l'œil et
   à l'oreille. Pas de schéma des fichiers : seuls les champs ci-dessus sont exigés. (Le registre reste vérifié par
   `validate.py`.)
3. **Rendu en CI : en service depuis le 2026-11-11, sauf pour le premier film.** Le workflow `film`
   (`.github/workflows/film.yml`, à la main : `film`, `voice` D, `only` all|shorts|film|thumbnail|tiktok|<id d'un short ou plusieurs, séparés par des virgules : `qitr,marah`>,
   `ambience`, `from_run`) prépare puis rend en jobs parallèles : `prepare` (règles, clip Pixabay de chaque short,
   timelines avec les prises de `content/trial/takes/` : aucune requête de voix, puis le film), un job `render` par
   vidéo (short, version TikTok, film : `check.py` et ses planches), `stills` (couvertures et vignette), `release`
   (le seul qui écrit : une release **brouillon** `<files>-candidate`, que le propriétaire seul voit, avec les
   vidéos, les images, les planches et `publish.py` en notes ; ce qui a réussi est publié, les notes disent ce qui
   manque et le job échoue). La liste des vidéos vient de `tools/trial/videos.py` (lue dans les fichiers du film,
   mêmes noms que `publish.py`). `ffprobe` est celui que Remotion apporte (aucun téléchargement tiers). Un push qui
   modifie le workflow l'essaie sur un short du du'a (release `<files>-workflow-test`). Il demande le secret du
   dépôt **`PIXABAY_API_KEY`**. **Mesuré sur le du'a** : préparation 6 min, un short 13 à 18 min, le film 65 min,
   le tout en 70 minutes ; les timelines sont celles de la session à la seconde près. **`from_run` = l'id d'un run** :
   rien n'est préparé ni rendu, la release brouillon est refaite avec les artefacts de ce run (gardés 7 jours), en
   une minute : pour une étape de release qui a échoué, ou des textes à coller corrigés après le rendu. **Un run d'une partie complète la release** (`only` autre que `all` et `tall`, ou `add: true`) : ses fichiers entrent dans la release brouillon déjà là, un fichier du même nom remplacé, les autres gardés ; `only: all` la remplace (depuis le 2026-11-15).
   **Ce qu'il ne fait pas** : préparer le premier film (qui lit ses versets dans un ancien épisode, `verses`) : le
   chemin par la session (commandes ci-dessus, skill `release-render`) reste pour lui, et en secours. **Une machine
   de rendu n'a pas les polices de la session** : un signe absent des polices du projet y sort en carré vide (vu sur
   « ﷺ ») ; `rules.py` le refuse avant le rendu. La validation s'inscrit toujours à la main (`validated`), sur la
   parole du propriétaire, sans `finalize.py`.
4. **Formats pas encore éprouvés.** Une histoire est validée, les idées reçues sont en cours (le du'a) ; pour une
   collection ou un texte expliqué, la structure du film et des shorts se propose d'abord au propriétaire (skill
   `choose-format`).
5. **Un film ne reprend pas les répliques d'un personnage.** `reuse` ne lit que la prise du narrateur d'un short :
   un film fait d'un short à plusieurs voix (`speakers`) n'est pas encore jouable. À faire avec le premier film de
   « فيه ناس كده » (`tools/trial/film.py` : la prise et la bouche de chaque voix, comme `prepare.py`).

Comblés le 2026-11-11, avec le du'a : **une source se lit dans le registre** (`tools/trial/sources.py` : texte,
référence, coupe de récitation, lecture du hadith ; un fichier qui nomme un ancien épisode dans `verses`, comme le
premier film, garde son ancien chemin) ; **un short joue un hadith lu** (`reading:` dans ses segments, comme le
film) ; **les textes de publication lisent le registre aussi** (`tools/trial/publish.py` ; `--draft` avant la
voix, pour les longueurs et les limites des plateformes) ; **sous un hadith de Tirmidhi, le jugement d'al-Albani**
tel qu'il est inscrit (« Al-Albani: Hasan Sahih »), à l'écran et dans les textes, comme sur les cartes des anciens
épisodes ; **le clip se cherche et se prépare** (`tools/trial/clip.py`, « Clips filmés »).

## Par où commencer

**Décidé par le propriétaire le 2026-11-11 : le du'a d'abord**, parce qu'il est différent (des idées reçues, pas une
histoire), puis les outils complétés avec les leçons retenues. La session proposait les histoires d'abord
(Dhul-Qarnayn, la caverne) : elle s'est rangée à son ordre, le cas difficile apprenant plus qu'une seconde histoire.
Fiche du du'a dans le modèle, avec ses décisions : `docs/themes.md`. L'épisode khidr est déjà réécrit : c'est le
premier film.
