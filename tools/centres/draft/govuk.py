#!/usr/bin/env python3
"""govuk.py <postcode> : the nearest centres gov.uk's Find a driving test centre lists for a postcode (names and addresses)."""
import sys,subprocess,re,html
pc=sys.argv[1]
h=subprocess.run(['curl','-sS','-L','-m','40','-A','Mozilla/5.0','--data-urlencode',f'postcode={pc}','https://www.gov.uk/find-driving-test-centre'],capture_output=True,text=True).stdout
i=h.find('id="results"');t=h[i:i+12000] if i>0 else h
t=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S);t=re.sub(r'<[^>]+>','\n',t);t=html.unescape(t)
lines=[l.strip() for l in t.split('\n') if l.strip()]
print('\n'.join(lines[:60]) if i>0 else 'NO RESULTS BLOCK; page length %d'%len(h))
