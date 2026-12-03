#!/usr/bin/env bash
# Build and publish the site to S3 (optionally invalidating CloudFront).
#
#   BUCKET=trip.example.com \
#   CF_DISTRIBUTION_ID=E123ABC456 \
#   SITE_URL=https://trip.example.com \
#   yarn deploy
set -euo pipefail

: "${BUCKET:?Set BUCKET to the S3 bucket name, e.g. BUCKET=trip.example.com}"
cd "$(dirname "$0")/.."

echo "▸ Building"
yarn build

echo "▸ Uploading hashed assets (1 year, immutable)"
aws s3 sync dist/ "s3://$BUCKET" \
  --delete \
  --exclude "index.html" \
  --exclude "og-image.png" \
  --exclude "favicon.svg" \
  --cache-control "public, max-age=31536000, immutable"

echo "▸ Uploading un-hashed files (short cache)"
aws s3 cp dist/favicon.svg "s3://$BUCKET/favicon.svg" \
  --cache-control "public, max-age=86400" --content-type "image/svg+xml"
aws s3 cp dist/og-image.png "s3://$BUCKET/og-image.png" \
  --cache-control "public, max-age=86400" --content-type "image/png"

echo "▸ Uploading index.html (no-cache)"
aws s3 cp dist/index.html "s3://$BUCKET/index.html" \
  --cache-control "no-cache, no-store, must-revalidate" --content-type "text/html; charset=utf-8"

if [[ -n "${CF_DISTRIBUTION_ID:-}" ]]; then
  echo "▸ Invalidating CloudFront /index.html"
  aws cloudfront create-invalidation \
    --distribution-id "$CF_DISTRIBUTION_ID" \
    --paths "/index.html" "/" \
    --query 'Invalidation.Id' --output text
fi

echo "✓ Deployed to s3://$BUCKET"
