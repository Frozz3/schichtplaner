# Setzt die Version in sw.js passend zum Inhalt aller Dateien, die offline gebraucht werden
import hashlib, re
s = open('sw.js').read(); D = re.findall(r"'([^']+)'", s[s.index('D = ['):s.index('];')])
h = hashlib.sha256(re.sub(r"C = '[^']+'", '', s).encode())
for d in D: h.update(open('index.html' if d == './' else d, 'rb').read())
n = 'planer-' + h.hexdigest()[:10]; open('sw.js', 'w').write(re.sub(r"C = '[^']+'", f"C = '{n}'", s, count=1)); print(n)
