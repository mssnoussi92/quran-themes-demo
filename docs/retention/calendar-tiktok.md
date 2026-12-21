# La chaîne TikTok : le calendrier

La chaîne TikTok à part (`@quran.words.daily`, `docs/tiktok.md`) : des vidéos en anglais, sous-titrées en français, pour
les musulmans d'Europe. Rien de ce qui est ici ne va sur la Page.

- **Un brouillon TikTok chaque jour à 11 h, heure de France, tant qu'il y a du stock** (sa demande et ses choix du
  2026-11-29 : « published automatically to draft in TikTok every day at 11AM » ; « Daily while stock lasts », « From
  Mon 30 Nov », « 11:00 Paris ») : quran-reels envoie la vidéo du jour dans la boîte de réception TikTok, en brouillon,
  et **le propriétaire la publie depuis l'application TikTok**, avec la légende de la page « À publier ».
- **Directement en brouillon, sans la vérification de Meta** (sa décision du 2026-11-29 : « remove the check in meta,
  publish directly to draft TikTok » ; l'exception à la règle 6 de quran-reels, pour cette chaîne seulement). Réglages :
  `config/themes-tiktok.yaml` de quran-reels ; état : `themes-tiktok.json` de sa branche `state`.
- **Ce qui sort** : la ligne du jour, telle qu'écrite ici. Ses textes : `publication-tiktok.md`, mot pour mot ; ses
  fichiers : la pré-release publique `page-tiktok` (workflow `page-files`, après sa validation de chaque vidéo).
- **Un jour sans ligne n'envoie rien.** Une vidéo n'entre ici qu'une fois validée par lui (vidéo et texte), et rendue
  publique par `page-files`. Maryam (« Short 4 ») validée par lui le 2026-11-29, le jeudi 3 décembre. Le quiz et « Did you notice? » (« Short 6 » et « 7 ») validés par lui le 2026-11-29 (« I validate both »), les 5 et 6 décembre ; « Hard question » et les deux amis (« Short 8 » et « 9 ») validés par lui le 2026-11-30 (« I validate both »), les 7 et 8 décembre. Les six accroches en anglais (« Short 10 » à « 15 », le pilote des accroches) validées par lui le 2026-12-03, vidéos, textes et dates (« Vidéos, textes, 9 au 14 déc. »), du 9 au 14 décembre.
- **Les 23, 24 et 25 décembre, un essai en arabe** (son choix du 2026-12-20, question à choix : « Tester 3 sketches
  validés » ; rien de neuf en anglais après le 14, à sa revue du 2026-12-06) : les trois shorts de « تخيّل لو… » tels
  qu'ils sont sur la Page, en égyptien sous-titré en anglais, rendus une seconde fois signés `@quran.words.daily`. TikTok
  donne ≈ 600 vues à chaque vidéo quelle qu'en soit la forme, et les sketches, en tête partout ailleurs, n'y ont jamais été
  essayés. Vidéos et légendes TikTok validées par lui le 2026-12-21 (« Je valide les 3 vidéos et les 3 légendes ») ; leurs
  textes : `publication-takhayyal.md`, leurs fichiers : `page-takhayyal`. Jugé à la revue du 3 janvier (`trials` de
  quran-reels) : s'ils sortent nettement des ≈ 600 vues, des versions anglaises en valent la peine.

## Le calendrier

| Date | Quoi | Où | Fichiers | Texte (section de `docs/retention/…`) |
| --- | --- | --- | --- | --- |
| lun. 30 nov. | Abou Lahab : « One sentence could have proved the Quran wrong » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 1 » |
| mar. 1 déc. | Younous : « A du'a for when you feel trapped » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 2 » |
| mer. 2 déc. | « كنود » : « A word in the Quran that might describe you » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 3 » |
| jeu. 3 déc. | Maryam : « Have you ever wished you could just disappear? » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 4 » |
| ven. 4 déc. | « The heart » : « "The heart" in the Quran: how many times? » (« خريطة كلمة » en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 5 » |
| sam. 5 déc. | Le quiz « Who said it? » : « Who said this in the Quran? » (« معاك 5 ثواني » en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 6 » |
| dim. 6 déc. | « Did you notice? » : « Two words swapped places… why? » (« لاحظت الفرق؟ » en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 7 » |
| lun. 7 déc. | « Hard question » : « Far from God… and living in comfort? » (« سؤال صعب » en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 8 » |
| mar. 8 déc. | Les deux amis : « The one you sit with: musk… or sparks? » (« الصاحب ساحب » en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 9 » |
| mer. 9 déc. | Le pilote des accroches : « Try this: think of a mistake you made… twice. » (« والنبي ﷺ علّمنا » 1 en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 10 » |
| jeu. 10 déc. | Le pilote des accroches : « They say money can't buy happiness… really? » (« بس ربنا قال » 2 en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 11 » |
| ven. 11 déc. | Le pilote des accroches : « Every day I say: I'll start tomorrow… » (« بس ربنا قال » 3 en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 12 » |
| sam. 12 déc. | Le pilote des accroches : « They say a believer never gets sad… really? » (« بس ربنا قال » 4 en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 13 » |
| dim. 13 déc. | Le pilote des accroches : « Try this: think of the last news you forwarded… were you sure of it? » (« بس ربنا قال » 5 en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 14 » |
| lun. 14 déc. | Le pilote des accroches : « I've been comparing for two weeks… and still haven't chosen. » (« والنبي ﷺ علّمنا » 2 en anglais) | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 15 » |
| mer. 23 déc. | « تخيّل لو… » 1 : « لو صحيت لقيت نفسك غني؟ » (arabe, sous-titres anglais ; essai) | TikTok (brouillon) | release `page-takhayyal` | `publication-takhayyal.md` : « Short 1 » |
| jeu. 24 déc. | « تخيّل لو… » 2 : « لو دعوة الغضب اتحققت؟ » (arabe, sous-titres anglais ; essai) | TikTok (brouillon) | release `page-takhayyal` | `publication-takhayyal.md` : « Short 2 » |
| ven. 25 déc. | « تخيّل لو… » 3 : « لو الليل ما خلصش؟ » (arabe, sous-titres anglais ; essai) | TikTok (brouillon) | release `page-takhayyal` | `publication-takhayyal.md` : « Short 3 » |
