import sys
body=open('./rabbit-hole.html').read()
cut=body.index('<canvas id="bg"')
doc=('<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + body[:cut] + '</head>\n<body>\n' + body[cut:] + '\n</body>\n</html>\n')
out=sys.argv[1] if len(sys.argv)>1 else 'down-the-ai-rabbit-hole.html'
open(out,'w').write(doc); print('standalone ->', out, len(doc))
