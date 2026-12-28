S=/tmp/claude-0/s/294907693219/scratchpad; H=$S/h; cd $H
SEC=postgrest-jwt-secret-for-local-tests-only-0001
JWT=$(node -e "const c=require('crypto');const b=x=>Buffer.from(JSON.stringify(x)).toString('base64url');const p=b({alg:'HS256',typ:'JWT'})+'.'+b({role:'service_role'});console.log(p+'.'+c.createHmac('sha256','$SEC').update(p).digest('base64url'))")
SA=$(node -e "console.log(JSON.stringify({client_email:'t@example.com',private_key:require('fs').readFileSync('k.pem','utf8')}))")
: > pids
$S/bin/stripe-mock -http-port 12111 >mock.log 2>&1 & echo $! >>pids
n=0; for v in a b c; do n=$((n+1))
printf 'db-uri="postgres://postgres@127.0.0.1:5499/v%s"\ndb-schemas="public"\ndb-anon-role="anon"\njwt-secret="%s"\nserver-port=310%s\nserver-host="127.0.0.1"\n' $v $SEC $n > pg-$v.conf
$S/bin/pgrst/postgrest pg-$v.conf >pg-$v.log 2>&1 & echo $! >>pids
REPO=/home/user/navo-marine node stub.js 400$n 310$n 300$n >stub-$v.log 2>&1 & echo $! >>pids
(cd $S/wt-$v; exec env NODE_OPTIONS="--require $H/preload.js" STUB_PORT=400$n AUTH_SECRET=local-test-secret-not-real AUTH_TRUST_HOST=1 AUTH_GOOGLE_ID=x AUTH_GOOGLE_SECRET=x NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:400$n NEXT_PUBLIC_SUPABASE_ANON_KEY=$JWT SUPABASE_SERVICE_ROLE_KEY=$JWT STRIPE_SECRET_KEY=sk_stub STRIPE_WEBHOOK_SECRET=whsec_test GMAIL_SERVICE_ACCOUNT_KEY="$SA" GMAIL_FROM_ADDRESS=t@example.com CRON_SECRET=x NEXT_PUBLIC_GUEST_MODE=$([ $v = b ] && echo verified) node node_modules/next/dist/bin/next start -p 300$n) >app-$v.log 2>&1 & echo $! >>pids
done
