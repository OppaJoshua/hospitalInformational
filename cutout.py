import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

im = Image.open('images/doctor.jpg').convert('RGB')
a = np.asarray(im).astype(float)
h, w, _ = a.shape

# estimate background color from border pixels
border = np.concatenate([a[:10].reshape(-1,3), a[:, :10].reshape(-1,3), a[:, -10:].reshape(-1,3)])
bg = np.median(border, axis=0)
# distance from bg, tolerant of the soft gradient: use local-ish bg via heavy blur of border-connected region
dist = np.linalg.norm(a - bg, axis=2)
cand = dist < 38
lab, n = ndimage.label(cand)
edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
bgmask = np.isin(lab, list(edge_labels))
fg = ~bgmask
# clean: keep largest fg component, fill holes
lab2, n2 = ndimage.label(fg)
sizes = ndimage.sum(fg, lab2, range(1, n2+1))
fg = lab2 == (np.argmax(sizes)+1)
fg = ndimage.binary_fill_holes(fg)
fg = ndimage.binary_opening(fg, iterations=2)
alpha = Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6))
out = im.convert('RGBA')
out.putalpha(alpha)
out.save('images/doctor.png')
print('saved', out.size)
