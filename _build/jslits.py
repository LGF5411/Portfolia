# Extract / replace JS string literals that contain Cyrillic (comments skipped).
import re, sys, json
CY = re.compile('[А-Яа-яЁёІіЇїЄєҐґ]')
def scan(s):
    i, n, out = 0, len(s), []
    while i < n:
        c = s[i]
        if s.startswith('//', i):
            j = s.find('\n', i); i = n if j < 0 else j; continue
        if s.startswith('/*', i):
            j = s.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if s.startswith('<!--', i):
            j = s.find('-->', i + 4); i = n if j < 0 else j + 3; continue
        if c in '\'"`':
            j = i + 1
            while j < n and s[j] != c:
                if s[j] == '\\': j += 2; continue
                if c != '`' and s[j] == '\n': break
                j += 1
            out.append((i + 1, j, s[i + 1:j])); i = j + 1; continue
        i += 1
    return [o for o in out if CY.search(o[2])]
if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'list':
        seen = []
        for f in sys.argv[2:]:
            for a, b, t in scan(open(f, encoding='utf-8').read()):
                if t not in seen: seen.append(t)
        print(json.dumps(seen, ensure_ascii=False, indent=1))
    elif mode == 'apply':
        d = json.load(open(sys.argv[2], encoding='utf-8'))
        for f in sys.argv[3:]:
            s = open(f, encoding='utf-8').read(); res = []; last = 0; miss = []
            for a, b, t in scan(s):
                q = s[a-1]; v = d.get(t, t)
                if v != t: v = v.replace('\\', '\\\\').replace(q, '\\' + q)
                res.append(s[last:a]); res.append(v); last = b
                if t not in d: miss.append(t)
            res.append(s[last:]); open(f, 'w', encoding='utf-8').write(''.join(res))
            if miss: print(f, 'untranslated:', miss[:20])
