#!/usr/bin/env bash
# Run on the server: sets the payment panel password. Only its scrypt hash is stored.
set -euo pipefail
read -rsp "New panel password (12+ characters): " P; echo
read -rsp "Again: " Q; echo
[ "$P" = "$Q" ] || { echo "they differ, nothing changed"; exit 1; }
[ "${#P}" -ge 12 ] || { echo "too short, nothing changed"; exit 1; }
LINE=$(printf %s "$P" | docker exec -i portfolio node -e 'const c=require("crypto");let p="";process.stdin.on("data",d=>p+=d).on("end",()=>{const s=c.randomBytes(16);console.log(`PAYMENT_ADMIN_PASSWORD_HASH=scrypt:${s.toString("hex")}:${c.scryptSync(p,s,32).toString("hex")}`)})')
umask 077
touch ~/portfolio.env
{ grep -v '^PAYMENT_ADMIN_PASSWORD_HASH=' ~/portfolio.env || true; echo "$LINE"; } > ~/portfolio.env.new
mv ~/portfolio.env.new ~/portfolio.env
cd ~/portfolio && docker compose up -d --no-build
echo "done: sign in at https://payment.leslieajayi.com"
