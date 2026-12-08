#!/usr/bin/env bash
# Idempotent-ish Stripe setup for StatementLocal (products, prices, payment links). Key is injected by the
# session proxy (never stored here). Usage: bash scripts/stripe_setup.sh  -> writes ops/stripe_ids.<mode>.json
set -euo pipefail
API=https://api.stripe.com/v1; H=(-H "Authorization: Bearer proxy-injected")
SITE="https://yevgenfedan12.github.io/-statement-converter/"
post(){ curl -s "${H[@]}" "$API/$1" "${@:2}"; }
find_product(){ curl -s "${H[@]}" -G "$API/products/search" --data-urlencode "query=metadata['sl_key']:'$1'" | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];print(d[0]['id'] if d else '')"; }
mk_product(){ local key=$1 name=$2; local id; id=$(find_product "$key"); if [ -z "$id" ]; then id=$(post products -d "name=$name" -d "tax_code=txcd_10103001" -d "metadata[sl_key]=$key" | python3 -c "import json,sys;print(json.load(sys.stdin)['id'])"); fi; echo "$id"; }
find_price(){ curl -s "${H[@]}" -G "$API/prices/search" --data-urlencode "query=lookup_key:'$1'" | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];print(d[0]['id'] if d else '')"; }
PRO=$(mk_product sl_pro "StatementLocal Pro")
LIFE=$(mk_product sl_life "StatementLocal Lifetime")
mk_price(){ local lk=$1; shift; local id; id=$(find_price "$lk"); if [ -z "$id" ]; then id=$(post prices -d "lookup_key=$lk" -d currency=usd -d tax_behavior=exclusive "$@" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d.get('id') or d)"); fi; echo "$id"; }
P_M=$(mk_price sl_pro_monthly -d product=$PRO -d unit_amount=1900 -d "recurring[interval]=month")
P_Y=$(mk_price sl_pro_yearly  -d product=$PRO -d unit_amount=14900 -d "recurring[interval]=year")
P_L=$(mk_price sl_lifetime    -d product=$LIFE -d unit_amount=9900)
echo "{\"pro\":\"$PRO\",\"life\":\"$LIFE\",\"monthly\":\"$P_M\",\"yearly\":\"$P_Y\",\"lifetime\":\"$P_L\"}"
