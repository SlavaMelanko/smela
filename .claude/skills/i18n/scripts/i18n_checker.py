#!/usr/bin/env python3
"""
i18n checker for smela. Reports:
- keys that differ between locales in packages/i18n/src/resources
- $t(...) references in locale files that point to missing keys
- static t('key') / te(error, 'key') calls whose key is missing in en.json
- JSX text and attributes that look hardcoded

Usage: i18n_checker.py [path ...]  (files or folders, default: all UI sources)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
RESOURCES = ROOT / 'packages/i18n/src/resources'
BASE_LOCALE = 'en'
DEFAULT_TARGETS = ['packages/ui/src', 'apps/web/src', 'apps/admin/src']

CODE_EXTENSIONS = {'.js', '.jsx'}
SKIPPED_DIRS = {'node_modules', 'dist', '__tests__', '__mocks__'}
SKIPPED_SUFFIXES = ('.test.js', '.test.jsx', '.mock.js', '.mock.jsx', '.stories.jsx')
# Vendored shadcn primitives take their text from callers
SKIPPED_PATHS = ('packages/ui/src/components/ui/',)

# Before: "items_few". After: "items" (uk has more plural forms than en)
PLURAL_SUFFIX = re.compile(r'_(zero|one|two|few|many|other)$')

KEY_CALL = re.compile(r"""\bt\(\s*['"]([\w.-]+)['"]""")
FALLBACK_KEY_CALL = re.compile(r"""\bte\([^,()]+,\s*['"]([\w.-]+)['"]""")
NESTED_REF = re.compile(r'\$t\(([\w.-]+)')
# JSDoc and line comments often hold usage examples, not real calls
COMMENT_LINE = re.compile(r'^\s*(//|/?\*)')

HARDCODED_PATTERNS = [
    # Text between tags: <h1>Home</h1>
    re.compile(r'>\s*([A-Za-z][^<>{}=;]*[A-Za-z.!?])\s*</'),
    # Text attributes: aria-label="Close"
    re.compile(r'\b(?:title|placeholder|label|alt|aria-label)="([A-Za-z][^"]*)"'),
]


def flatten(tree, prefix=''):
    """Before: {"a": {"b": "x"}}. After: {"a.b": "x"}"""
    flat = {}
    for key, value in tree.items():
        path = f'{prefix}.{key}' if prefix else key
        if isinstance(value, dict):
            flat.update(flatten(value, path))
        else:
            flat[path] = value
    return flat


def load_locales():
    return {
        file.stem: flatten(json.loads(file.read_text(encoding='utf-8')))
        for file in sorted(RESOURCES.glob('*.json'))
    }


def normalize(keys):
    return {PLURAL_SUFFIX.sub('', key) for key in keys}


def key_exists(key, known_keys, prefixes):
    # A key can name a leaf, a plural group or a whole object (returnObjects)
    return key in known_keys or key in prefixes


def build_prefixes(keys):
    prefixes = set()
    for key in keys:
        parts = key.split('.')
        prefixes.update('.'.join(parts[:i]) for i in range(1, len(parts)))
    return prefixes


def check_locales(locales):
    issues = []
    base = normalize(locales[BASE_LOCALE])

    for locale, entries in locales.items():
        keys = normalize(entries)
        if locale != BASE_LOCALE:
            issues += [f'{locale}.json: missing "{k}"' for k in sorted(base - keys)]
            issues += [f'{locale}.json: extra "{k}"' for k in sorted(keys - base)]

        prefixes = build_prefixes(keys)
        for key, value in entries.items():
            for ref in NESTED_REF.findall(str(value)):
                if not key_exists(ref, keys, prefixes):
                    issues.append(f'{locale}.json: "{key}" refers to missing "{ref}"')

    return issues


def collect_files(targets):
    files = []
    for target in targets:
        path = (ROOT / target) if not Path(target).is_absolute() else Path(target)
        candidates = [path] if path.is_file() else path.rglob('*')
        files += [f for f in candidates if is_checked(f)]
    return sorted(set(files))


def is_checked(file):
    relative = file.resolve().relative_to(ROOT).as_posix()
    return (
        file.is_file()
        and file.suffix in CODE_EXTENSIONS
        and not SKIPPED_DIRS & set(file.parts)
        and not file.name.endswith(SKIPPED_SUFFIXES)
        and not relative.startswith(SKIPPED_PATHS)
    )


def check_code(files, base_keys):
    missing, hardcoded = [], []
    prefixes = build_prefixes(base_keys)

    for file in files:
        location = file.resolve().relative_to(ROOT).as_posix()
        lines = file.read_text(encoding='utf-8', errors='ignore').splitlines()

        for number, line in enumerate(lines, start=1):
            if COMMENT_LINE.match(line):
                continue

            for pattern in (KEY_CALL, FALLBACK_KEY_CALL):
                for key in pattern.findall(line):
                    if not key_exists(key, base_keys, prefixes):
                        missing.append(f'{location}:{number}: "{key}"')

            if file.suffix != '.jsx':
                continue

            for pattern in HARDCODED_PATTERNS:
                for text in pattern.findall(line):
                    hardcoded.append(f'{location}:{number}: "{text.strip()}"')

    return missing, hardcoded


def report(title, issues):
    print(f'\n[{title}] {"OK" if not issues else len(issues)}')
    for issue in issues:
        print(f'  {issue}')


def main():
    locales = load_locales()
    files = collect_files(sys.argv[1:] or DEFAULT_TARGETS)
    missing, hardcoded = check_code(files, normalize(locales[BASE_LOCALE]))
    locale_issues = check_locales(locales)

    print(f'Checked {len(files)} files against {", ".join(locales)} locales')
    report('Locale mismatches', locale_issues)
    report('Missing keys', missing)
    report('Possibly hardcoded', hardcoded)

    sys.exit(1 if locale_issues or missing or hardcoded else 0)


if __name__ == '__main__':
    main()
