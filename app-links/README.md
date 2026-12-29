# App-link files per landscape

A landscape's quest (`/c/`) and friend (`/f/`) invite links point at its own argon host, so the
installed app of that landscape opens them. `scripts/ci/upload.sh` copies `app-links/<landscape>/`
into the built site's `/.well-known/`. A landscape without a folder serves no app-link files.

- `apple-app-site-association`: iOS Universal Links. List the landscape's app IDs (team.bundle).
- `assetlinks.json`: Android App Links. List the Play app signing SHA-256 (Play Console, App signing), which every Play install has, and the upload key SHA-256 (the CD-stamped AAB's signer), for builds installed from the stamped AAB itself.
