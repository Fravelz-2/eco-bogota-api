# Autocommit — eco-bogota-api (NestJS)

Scopes: `auth`, `points`, `recyclers`, `classifications`, `reports`, `analytics`, `prisma`, `docker`, `cursor`, `ci`, `deps`.

```bash
cat > /tmp/commit-msg.txt <<'EOF'
feat(points): add recycling points module with distance filter

chore(docker): add postgres and redis compose stack
EOF
git commit -F /tmp/commit-msg.txt
git log -1 --format=%B
```
