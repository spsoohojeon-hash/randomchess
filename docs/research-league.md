# Private self-play league and promotion matches

The collector now fills the least sampled **ordered** starting-card pairs (including in-flight games). Colours therefore receive separate coverage. No duplicate initial card is dealt. Historical games count toward coverage. Existing in-flight games resume unchanged, using basic hard search when no pinned model was recorded.

New games pin model IDs for their entire lifetime: current accepted model versus 50% current, 25% basic hard search, 25% one of the last eight accepted older models (basic search if no past champion exists). Candidate/rejected and incompatible-rule models are excluded. One side is randomly assigned the current model. Model files must be kept with the SQLite database; a missing pinned model stops collection rather than silently changing opponents. Starting events record sampling version and model assignments. Opponent policy only receives policyInput, never the referee, actual opponent card or deck.

Existing neural training already learns both action selection and outcome prediction. This update does not add a learned opponent-ability posterior or a new network architecture. Historical hidden-state sampling remains approximate. The game and policy hashes are unchanged so existing compatible models and games remain usable.

## Model promotion

First pass the existing held-out prediction gates. Then play four paired fixtures per card against the incumbent, or basic hard search if no model exists. Each fixture uses the same initial board and shuffled deck twice, swapping the candidate's colour. With the current 28 catalogue entries this is 224 games, using one additional CPU search worker. Natural wins count 1, draws 0.5, losses 0. Artificial 600-action truncations count 0.5 for evaluation and are separately reported. Search errors fail the job and never count as draws.

Promotion requires at least 100 complete fixture pairs, paired mean score minus sqrt(log(20)/(2*pairs)) > 0.5, and no starting card with at least eight games below 25% score. This is a conservative engineering gate, not proof of general playing strength: fixtures are finite and repeated and card-specific estimates are small. Identical policies/ties cannot pass. No early stopping based on a favourable interim result. Per-fixture and per-card results are stored privately in the candidate model JSON. Evaluation games do not enter training data or public ability statistics.

The active model is replaced atomically only after all gates pass. Interrupted evaluation reruns on the next training attempt; partial results cannot promote. This phase may take hours. The collector still runs and uses one extra CPU worker during evaluation; reduce concurrent collection lanes if playing other games on the laptop.

## Truncation and statistics

Completed games whose final saved reason is the 600-action limit are excluded from train/validation/test examples, including old saved truncations. They remain in collection counts and displayed draw statistics. This avoids teaching every artificial cutoff as a true neutral outcome. The automatic training interval still counts all completed games, so insufficient natural completions can leave training waiting.

Dashboard labels these as research-sample statistics: balanced card selection and mixed opponents are not the natural random-match distribution. Model-specific comparisons live in arena results, not the aggregate ability table. Raw records and models stay local; the existing one-minute cloud summary frequency is unchanged. D1 exhaustion is not repaired by this update.

## Windows update

Stop the running collector with Ctrl+C in its own window (and stop any scheduled collector before updating). In PowerShell:

```powershell
cd C:\Users\minja\randomchess-ai
git status --short --branch
git switch codex/windows-research-dashboard
git pull --ff-only
pnpm.cmd research:setup
pnpm.cmd research:run
```

Do not discard local changes to switch branches. Setup deploys the dashboard and preserves existing configuration; keep the existing URL and credentials. If using the hourly monitor, separately redeploy it:

```powershell
pnpm.cmd exec wrangler deploy --config wrangler.monitor.jsonc
```

The existing GPU setup remains in place. No new Python packages are needed. Verify the dashboard shows the research-sample notice and later “기존 AI와 승격 대결 중” with completed/total games. Updating GitHub alone does not update the running Windows collector or deployed site.
