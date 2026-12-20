# Le matin : le calendrier

Les vidéos thématiques du matin, à **10 h heure de France, à la place du reel de récitation** (7 h 30 jusqu'à sa
décision du même soir : « changer les heures pour 10h et 16h », l'heure des reels du matin à partir du 3 décembre). Décision du propriétaire,
2026-12-02 : « pauser pendant une semaine les reels de récitation la semaine prochaine et tester ces vidéos thématiques à
partir du lundi » ; ses choix du même jour (questions à choix) : partout (Facebook, Instagram, YouTube), les matins du
lundi 7 au jeudi 10, du samedi 12 et du dimanche 13 décembre, Al-Kahf garde son vendredi 11.
**Puis la semaine du 14, de même** (son choix du 2026-12-06 : « on continue comme ça la semaine du 14 aussi sans
récitation du matin et on publie les sketch validés », « Les 5 sketch pour le moment et on crée 2 autres avant samedi »,
« Partout, revu le 13 ») : **les cinq épisodes de « فيه ناس كده »** (`docs/scripts/hasud.md`, `docs/scripts/nas-2-5.md`),
dans leur ordre, du lundi 14 au jeudi 17 et le samedi 19 ; Al-Kahf garde le vendredi 18, comme le 11 (lu ainsi par la
session). Le dimanche 20, le reel revenait, sauf si un épisode nouveau était validé et rendu public avant : **l'épisode 6,
« أبو وشّين!! », validé par lui le 2026-12-07 et public (`page-nas`), prend ce matin-là** (sa décision du 6 : « le premier
validé pour le dimanche 20 ») ; le matin du 20 est retiré de `config/schedule.yaml` de quran-reels, les reels reviennent
le lundi 21. Partout comme cette
semaine ; si les accroches font nettement moins que les reels sur YouTube à 10 h, la revue du 13 propose de garder le
reel sur YouTube.

- **Les six shorts du pilote des accroches** (`docs/scripts/accroches.md`) : le défi « جرّب: … », la croyance « بيقولوا…
  بجد؟ », l'aveu « أنا… », chacun une fois en bonhomme et une fois dans un autre style (écran partagé, typographie animée),
  tout validé par lui le 2026-12-02 (vidéos, couvertures, textes, sources). Deux noms (son choix) : « بس ربنا قال » 2 à 5
  pour ceux qui ont un verset, numérotés dans l'ordre de sortie, « والنبي ﷺ علّمنا » 1 et 2 pour les deux qui n'ont qu'un
  hadith.
- **Publié par quran-reels** (`config/themes-matin.yaml`, `themes.yml` avec `page: matin`, état `themes-matin.json`) :
  Facebook et Instagram après la vérification des droits de Meta (sinon rien, YouTube compris), YouTube ensuite. La vidéo
  de 16 h (`calendar.md`) continue ces jours-là : une vidéo par plateforme et par calendrier.
- **Ce qui sort** : la ligne du jour, telle qu'écrite ici. Ses textes : `publication-accroches.md`,
  `publication-nabi.md` et `publication-nas.md`, mot pour mot ; ses fichiers : les pré-releases publiques `page-accroches`,
  `page-nabi` et `page-nas`.
- **Un jour sans ligne n'envoie rien.** Les reels reviennent le lundi 21 (le lundi 14 avant son choix du 2026-12-06, le dimanche 20 avant l'épisode 6).
- **L'ordre** : les accroches alternent (défi, croyance, aveu, puis de nouveau), le bonhomme d'abord, les autres styles
  ensuite ; ce qu'on lira : l'accroche à « passent 3 s » (Instagram), au début de la courbe (Facebook), au premier quart
  (YouTube), et ces six matins contre les reels du matin d'avant (l'essai de `config/insights.yaml` de quran-reels).

## Le calendrier

| Date | Quoi | Où | Fichiers | Texte (section de `docs/retention/…`) |
| --- | --- | --- | --- | --- |
| ~~lun. 7 déc.~~ | ~~« والنبي ﷺ علّمنا » 1 : جرّب: افتكر غلطة وقعت فيها… مرتين. (le défi, bonhomme)~~ | Facebook, Instagram, YouTube | release `nabi-candidate` | `publication-nabi.md` : « Short 1 » |
| ~~mar. 8 déc.~~ | ~~« بس ربنا قال » 2 : بيقولوا: الفلوس ما بتجيبش سعادة… بجد؟ (la croyance, bonhomme)~~ | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 2 » |
| ~~mer. 9 déc.~~ | ~~« بس ربنا قال » 3 : أنا كل يوم بقول: بكرة هبدأ… (l'aveu, bonhomme)~~ | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 3 » |
| ~~jeu. 10 déc.~~ | ~~« بس ربنا قال » 4 : بيقولوا: المؤمن ما يزعلش… بجد؟ (la croyance, écran partagé)~~ | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 4 » |
| ~~sam. 12 déc.~~ | ~~« بس ربنا قال » 5 : جرّب: افتكر آخر خبر بعته… كنت متأكد منه؟ (le défi, typographie animée)~~ | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 5 » |
| ~~dim. 13 déc.~~ | ~~« والنبي ﷺ علّمنا » 2 : أنا بقالي أسبوعين بقارن… ولسه ما اخترتش. (l'aveu, écran partagé)~~ | Facebook, Instagram, YouTube | release `nabi-candidate` | `publication-nabi.md` : « Short 2 » |
| ~~lun. 14 déc.~~ | ~~« فيه ناس كده » 1 : الحسود وصل!! (le pilote)~~ | Facebook, Instagram, YouTube | release `nas-candidate` | `publication-nas.md` : « Short 1 » |
| ~~mar. 15 déc.~~ | ~~« فيه ناس كده » 2 : رايح فين؟! (الحشري)~~ | Facebook, Instagram, YouTube | release `nas-candidate` | `publication-nas.md` : « Short 2 » |
| ~~mer. 16 déc.~~ | ~~« فيه ناس كده » 3 : جاي حالًا!!~~ | Facebook, Instagram, YouTube | release `nas-candidate` | `publication-nas.md` : « Short 3 » |
| ~~jeu. 17 déc.~~ | ~~« فيه ناس كده » 4 : البخيل عازمنا!!~~ | Facebook, Instagram, YouTube | release `nas-candidate` | `publication-nas.md` : « Short 4 » |
| ~~sam. 19 déc.~~ | ~~« فيه ناس كده » 5 : منفوخ على الفاضي!! (المنفوخ)~~ | Facebook, Instagram, YouTube | release `nas-candidate` | `publication-nas.md` : « Short 5 » |
| ~~dim. 20 déc.~~ | ~~« فيه ناس كده » 6 : أبو وشّين!!~~ | Facebook, Instagram, YouTube | release `nas-candidate` | `publication-nas.md` : « Short 6 » |
