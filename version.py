# Setzt die Version in sw.js passend zum Inhalt aller Dateien, die offline gebraucht werden.
# Ohne Angabe für den Schichtplaner, mit "strom" für die Strom-App im Unterordner.
import hashlib, os, re, sys
o = sys.argv[1] if len(sys.argv) > 1 else ''; name = o or 'planer'; os.chdir(o or '.')
s = open('sw.js').read(); D = re.findall(r"'([^']+)'", s[s.index('D = ['):s.index('];')])
h = hashlib.sha256(re.sub(r"C = '[^']+'", '', s).encode())
for d in D: h.update(open('index.html' if d == './' else d, 'rb').read())
n = f'{name}-' + h.hexdigest()[:10]; open('sw.js', 'w').write(re.sub(r"C = '[^']+'", f"C = '{n}'", s, count=1)); print(n)
