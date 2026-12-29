import sys, glob, os
from PIL import Image, ImageDraw
S = os.path.join(os.path.dirname(__file__), 'shots')
def sheet(names, out, w=260, cols=5):
    ims = []
    for n in names:
        im = Image.open(os.path.join(S, n + '.png')).convert('RGB')
        im = im.resize((w, int(im.height * w / im.width)))
        d = ImageDraw.Draw(im); d.rectangle([0, im.height - 14, 8 + 6 * len(n), im.height], fill='black'); d.text((3, im.height - 13), n, fill='white')
        ims.append(im)
    h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (w * cols + 4 * cols, (h + 4) * rows), '#444')
    for k, im in enumerate(ims): s.paste(im, ((k % cols) * (w + 4), (k // cols) * (h + 4)))
    s.save(os.path.join(S, out))
if __name__ == '__main__':
    out = sys.argv[1]; names = []
    for p in sys.argv[2:]:
        found = sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(S, p + '.png')))
        names += found
    sheet(names, out)
