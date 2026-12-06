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

- **La session installe tout elle-même** (sa demande, 2026-12-06 : « i prefer that claude do all things, i will only
  create a folder and start claude code and give him a prompt ») : lui crée un dossier, installe Claude Code
  (`curl -fsSL https://claude.ai/install.sh | bash`), l'y lance et donne la consigne ; la session fait le reste, dans
  l'ordre du tableau. Ce qui demande root, elle le lance par `pkexec` : une fenêtre s'ouvre sur son écran, il y tape
  son mot de passe (le shell de la session n'a pas de terminal où `sudo` pourrait le demander). La clé Pixabay, de
  même, par une fenêtre (`zenity`) : elle va dans `~/.bashrc` sans passer par la conversation. Vérifier d'abord ce qui
  est là (`command -v git gh curl ffmpeg ffprobe`) : le 2026-12-06, ffmpeg et la clé manquaient, bien que donnés pour
  faits.
- **Ce qui a marché sur sa machine** (Linux, sa réponse du 2026-12-05 : Linux Mint 22.3 Xfce, base Ubuntu 24.04 ;
  Intel Celeron N5100, 4 cœurs, 16 Go ; le 2026-12-06) :

  | Étape | Commande | Note |
  | --- | --- | --- |
  | ffmpeg (root) | `pkexec env DEBIAN_FRONTEND=noninteractive apt-get install -y ffmpeg` | git, gh et curl y étaient ; ffmpeg 6.1.1 |
  | clé Pixabay | `K=$(zenity --entry --hide-text --title="Clé Pixabay" --text="…")`, puis `printf '\nexport PIXABAY_API_KEY=%q\n' "$K" >> ~/.bashrc; unset K` | testée sans l'afficher : `curl -s -o /dev/null -w '%{http_code}' "https://pixabay.com/api/videos/?key=$PIXABAY_API_KEY&q=sea"`, 200 |
  | uv | `curl -LsSf https://astral.sh/uv/install.sh \| sh` | dans `~/.local/bin` |
  | nvm, Node 22 | `curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/<tag>/install.sh \| bash` (le tag : `gh api repos/nvm-sh/nvm/releases/latest --jq .tag_name`, v0.41.0), puis `nvm install 22 && nvm alias default 22` | Node v22.23.5 |
  | gh | `gh auth login --web` s'il n'est pas connecté (il l'était), puis `gh auth setup-git` | `gh auth token` (le hook s'en sert) marche avec le gh d'Ubuntu, 2.45 |
  | identité git | `gh api user` : son nom, à défaut son login ; l'adresse `<id>+<login>@users.noreply.github.com` | rien à lui faire taper |
  | dépôts | les deux `git clone` ci-dessus, côte à côte ; `git checkout -b work/<sujet>` | |
  | Remotion | `(cd video && npm ci && npx remotion browser ensure)` | voir la connexion lente et le premier hook, ci-dessous |
  | Whisper | `HF_HUB_DISABLE_XET=1 uv run --with faster-whisper==1.1.1 python3 -c 'from faster_whisper.utils import download_model; download_model("mobiuslabsgmbh/faster-whisper-large-v3-turbo")'` | 1,6 Go, une fois, dans `~/.cache/huggingface` ; avant la première prise à aligner |

- **Ce que le shell de la session n'a pas.** Claude Code lit le profil à son démarrage : ce qui s'installe pendant la
  session n'y est pas. Chaque commande commence donc par `export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use
  22; hash -r` (sans `hash -r`, bash garde le `node` qu'il a déjà trouvé), et lit la clé par
  `eval "$(grep '^export PIXABAY_API_KEY=' ~/.bashrc)"`, jamais affichée. La session suivante, lancée d'un terminal
  neuf, a tout ; lancée de VS Code, le redémarrer d'abord (il a lu l'environnement à son ouverture).
- **Un autre Node peut déjà être là** : sur sa machine, un Node 26 dans `~/.local/bin`, pour `npx`
  (`~/homelab/scripts/setup-workstation.sh`). Laissé : nvm est chargé après la ligne PATH de `~/.bashrc`, son Node 22
  passe devant dans un terminal ; le hook dit lequel il voit.
- **Une connexion lente** (la sienne, le 2026-12-06 : 60 à 75 s pour un paquet npm de quelques dizaines de Mo, des
  coupures et des erreurs DNS en plein téléchargement). `npm ci` est tombé une fois sur `ETIMEDOUT` : passé avec
  `--fetch-timeout=600000 --fetch-retries=5 --fetch-retry-maxtimeout=120000`. Le modèle Whisper, par le protocole de
  Hugging Face par défaut (xet), a échoué après 7 minutes (112 erreurs DNS au journal) ; avec `HF_HUB_DISABLE_XET=1`,
  simple HTTPS qui reprend où il s'est arrêté : 30 minutes, coupé deux fois et repris.
- **Le premier hook refait `npm ci`** : il ne trouve pas son empreinte (`video/node_modules/.install.sha256`), et
  `npm ci` vide `node_modules/`, le navigateur de Remotion (`.remotion/`) compris. Depuis le 2026-12-06, le hook le
  remet aussitôt sur l'ordinateur (« Remotion's browser: ok ») ; le jour même, il avait fallu le relancer à la main.
- **La veille.** Sous Xfce, sur secteur, l'ordinateur ne se met pas en veille par défaut (inactivité `14` = jamais,
  capot rabattu = écran verrouillé) : posé explicitement le 2026-12-06 à sa demande (`xfconf-query -c
  xfce4-power-manager -p /xfce4-power-manager/inactivity-on-ac -n -t uint -s 14`, et `lid-action-on-ac` à `3`). Sur
  batterie, capot rabattu = veille. Un long travail (un rendu, un téléchargement) tourne sous `systemd-inhibit
  --what=sleep:idle`.
- Un autre système un jour : macOS, `brew install gh uv node ffmpeg` ; Windows, dans WSL 2 (les hooks et les scripts
  sont en bash), en lançant `claude` dans son terminal.
- `REMOTION_BROWSER_EXECUTABLE` ne se pose pas : c'est le navigateur d'une session cloud. Sans lui, Remotion prend le
  sien.
- Le hook de démarrage (`scripts/session-start.sh`) dit à la session ce qui manque sur la machine, et installe les
  dépendances de `video/` quand elles ont changé.

## 3. « Tout va bien » : la liste

La machine remplace une session cloud pour le travail quand ces huit points passent. Jusque-là, les deux en
parallèle. **Sur sa machine, les huit passent le 2026-12-06** (le 6 après une correction de `release.py` ;
`docs/history.md`) : ce qu'on y a vu est dit sous chaque point.

1. Au démarrage d'une session, le hook n'annonce rien de manquant. *Le 2026-12-06 : « git, gh, uv, node v22.23.5, npm,
   ffmpeg, ffprobe: found », ni `gh` ni `PIXABAY_API_KEY` signalés.*
2. `uv run --with pytest --with jsonschema --with pyyaml --with numpy pytest -q tests` : tout passe (environ 5
   minutes dans le cloud). *Sur sa machine : 186 passés, 1 sauté, en 12 minutes. Le sauté était `tests/test_sfx.py` :
   la commande d'alors n'apportait pas numpy, ni celle de `validate.yml` ; ajouté aux deux le 2026-12-06.*
3. `uv run --with jsonschema --with pyyaml scripts/validate.py` et
   `uv run --with pyyaml python3 tools/trial/rules.py --all` : 0 erreur.
4. `cd video && npm run typecheck`. *52 s.*
5. Un brouillon d'un short déjà fait : son clip (`clip.py --trial <id> --out build/clips/<id>.mp4`), `prepare.py
   --trial <id> --draft --clip …`, quelques images (`stills.cjs`), leur planche (`sheet.py`), ouvertes depuis le disque.
   *Avec `ghafur` : le clip en 14 minutes (15 s de téléchargement, le reste pour encoder son ralenti ×3 en 1440p), le
   brouillon en 1 minute, dix images en 3 minutes. `stills.cjs` voulait des chemins absolus (webpack refusait
   `../build/bundle`) : il les résout depuis le 2026-12-06.*
6. GitHub par `gh` : la liste des runs de `voice-test`, une prise téléchargée (`tools/trial/release.py
   voice-test-latest`), identique à celle du dépôt. *La forme écrite partout, `release.py <tag> --out <dossier>
   '<motif>'`, répondait « unrecognized arguments » : corrigé le 2026-12-06 (`parse_intermixed_args`,
   `tests/test_release_args.py`), puis `D-trial-ghafur.flac` identique octet par octet.*
7. `/mcp` dans la session : les connecteurs du compte claude.ai sont là. Celui qui publie sa page « Films et shorts à
   publier » est à vérifier à la première session ; s'il manque, la page se refait depuis une session cloud. *Le
   2026-12-06 : il est là (`list_artifacts`, `get_artifact` lisent sa page) ; Slack et Higgsfield demandent d'être
   autorisés sur claude.ai.*
8. **Un rendu d'un short sur la machine, chronométré** (skill `release-render`, §2). Une session cloud et la CI font
   environ 4 images par seconde sur 4 cœurs. Ce chiffre décide si les rendus peuvent un jour quitter GitHub (§6).
   **Mesuré le 2026-12-06 : 1,84 image par seconde**, 2,2 fois plus lent : `ghafur` (0:55, 1 663 images) en 15 min
   04 s, `--concurrency=4 --crf=21`, paquet dans `build/bundle`, sans `REMOTION_BROWSER_EXECUTABLE` ; Celeron N5100,
   4 cœurs, 16 Go (12,5 Go occupés au plus, Chrome ouvert à côté). `check.py` : 55,45 s pour 55,42 s de timeline,
   −16,2 LUFS, la planche juste. Avant lui, l'alignement de la prise (Whisper sur le processeur) : 4 minutes.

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

**La vitesse de sa machine, mesurée le 2026-12-06 : 1,84 image par seconde** (point 8 : un short de 0:55 en 15
minutes), contre environ 4 sur GitHub : 2,2 fois plus lent, et une vidéo à la fois. Rendus chez lui, au même rythme :
un short de 1:30, environ 25 minutes ; un film de 8 minutes, environ 2 h 10 ; un film, ses trois shorts et leurs
jumeaux TikTok, environ 4 h 40 à la suite (sans le film vertical), la machine éveillée et rien de lourd à côté.
Le workflow `film` fait le même lot en à peu près 70 minutes, en jobs parallèles, sans lui.

**Sa décision du 2026-12-06, avec ce chiffre** (question à choix) : « Rester public ». Les rendus restent gratuits sur
GitHub Actions, quran-reels ne change pas. Ce qui suit reste la liste à relire si la question revenait.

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
