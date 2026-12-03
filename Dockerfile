# Self-hosted github-readme-stats image for stats.wielandtech.com
#
# Upstream ships express.js, which mounts the same cards the README uses:
#   GET /api            -> stats card
#   GET /api/top-langs  -> top languages card
# We just containerize that server. A GitHub PAT is supplied at runtime via the
# PAT_1 env var (see the homelab sealed secret).
FROM node:24-alpine

WORKDIR /app

# Production dependencies only: express is in `dependencies` in this fork
# (upstream lists it as a devDependency), so jest, eslint and the @actions
# toolchain stay out of the image. The import check fails the build if an
# upstream sync puts express back under devDependencies.
# --ignore-scripts skips the husky "prepare" hook (needs git, not wanted in the image).
# Cache npm downloads on the shared buildkitd PVC so they persist across runs.
COPY package.json package-lock.json ./
# npm is only needed to install dependencies. Its bundled brace-expansion and
# undici carry High CVEs, and nothing runs npm/npx at runtime, so drop it.
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --ignore-scripts \
    && node --input-type=module -e "await import('express')" \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

COPY . .

# Run unprivileged: port 9000 needs no privileges and the app only reads its
# own (root-owned, world-readable) files. Numeric uid:gid (the image's `node`
# user) so a pod-level runAsNonRoot can verify it.
USER 1000:1000

ENV PORT=9000
EXPOSE 9000

# express.js binds 0.0.0.0:$PORT
CMD ["node", "express.js"]
