"""TMDB'nin herkese açık günlük dosyalarından küçük bir popülerlik dosyası üretir (anahtar gerekmez).

Son 7 günün ortalaması alınır; tek günlük sıçramalar sırayı bozmasın.
Biçim (gzip): "CLP1", int32 gün (1970'ten beri), sonra film ve dizi için:
int32 adet, adet kere [varint numara farkı, uint16 puan = round(log2(1+popülerlik)*4000)].
"""
import datetime as dt, gzip, json, math, struct, sys, urllib.request, urllib.error

URL = "https://files.tmdb.org/p/exports/{k}_ids_{d:%m_%d_%Y}.json.gz"
ESIK = 0.8


def gun(k, d):
    try:
        with urllib.request.urlopen(URL.format(k=k, d=d), timeout=120) as r:
            veri = gzip.decompress(r.read())
    except urllib.error.HTTPError as e:
        print(k, d, "yok:", e.code)
        return None
    return {o["id"]: float(o.get("popularity") or 0) for o in map(json.loads, veri.splitlines())}


def ortalama(k, bugun):
    top, son, n = {}, None, 0
    for i in range(10):
        g = gun(k, bugun - dt.timedelta(days=i))
        if g is None:
            continue
        if son is None:
            son = g
        n += 1
        for a, p in g.items():
            top[a] = top.get(a, 0.0) + p
        if n == 7:
            break
    if n < 3 or len(son) < 100_000:
        sys.exit(f"{k}: yeterli veri yok (gün={n}); eski dosya kalsın")
    return {a: p / n for a, p in top.items() if a in son and p / n >= ESIK}


def bolum(p):
    b, once = bytearray(struct.pack(">i", len(p))), 0
    for a in sorted(p):
        f, once = a - once, a
        while f > 127:
            b.append(f & 127 | 128)
            f >>= 7
        b.append(f)
        b += struct.pack(">H", min(65535, round(math.log2(1 + p[a]) * 4000)))
    return bytes(b)


bugun = dt.datetime.now(dt.timezone.utc).date()
film, dizi = ortalama("movie", bugun), ortalama("tv_series", bugun)
ham = b"CLP1" + struct.pack(">i", (bugun - dt.date(1970, 1, 1)).days) + bolum(film) + bolum(dizi)
open(sys.argv[1], "wb").write(gzip.compress(ham, 9))
print("film", len(film), "dizi", len(dizi), "bayt", len(gzip.compress(ham, 9)))
