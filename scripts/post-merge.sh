#!/bin/bash
set -e
pnpm install --fetch-timeout 300000 --network-timeout 300000
pnpm --filter db push
