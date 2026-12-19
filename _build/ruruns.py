# Cyrillic text runs in a JS/HTML/CSS file that never cross code characters.
import re, sys, json
RUN = re.compile(r"[А-Яа-яЁё][А-Яа-яЁё0-9 ,.:;!?«»—–\-%+·/№…()]*[А-Яа-яЁё0-9.!?…»)]|[А-Яа-яЁё]")
def runs(s):
    out = []
    for m in RUN.finditer(s):
        t = m.group(0)
        # balance parentheses: trim a trailing ')' without '(' inside
        while t.endswith(')') and t.count('(') < t.count(')'): t = t[:-1].rstrip()
        out.append((m.start(), m.start() + len(t), t))
    return out
if __name__ == '__main__':
    if sys.argv[1] == 'list':
        seen = {}
        for f in sys.argv[2:]:
            s = open(f, encoding='utf-8').read()
            for a, b, t in runs(s):
                ctx = s[max(0, a - 1):a]
                seen.setdefault(t, 0); seen[t] += 1
        print(json.dumps(list(seen), ensure_ascii=False))
    elif sys.argv[1] == 'apply':
        d = json.load(open(sys.argv[2], encoding='utf-8'))
        for f in sys.argv[3:]:
            s = open(f, encoding='utf-8').read(); res = []; last = 0; miss = set()
            for a, b, t in runs(s):
                if t in d:
                    res.append(s[last:a]); res.append(d[t]); last = b
                else: miss.add(t)
            res.append(s[last:]); open(f, 'w', encoding='utf-8').write(''.join(res))
            print(f, 'left untranslated:', len(miss))
            if len(sys.argv) and miss: json.dump(sorted(miss), open(f + '.miss.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
