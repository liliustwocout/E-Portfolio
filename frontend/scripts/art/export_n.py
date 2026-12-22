"""Export the art of 22/12 to public/media and register it in media.json. Run after cut_sheets.py and layer_coast.py.

python scripts/art/export_n.py <raw-assets/gen dir>
"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image

gen = sys.argv[1]; cut = f'{gen}/N/cut'
P = 'src/content/media.json'
reg = json.load(open(P, encoding='utf8')); slots = reg['slots']; by = {s['id']: s for s in slots}

def rgba(path):
    i = cv2.imread(path, -1)
    return cv2.cvtColor(i, cv2.COLOR_BGRA2RGBA if i.shape[2] == 4 else cv2.COLOR_BGR2RGB)

def fit(i, w):
    if w == i.shape[1]: return i
    up = w > i.shape[1]
    o = cv2.resize(i, (w, round(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_LANCZOS4 if up else cv2.INTER_AREA)
    if up:
        c = o[:, :, :3]; o[:, :, :3] = cv2.addWeighted(c, 1.35, cv2.GaussianBlur(c, (0, 0), 1.3), -.35, 0)
    return o

def put(slot, pic, folder, name, width, scene, vi, en, aspect, q=80):
    os.makedirs(f'public/media/img/{folder}', exist_ok=True)
    src = f'/media/img/{folder}/{name}-{width}.webp'
    Image.fromarray(fit(pic, width)).save(f'public{src}', quality=q, method=5)
    s = by.get(slot)
    if not s: s = {'id': slot}; slots.append(s); by[slot] = s
    s.update(kind='image', group='G', scene=scene, status='generated', src=src, poster=None, aspect=aspect,
             alt={'en': en, 'vi': vi}, need={'vi': vi, 'en': en},
             spec='Tranh Gemini web, cắt bằng cut_sheets.py · Gemini web painting, cut with cut_sheets.py', folder='gen/N', fallback=None)
    print(slot, os.path.getsize(f'public{src}') // 1024, 'KB')

PROJECTS = [('billiard', 'smartbilliard', 'Quán bi-a có camera AI', 'Billiard hall watched by an AI camera'), ('estate', 'estatesmart', 'Góc phố Hà Nội có ghim bản đồ', 'Hanoi street corner with a map pin'),
            ('enose', 'enose', 'Mũi điện tử trên bàn thợ', 'Electronic nose on a workbench'), ('mas', 'mas-lab', 'Đèn trời nối nhau thành mạng', 'Lanterns joined into a network'),
            ('sign', 'sign-language', 'Laptop vẽ khung xương bàn tay', 'Laptop tracing the bones of a hand'), ('devshare', 'devshare-lite', 'Laptop và bong bóng trò chuyện', 'Laptop with speech bubbles'),
            ('quest', 'mojigoi', 'Đảo bay có cổng torii', 'Floating island with a torii gate'), ('guoc', 'shop-guoc', 'Cửa hàng guốc gỗ', 'Wooden clog shop'), ('art', 'diem-portfolio', 'Bàn vẽ màu nước', 'Watercolour desk')]
for n, pid, vi, en in PROJECTS: put(f'G13.{pid}', rgba(f'{cut}/{n}.png'), 'G13', pid, 900, 'S05', f'Tranh: {vi}', f'Painting: {en}', '16/9')
EVENTS = [('class', 'P4.ai20k.class', 'Lớp học AI', 'AI classroom'), ('team', 'P4.ai20k.team', 'Bàn làm việc nhóm', 'Team table'), ('demo-day', 'P4.ai20k.demo-day', 'Sân khấu demo day', 'Demo day stage'),
          ('phenikaax', 'P4.internship.phenikaax', 'Xưởng xe tự lái', 'Self-driving car workshop'), ('ai-studio', 'P4.internship.ai-studio', 'Phòng gán nhãn ảnh', 'Image labelling studio')]
for n, real, vi, en in EVENTS:
    put(f'G14.{n}', rgba(f'{cut}/{n}.png'), 'G14', n, 900, 'S08', f'Tranh: {vi}', f'Painting: {en}', '6/5')
    by[real]['fallback'] = f'G14.{n}'
MILES = [('school', 'phenikaa-2023', 'Mũ cử nhân trên chồng sách', 'Graduation cap on books'), ('label', 'ai-studio', 'Khung ảnh mèo được khoanh vùng', 'Framed cat with a selection box'), ('medal', 'scholarship-2024', 'Huy chương', 'Medal'),
         ('robot', 'phenikaax', 'Xe robot gắn camera', 'Robot car with a camera'), ('daruma', 'jlpt-n3', 'Búp bê daruma và bút lông', 'Daruma and brush'), ('cloud', 'aws', 'Đám mây có thang', 'Cloud with a ladder'),
         ('medals', 'scholarship-2025', 'Hai huy chương', 'Two medals'), ('flask', 'nckh-2026', 'Bình thí nghiệm và cảm biến', 'Flask and sensor board'), ('globe', 'toeic', 'Quả địa cầu đeo tai nghe', 'Globe with headphones'),
         ('network', 'mas-lab', 'Mạng các quả cầu sáng', 'Network of bright balls'), ('silver', 'innoworks', 'Cúp bạc có bánh răng', 'Silver cup with a gear'), ('house', 'ai20k', 'Nhà gỗ trên bản đồ', 'Wooden house on a map'), ('gold', 'psi-2026', 'Cúp vàng và bi', 'Gold cup with a ball'), ('suitcase', 'next', 'Va li và vé tàu', 'Suitcase and ticket')]
for n, mid, vi, en in MILES: put(f'G15.{mid}', rgba(f'{cut}/{n}.png'), 'G15', mid, rgba(f'{cut}/{n}.png').shape[1], 'S07', vi, en, '1/1', 84)
for n, vi, en in (('sky', 'trời', 'sky'), ('sea', 'biển và đảo', 'sea and islands'), ('track', 'đường ray', 'track')):
    pic = rgba(f'{cut}/coast-{n}.png'); put(f'G16.{n}', pic, 'G16', n, pic.shape[1], 'S07', f'Tuyến ven biển: {vi}', f'Coastal line: {en}', '16/9', 78)
put('G16.whole', rgba(f'{gen}/N/a1_coast.jpg'), 'G16', 'whole', 1920, 'S08', 'Tuyến ven biển nhìn từ cửa sổ', 'The coast from the window', '16/9', 74)
put('G17.window', rgba(f'{cut}/window.png'), 'G17', 'window', 2560, 'S08', 'Ô cửa sổ toa tàu', 'Train window', '16/9', 80)
put('G17.table', rgba(f'{cut}/table.png'), 'G17', 'table', 1920, 'S08', 'Mặt bàn gỗ', 'Wooden table', '16/9', 76)
put('G17.ha-giang', rgba(f'{cut}/hagiang.png'), 'G17', 'ha-giang', 1920, 'S08', 'Tranh đèo Mã Pì Lèng', 'Painting of Ma Pi Leng pass', '16/9', 76)
put('G17.tam-dao', rgba(f'{cut}/tamdao.png'), 'G17', 'tam-dao', 1920, 'S08', 'Tranh Tam Đảo', 'Painting of Tam Dao', '16/9', 76)
hero = [rgba(f'public/media/img/G2/{n}-1920.webp') for n in ('sky', 'far', 'clouds', 'mid', 'fore')]
page = hero[0][:, :, :3].astype(np.float32)
for l in hero[1:]:
    a = l[:, :, 3:] / 255. if l.shape[2] == 4 else 1.; page = page * (1 - a) + l[:, :, :3] * a
put('G17.ta-xua', page.astype(np.uint8), 'G17', 'ta-xua', 1920, 'S08', 'Tranh Tà Xùa', 'Painting of Ta Xua', '16/9', 76)

# Night over dusk: same painting relit, nudged so every edge lands on the dusk plate.
dusk = cv2.imread(f'{gen}/G8/g8_v1.jpg'); night = cv2.resize(cv2.imread(f'{gen}/N/cap/night.jpg'), dusk.shape[1::-1], interpolation=cv2.INTER_CUBIC)
yy, xx = np.mgrid[:756, :1344]; u, v = np.abs(xx - 1223) / 30, np.abs(yy - 636) / 30
night = cv2.inpaint(night, ((np.sqrt(u) + np.sqrt(v)) < 1.12).astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA)
edge = lambda i: cv2.GaussianBlur(cv2.magnitude(*(cv2.Sobel(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY).astype(np.float32), cv2.CV_32F, *d) for d in ((1, 0), (0, 1)))), (0, 0), 2)
mask = np.zeros((756, 1344), np.uint8); mask[40:740, 690:1330] = 255
cc, M = cv2.findTransformECC(edge(dusk), edge(night), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), mask, 5)
print('align', round(cc, 3), np.round(M, 3).tolist())
night = cv2.warpAffine(night, M, (1344, 756), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
put('G8.night', night[:, :, ::-1].copy(), 'G8', 'night', 1920, 'S09', 'Ga cuối về đêm', 'The terminal at night', '16/9', 78)
cv2.imwrite(f'{gen}/N/_night_vs_dusk.png', cv2.addWeighted(night, .5, dusk, .5, 0))

s = by['V5.subway']; s.update(kind='sequence', src='/media/seq/V5/f{0001}.webp', poster=None, count=len(os.listdir('public/media/seq/V5')), spec='Clip Gemini web tiến dọc sân ga, khung cách đều theo chuyển động (even_seq.py), tua theo cuộn · Gemini web dolly clip, evenly spaced frames, scroll-scrubbed',
    zoom={"at": [0.25, 0.51], "every": 5, "scale": [1.0193, 1.0191, 1.0194, 1.0187, 1.0191, 1.0194, 1.0194, 1.0199, 1.0183, 1.0275, 1.0444, 1.0608, 1.0588, 1.0445, 1.036, 1.0308, 1.027]})
json.dump(reg, open(P, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=2); open(P, 'a', encoding='utf8', newline='\n').write('\n')
