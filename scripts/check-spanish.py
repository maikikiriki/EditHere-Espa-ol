"""Check Spanish resources without a Qt installation."""
from collections import Counter
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def qt(locale):
    path = ROOT / f"app/translations/edithere_{locale}.ts"
    tree = ET.parse(path)
    for context in tree.findall("context"):
        for message in context.findall("message"):
            key = (context.findtext("name"), message.findtext("source"), message.findtext("comment"))
            translation = message.find("translation")
            if translation is None or translation.get("type"):
                raise ValueError(f"{path}: {key}")
            yield key, translation.text


def react(locale):
    path = ROOT / f"frontend/src/i18n/{locale}.ts"
    return json.loads(path.read_text(encoding="utf-8").split("messages = ")[1].split(" satisfies")[0])


def check(name, reference, translated):
    if reference.keys() != translated.keys():
        raise ValueError(f"{name}: {reference.keys() ^ translated.keys()}")
    pattern = r'\*\.\w+|(?:Ctrl|Alt|Shift)\+\w+|%L?\d+|%n|\{\w+\}|https?://[^"<>\s]+|</?[a-zA-Z]+(?: [^>]*)?>|\n'
    for key, source in reference.items():
        target = translated[key]
        if not target or not target.strip() or Counter(re.findall(pattern, source)) != Counter(re.findall(pattern, target.replace('Ctrl + rueda', 'Ctrl+scroll'))):
            raise ValueError(f"{name}: {key} {source!r} -> {target!r}")
    print(f"{name}: {len(reference)}")


check("Qt", dict(qt("en")), dict(qt("es_ES")))
check("React", react("en"), react("es_ES"))
