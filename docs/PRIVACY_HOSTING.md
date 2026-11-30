# GitHub Pages privacy-policy infrastructure

Prepared locally; not pushed or deployed. Existing repository remote is `https://github.com/perihanozby/ORBIA.git`. Workflow `.github/workflows/privacy-pages.yml` is **manual only**, limited to the default branch, and uploads only `release/privacy/`. It never publishes app code, backup data, keys, Android artifacts or internal documents.

Owner steps after reviewing the policy:

1. Review `release/privacy/index.html` and support email. Confirm the repository visibility/Pages plan supports publishing.
2. Commit/push reviewed files when authorized. In repository Settings → Pages choose GitHub Actions. Protect the `github-pages` environment with required owner review.
3. Manually run “Publish ORBIA privacy policy (manual)” on the default branch and approve the environment deployment.
4. Use the workflow's actual `page_url`, verify public HTTPS access without login and TR/EN content, then enter that URL in Play Console. The expected project-site form is `https://perihanozby.github.io/ORBIA/`, but this is **not a verified live URL**.

No Pages execution or public hosting has occurred. The in-app privacy text is already available; do not add a broken/unverified link. After hosting is verified, add the live link to the in-app policy/support area and rerun release validation before submission.

Official workflow guidance checked 2026-11-30: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages . Action versions were checked against official action releases, not guessed.
