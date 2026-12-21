# Russian text that is still inside string literals of JS files (and visible HTML text) after the copy scripts.
# Comments and regular expressions are skipped: Saar keeps understanding Russian input.
import json, re, sys
CY = re.compile('[А-Яа-яЁёІіЇїЄєҐґ]')
def strings(s):
    out, i, n, prev, stack = [], 0, len(s), '', []
    def word_before(k):
        m = re.search(r'[A-Za-z_$][\w$]*$', s[max(0, k - 20):k]); return m.group(0) if m else ''
    while i < n:
        c = s[i]
        if s.startswith('//', i): i = s.find('\n', i); i = n if i < 0 else i; continue
        if s.startswith('/*', i): i = s.find('*/', i) + 2; continue
        if c in ' \t\r\n': i += 1; continue
        if c in '\'"':
            j = i + 1
            while s[j] != c: j += 2 if s[j] == '\\' else 1
            out.append((i, s[i + 1:j])); i = j + 1; prev = 'v'; continue
        if c == '`' or (c == '}' and stack and stack[-1] == 0):
            if c == '}': stack.pop()
            j = i + 1; a = j
            while s[j] != '`' and not s.startswith('${', j): j += 2 if s[j] == '\\' else 1
            out.append((i, s[a:j]))
            if s[j] == '`': i = j + 1; prev = 'v'
            else: stack.append(0); i = j + 2; prev = '('
            continue
        if c == '/' and (prev in '(,=:[!&|?{};+-*%~^<>' or word_before(i) in ('return', 'typeof', 'case', 'in', 'of')):
            j, cls = i + 1, False
            while True:
                if s[j] == '\\': j += 2; continue
                if s[j] == '[': cls = True
                elif s[j] == ']': cls = False
                elif s[j] == '/' and not cls: break
                j += 1
            i = j + 1
            while i < n and s[i].isalpha(): i += 1
            prev = 'v'; continue
        if stack:
            if c == '{': stack[-1] += 1
            elif c == '}': stack[-1] -= 1
        prev = 'v' if c.isalnum() or c in '_$)]' else c; i += 1
    return out
res = []
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    if f.endswith('.html'): items = [(m.start(), m.group(0)) for m in re.finditer(r'>[^<]+<|"[^"]*"', re.sub(r'<!--.*?-->', lambda m: ' ' * len(m.group(0)), s, flags=re.S))]
    else: items = strings(s)
    for p, t in items:
        if not CY.search(t): continue
        line = s.count('\n', 0, p) + 1
        if len(set(CY.findall(t))) > 25: continue          # keyboard layouts and transliteration tables
        res.append(f'{f}:{line}: {t.strip()[:120]}')
print(json.dumps(res, ensure_ascii=False))
