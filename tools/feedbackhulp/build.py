# Bouwt public/feedbackhulp/index.html uit de delen in deze map: python3 tools/feedbackhulp/build.py
import os, shutil
d = os.path.dirname(os.path.abspath(__file__))
out = os.path.normpath(os.path.join(d, '..', '..', 'public', 'feedbackhulp'))
def lees(n):
    with open(os.path.join(d, n), encoding='utf-8') as f: return f.read()
with open(os.path.join(out, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(lees('head.html') + lees('body.html') + '<script src="xlsx.mini.min.js"></script>\n<script>\n' + lees('engine.js') + '\n</script>\n<script>\n' + lees('app.js') + '\n</script>\n</body>\n</html>\n')
# pdf.js (legacy build) staat naast de pagina en laadt pas als iemand een pdf kiest; alleen kopiëren als het ontbreekt
nm = os.path.normpath(os.path.join(d, '..', '..', 'node_modules', 'pdfjs-dist', 'legacy', 'build'))
for n in ('pdf.min.mjs', 'pdf.worker.min.mjs'):
    if not os.path.exists(os.path.join(out, n)) and os.path.exists(os.path.join(nm, n)):
        shutil.copyfile(os.path.join(nm, n), os.path.join(out, n))
print('gebouwd:', os.path.join(out, 'index.html'))
