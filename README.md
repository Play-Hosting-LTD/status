# Play-Hosting-LTD/status

new svelte-based frontend for stutus.play.hosting. built with [create-o7-app](https://github.com/ottomated/create-o7-app).

# setting it up

this has two workers, it has one which acts as a durable object which has realtime connection to hetrix tools. 

for our env, you will need to set `HETRIX_API_KEY` to a read-only API key from the hetrix tools dashboard.

should just be able to deploy straight to cloudflare workers otherwise
