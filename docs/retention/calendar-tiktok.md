# La chaîne TikTok : le calendrier

La chaîne TikTok à part (`@quran.words.daily`, `docs/tiktok.md`) : des vidéos en anglais, sous-titrées en français, pour
les musulmans d'Europe. Rien de ce qui est ici ne va sur la Page.

- **Un brouillon TikTok chaque jour à 11 h, heure de France, tant qu'il y a du stock** (sa demande et ses choix du
  2026-11-29 : « published automatically to draft in TikTok every day at 11AM » ; « Daily while stock lasts », « From
  Mon 30 Nov », « 11:00 Paris ») : quran-reels envoie la vidéo du jour dans la boîte de réception TikTok, en brouillon,
  et **le propriétaire la publie depuis l'application TikTok**, avec la légende de la page « À publier ».
- **Avant chaque brouillon, la vérification des droits de Meta** (règle 6 de quran-reels) : le même fichier est envoyé
  non publié à Facebook et à Instagram, pour la vérification seulement, jamais publié là-bas ; le brouillon ne part que si
  elle est propre. Réglages : `config/themes-tiktok.yaml` de quran-reels ; état : `themes-tiktok.json` de sa branche
  `state`.
- **Ce qui sort** : la ligne du jour, telle qu'écrite ici. Ses textes : `publication-tiktok.md`, mot pour mot ; ses
  fichiers : la pré-release publique `page-tiktok` (workflow `page-files`, après sa validation de chaque vidéo).
- **Un jour sans ligne n'envoie rien.** Une vidéo n'entre ici qu'une fois validée par lui (vidéo et texte), et rendue
  publique par `page-files`. Maryam (« Short 4 ») y entrera après sa voix et sa validation.

## Le calendrier

| Date | Quoi | Où | Fichiers | Texte (section de `docs/retention/…`) |
| --- | --- | --- | --- | --- |
| lun. 30 nov. | Abou Lahab : « One sentence could have proved the Quran wrong » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 1 » |
| mar. 1 déc. | Younous : « A du'a for when you feel trapped » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 2 » |
| mer. 2 déc. | « كنود » : « A word in the Quran that might describe you » | TikTok (brouillon) | release `page-tiktok` | `publication-tiktok.md` : « Short 3 » |
