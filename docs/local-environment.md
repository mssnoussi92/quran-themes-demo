# Travailler sur son ordinateur

Depuis le 2026-12-05 le propriétaire a un ordinateur portable. Une session Claude Code peut donc tourner **sur sa
machine**, sur un clone du dépôt, en plus des sessions cloud (claude.ai/code). Les règles, les skills et les outils
sont les mêmes : tout est dans le dépôt. Cette page dit ce qu'il faut installer, comment vérifier que la machine fait
tout, ce qui change pour une session, et ce qui reste dans le cloud quoi qu'il arrive.

## 1. Ce qui reste dans le cloud

Un ordinateur dort ; la publication ne peut pas dépendre de lui.

- **GitHub Actions** : la voix (`voice-test`, seul à lire le secret `GEMINI_API_KEY`), les rendus (`film`, `sets`,
  `trailer`), `page-files`, `validate` ; et tout quran-reels (ce qui publie).
- **Les tâches planifiées Claude** (le planificateur de quran-reels : `prepare`, `daily`, `themes`, la revue du
  dimanche) : elles réveillent une session cloud et se gèrent sur claude.ai/code/routines. Arrêter de *travailler* dans
  le cloud ne les arrête pas, et il ne faut pas les arrêter.
- **Les secrets** : dans GitHub seulement. Sur l'ordinateur, un seul : `PIXABAY_API_KEY`, pour chercher et préparer
  un clip (`tools/trial/clip.py`), posé par lui dans son profil de shell, jamais tapé dans une conversation.

## 2. Installer (une fois)

| Il faut | Pourquoi | Vérifier |
| --- | --- | --- |
| git, et `gh` connecté (`gh auth login`) | workflows, prises de voix, releases, PR | `gh auth status` |
| [uv](https://docs.astral.sh/uv/) | tous les outils Python (`uv run --with …`), sans rien installer d'autre | `uv --version` |
| Node 22.18 ou plus (22 dans la CI) | Remotion : images, rendus | `node --version` |
| ffmpeg et ffprobe | audio, clips, contrôle des rendus | `ffmpeg -version` |
| Claude Code (application de bureau, ou `claude` dans un terminal), connecté avec le compte claude.ai | la session | `claude doctor` |

```bash
git clone https://github.com/mssnoussi92/quran-themes-demo
git clone https://github.com/mssnoussi92/quran-reels          # à côté : tools/trial/reels_reads.py lit son lecteur
cd quran-themes-demo
(cd video && npm ci && npx remotion browser ensure)           # dépendances, et le navigateur de Remotion
```

- **Son ordinateur est sous Linux** (sa réponse du 2026-12-05) : le système de la CI, rien de particulier. Sur
  Debian ou Ubuntu : `sudo apt install git gh ffmpeg`, uv par `curl -LsSf https://astral.sh/uv/install.sh | sh`, Node 22
  par nvm (`nvm install 22`), Claude Code par `curl -fsSL https://claude.ai/install.sh | bash`.
- Un autre système un jour : macOS, `brew install gh uv node ffmpeg` ; Windows, dans WSL 2 (les hooks et les scripts
  sont en bash), en lançant `claude` dans son terminal.
- Les modèles Whisper (alignement d'une prise) se téléchargent au premier usage, dans `~/.cache/huggingface`.
- `REMOTION_BROWSER_EXECUTABLE` ne se pose pas : c'est le navigateur d'une session cloud. Sans lui, Remotion prend le
  sien.
- Le hook de démarrage (`scripts/session-start.sh`) dit à la session ce qui manque sur la machine, et installe les
  dépendances de `video/` quand elles ont changé.

## 3. « Tout va bien » : la liste

La machine remplace une session cloud pour le travail quand ces huit points passent. Jusque-là, les deux en
parallèle.

1. Au démarrage d'une session, le hook n'annonce rien de manquant.
2. `uv run --with pytest --with jsonschema --with pyyaml pytest -q tests` : tout passe (environ 5 minutes).
3. `uv run --with jsonschema --with pyyaml scripts/validate.py` et
   `uv run --with pyyaml python3 tools/trial/rules.py --all` : 0 erreur.
4. `cd video && npm run typecheck`.
5. Un brouillon d'un short déjà fait : son clip (`clip.py --trial <id> --out build/clips/<id>.mp4`), `prepare.py
   --trial <id> --draft --clip …`, quelques images (`stills.cjs`), leur planche (`sheet.py`), ouvertes depuis le disque.
6. GitHub par `gh` : la liste des runs de `voice-test`, une prise téléchargée (`tools/trial/release.py
   voice-test-latest`), identique à celle du dépôt.
7. `/mcp` dans la session : les connecteurs du compte claude.ai sont là. Celui qui publie sa page « Films et shorts à
   publier » est à vérifier à la première session ; s'il manque, la page se refait depuis une session cloud.
8. **Un rendu d'un short sur la machine, chronométré** (skill `release-render`, §2). Une session cloud et la CI font
   environ 4 images par seconde sur 4 cœurs. Ce chiffre décide si les rendus peuvent un jour quitter GitHub (§6).

## 4. Ce qui change pour une session

| | Session cloud | Sur son ordinateur |
| --- | --- | --- |
| Lui montrer une image, une vidéo | envoyée dans la conversation | elle est sur son disque : donner le chemin (`video/out/…`, `build/…`), il l'ouvre |
| Fichiers de travail | le scratchpad de la session, perdu avec elle | `build/` et `video/out/` (ignorés par git) ; un seul paquet de rendu, `build/bundle` |
| Branche | celle que la session reçoit | `work/<sujet>`, partie de `main` ; jamais `main` |
| Réveil planifié (« demain 8 h, les voix ») | une tâche planifiée de la session | il est là : le lui dire, ou une tâche planifiée cloud (`/schedule`) |
| Mémoire de Claude | celle du compte, notes générales seulement | locale à la machine ; rien de durable n'y va : la mémoire du projet est le dépôt (`CLAUDE.md`, `docs/history.md`) |
| GitHub | `gh api` (REST) | `gh` entier ; les commandes ci-dessous marchent aux deux endroits |

Les skills nomment encore des outils GitHub que les sessions n'ont plus (`actions_run_trigger`, `actions_list`,
`pull_request_read`, `merge_pull_request`…). Les mêmes gestes, partout, avec `R=repos/mssnoussi92/quran-themes-demo` :

| Geste | Commande |
| --- | --- |
| lancer un workflow | `gh api -X POST $R/actions/workflows/<fichier>.yml/dispatches -f ref=<branche> -f "inputs[<nom>]=<valeur>"` |
| ses derniers runs (compter les voix du jour) | `gh api "$R/actions/workflows/<fichier>.yml/runs?per_page=16" --jq '.workflow_runs[] \| [.id, .created_at, .status, .conclusion] \| @tsv'` |
| attendre un run, en arrière-plan | `until gh api $R/actions/runs/<id> --jq .status \| grep -q completed; do sleep 30; done; gh api $R/actions/runs/<id> --jq .conclusion` |
| le journal d'un job | `gh api $R/actions/runs/<id>/jobs --jq '.jobs[] \| [.id, .name, .conclusion] \| @tsv'`, puis `gh api $R/actions/jobs/<job>/logs` |
| les fichiers d'une release (publique ou brouillon) | `python3 tools/trial/release.py <tag>` ; les prendre : `--out <dossier> '<motif>'` |
| ouvrir une PR (sur sa demande) | `gh api -X POST $R/pulls -f title=… -f head=<branche> -f base=main -f body=…` |
| ses checks | `gh api $R/commits/<sha>/check-runs --jq '.check_runs[] \| [.name, .status, .conclusion] \| @tsv'` |
| la fusionner (checks verts) | `gh api -X PUT $R/pulls/<n>/merge -f merge_method=merge` |

Les outils qui n'existaient que dans les sessions sont dans le dépôt depuis le 2026-12-05 :

| Outil | Pour |
| --- | --- |
| `tools/trial/stills.cjs` | beaucoup d'images d'un seul paquet (`npx remotion still` refait le paquet à chaque image) |
| `tools/trial/sheet.py` | les planches de ces images |
| `tools/trial/release.py` | lister et télécharger les fichiers d'une release, brouillons compris |
| `tools/sources/approve.py` | inscrire sa validation de sources, sur sa parole : deux lignes par source, les textes jamais réécrits |
| `tools/trial/reels_reads.py` | ce que quran-reels lira d'un `publication-<doc>.md` (prêt, ou en attente) |

## 5. Deux endroits en même temps

- **Une branche, un seul endroit qui écrit.** La session cloud garde sa branche ; l'ordinateur travaille sur la sienne.
  Elles se rejoignent sur `main`, par une PR. `git pull` avant de commencer, jamais de force push.
- **Rien ne reste hors de git** en fin de travail : l'autre endroit ne voit que ce qui est poussé.
- **Le quota de voix est un seul** (10 requêtes par jour, partagé avec book-vs-science) : compter les runs du jour
  avant chaque envoi, d'où qu'il parte.
- **Sa page** n'a qu'une version en ligne : celui qui la republie part de la version que `get_artifact` donne.
- **Sa parole** s'inscrit là où il l'a donnée, et se pousse aussitôt ; l'autre endroit la lit dans les fichiers, jamais
  dans un résumé.

## 6. Si le dépôt devenait privé (mesuré le 2026-12-05)

**Sa décision du 2026-12-05 : pas maintenant, après l'essai sur l'ordinateur** (question à choix : « Not yet: after
laptop test »). Le dépôt reste public ; une fois un short rendu sur sa machine et sa vitesse connue (point 8 de la
liste), la question lui est reposée avec ce chiffre. Ne rien préparer avant.

Ce que cela casserait, dans l'ordre du coût. À relire sur la page des tarifs de GitHub au moment de décider.

- **Les rendus gratuits.** Les minutes d'Actions sont gratuites sans limite pour un dépôt public ; un dépôt privé d'un
  compte gratuit en a 2 000 par mois, sur des machines de 2 cœurs au lieu de 4. Ce dépôt en a pris environ 7 000 en
  30 jours (`film` 4 220, `validate` 990, `sets` 840, `render` 680, `voice-test` 210), comptées du début à la fin de
  chaque run : un minimum. Privé, il faut donc que les rendus et les décors tournent ailleurs que sur les machines de
  GitHub : sur l'ordinateur (point 8 de la liste), ou payés.
- **quran-reels ne lirait plus rien d'ici** : `docs/retention/calendar*.md`, `publication-<doc>.md` et les fichiers
  des releases `page-<doc>` sont lus sans jeton (`themepub/run.py`, `insights/themes.py`, `playlists.py`). Il lui
  faudrait un jeton de lecture sur ce dépôt (un secret de plus, qui expire) et un changement de code, **fusionné avant**
  de rendre le dépôt privé : sinon la vidéo de 16 h ne part pas.
- **Les liens publics de ce dépôt** : la prise de voix d'un run, les fichiers d'une release. `tools/trial/release.py`
  passe déjà par `gh` ; restent `tools/trial/trailer.py` (`RELEASES`) et les liens écrits dans les skills.
- **quran-reels, lui, ne peut pas devenir privé avec un compte gratuit** : son site (catalogue, « À publier »,
  statistiques, pages de connexion TikTok et YouTube, conditions et confidentialité des applications) est sur GitHub
  Pages, et Instagram va chercher chaque MP4 par l'adresse publique de la release `reels`.
- Rien de publié ne redevient privé : les vidéos sont sur les plateformes, et le dépôt a été public.
