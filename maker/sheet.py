import sys, glob
from PIL import Image, ImageDraw
name = sys.argv[1]; fs = sorted(glob.glob(f"prev/{name}_*.jpg"))
cols = 7; tw, th = 216, 384; rows = (len(fs) + cols - 1) // cols
S = Image.new("RGB", (cols * tw, rows * th), "black"); d = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f).resize((tw, th)); S.paste(im, ((i % cols) * tw, (i // cols) * th)); d.text(((i % cols) * tw + 4, (i // cols) * th + 4), str(i), fill="red")
S.save(f"prev/{name}_sheet.png"); print(len(fs))
