S=/tmp/claude-0/s/294907693219/scratchpad; H=$S/h; cd /home/user/navo-marine
export NEXT_TELEMETRY_DISABLED=1 AUTH_SECRET=local-test-secret-not-real AUTH_GOOGLE_ID=x AUTH_GOOGLE_SECRET=x NEXT_PUBLIC_SUPABASE_ANON_KEY=x SUPABASE_SERVICE_ROLE_KEY=x STRIPE_SECRET_KEY=sk_x STRIPE_WEBHOOK_SECRET=whsec_test
for v in $1; do n=$(echo $v | tr abc 123); cp -r app lib components $S/wt-$v/; (cd $S/wt-$v; [ $v = b ] && export NEXT_PUBLIC_GUEST_MODE=verified; NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:400$n npx next build >$H/build-$v.log 2>&1 || tail -30 $H/build-$v.log) & done; wait
