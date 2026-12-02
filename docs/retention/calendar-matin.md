# Le matin : le calendrier

Les vidéos thématiques du matin, à **10 h heure de France, à la place du reel de récitation** (7 h 30 jusqu'à sa
décision du même soir : « changer les heures pour 10h et 16h », l'heure des reels du matin à partir du 3 décembre). Décision du propriétaire,
2026-12-02 : « pauser pendant une semaine les reels de récitation la semaine prochaine et tester ces vidéos thématiques à
partir du lundi » ; ses choix du même jour (questions à choix) : partout (Facebook, Instagram, YouTube), les matins du
lundi 7 au jeudi 10, du samedi 12 et du dimanche 13 décembre, Al-Kahf garde son vendredi 11.

- **Les six shorts du pilote des accroches** (`docs/scripts/accroches.md`) : le défi « جرّب: … », la croyance « بيقولوا…
  بجد؟ », l'aveu « أنا… », chacun une fois en bonhomme et une fois dans un autre style (écran partagé, typographie animée),
  tout validé par lui le 2026-12-02 (vidéos, couvertures, textes, sources). Deux noms (son choix) : « بس ربنا قال » 2 à 5
  pour ceux qui ont un verset, numérotés dans l'ordre de sortie, « والنبي ﷺ علّمنا » 1 et 2 pour les deux qui n'ont qu'un
  hadith.
- **Publié par quran-reels** (`config/themes-matin.yaml`, `themes.yml` avec `page: matin`, état `themes-matin.json`) :
  Facebook et Instagram après la vérification des droits de Meta (sinon rien, YouTube compris), YouTube ensuite. La vidéo
  de 16 h (`calendar.md`) continue ces jours-là : une vidéo par plateforme et par calendrier.
- **Ce qui sort** : la ligne du jour, telle qu'écrite ici. Ses textes : `publication-accroches.md` et
  `publication-nabi.md`, mot pour mot ; ses fichiers : les pré-releases publiques `page-accroches` et `page-nabi`.
- **Un jour sans ligne n'envoie rien.** Le lundi 14, les reels reviennent.
- **L'ordre** : les accroches alternent (défi, croyance, aveu, puis de nouveau), le bonhomme d'abord, les autres styles
  ensuite ; ce qu'on lira : l'accroche à « passent 3 s » (Instagram), au début de la courbe (Facebook), au premier quart
  (YouTube), et ces six matins contre les reels du matin d'avant (l'essai de `config/insights.yaml` de quran-reels).

## Le calendrier

| Date | Quoi | Où | Fichiers | Texte (section de `docs/retention/…`) |
| --- | --- | --- | --- | --- |
| lun. 7 déc. | « والنبي ﷺ علّمنا » 1 : جرّب: افتكر غلطة وقعت فيها… مرتين. (le défi, bonhomme) | Facebook, Instagram, YouTube | release `nabi-candidate` | `publication-nabi.md` : « Short 1 » |
| mar. 8 déc. | « بس ربنا قال » 2 : بيقولوا: الفلوس ما بتجيبش سعادة… بجد؟ (la croyance, bonhomme) | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 2 » |
| mer. 9 déc. | « بس ربنا قال » 3 : أنا كل يوم بقول: بكرة هبدأ… (l'aveu, bonhomme) | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 3 » |
| jeu. 10 déc. | « بس ربنا قال » 4 : بيقولوا: المؤمن ما يزعلش… بجد؟ (la croyance, écran partagé) | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 4 » |
| sam. 12 déc. | « بس ربنا قال » 5 : جرّب: افتكر آخر خبر بعته… كنت متأكد منه؟ (le défi, typographie animée) | Facebook, Instagram, YouTube | release `accroches-candidate` | `publication-accroches.md` : « Short 5 » |
| dim. 13 déc. | « والنبي ﷺ علّمنا » 2 : أنا بقالي أسبوعين بقارن… ولسه ما اخترتش. (l'aveu, écran partagé) | Facebook, Instagram, YouTube | release `nabi-candidate` | `publication-nabi.md` : « Short 2 » |
