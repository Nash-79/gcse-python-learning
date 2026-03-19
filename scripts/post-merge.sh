#!/bin/bash
set -e
timeout 600 pnpm install
pnpm --filter db push
