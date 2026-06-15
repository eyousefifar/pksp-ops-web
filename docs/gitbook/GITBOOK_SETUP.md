# GitBook Setup

This repository is ready to sync with GitBook.

## Recommended Setup

Create one GitBook space from the repository root first. This exposes both platform and website docs in one sidebar.

| Space | GitBook project directory | Purpose |
|-------|---------------------------|---------|
| PKSP Documentation Hub | `/` or empty/root | Full docs map for platform and website. |

Optional: later, create separate spaces for `pksp-platform/docs` and `pksp-website/docs` if you want separate permissions or separate audiences.

## Files Added For GitBook

GitBook uses these files:

- `.gitbook.yaml` at repository root: default sync points to the repository root.
- `README.md` at repository root: GitBook homepage for the full documentation hub.
- `SUMMARY.md` at repository root: full sidebar for platform and website docs.
- `docs/../pksp-platform/docs/.gitbook.yaml`: platform docs config when using that folder as the GitBook project directory.
- `docs/../pksp-platform/docs/SUMMARY.md`: platform sidebar navigation.
- `pksp-website/docs/.gitbook.yaml`: website docs config when using that folder as the GitBook project directory.
- `pksp-website/docs/SUMMARY.md`: website sidebar navigation.

## Setup Steps

1. Push this repository to GitHub or GitLab.
2. In GitBook, create a new organization or use an existing one.
3. Create a new space named `PKSP Documentation Hub`.
4. Enable Git Sync for the space.
5. Select this repository.
6. Set the GitBook project directory to the repository root:

```text
/
```

If GitBook shows an empty project directory field instead of `/`, leave it empty.

7. Keep root `README.md` as the first page and root `SUMMARY.md` as the table of contents.
8. Let GitBook complete the first sync.
9. Invite users:
   - Editors: trusted managers and documentation owners.
   - Reviewers/Admins: final approvers.
   - Readers: broader company team.
10. Use GitBook change requests or GitHub pull requests for protected edits.

If you later want separate spaces, repeat the same flow with project directories:

```text
pksp-platform/docs
pksp-website/docs
```

## If GitBook Cannot Find The Docs

Use the root setup:

```text
Project directory: /
Readme: README.md
Summary: SUMMARY.md
```

This works because the repository now has root-level `README.md`, root-level `SUMMARY.md`, and root `.gitbook.yaml`.

## Protection Rules

Use these rules to keep docs simple but protected:

- Keep `main` protected in GitHub/GitLab.
- Require review before merging changes to `main`.
- Let everyday collaborators edit in GitBook through change requests.
- Keep `README.md` files managed in the repository, not created manually from the GitBook UI.
- Use `SUMMARY.md` as the official navigation.
- Keep archive pages in the sidebar only for historical reference; active docs stay above archive sections.

## Current Source Of Truth

- Active platform docs: `pksp-platform/docs`
- Active website docs: `pksp-website/docs`
- Root GitBook hub: repository root with `README.md` and `SUMMARY.md`
- Internal platform app: `https://ops.pkspco.com`
- Public website: `https://pkspco.com`
