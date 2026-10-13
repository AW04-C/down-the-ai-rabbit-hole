import os

here = os.path.dirname(os.path.abspath(__file__))

def read(name):
    with open(os.path.join(here, name), encoding="utf-8") as f:
        return f.read()

data = read("stations.js").replace('if (typeof module !== "undefined") module.exports = { CURRENCIES, AXES, STATIONS, ARCHETYPES, TAG_MAX, tagCounts, archetypeFor };', "")
page = read("shell.html").replace("/*FONTS*/", read("fonts.css.html")).replace("/*DATA*/", data.strip())
cut = page.index('<canvas id="bg"')
doc = ('<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
       + page[:cut] + "</head>\n<body>\n" + page[cut:] + "\n</body>\n</html>\n")
out = os.path.normpath(os.path.join(here, "..", "1 PLAY THE GAME.html"))
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write(doc)
print("Built", out)
