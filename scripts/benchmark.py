"""Reproduza com Python, scrapling==0.5.1 e pdftotext (Poppler). Saída JSON em stdout."""
import hashlib
import html
import json
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone
from importlib.metadata import version
from pathlib import Path
from scrapling.parser import Selector

SOURCES = [
    ("SPI", "spi.html", "https://sp-i.org/webapps/apqp.html",
     [("#printBtn", "Print / PDF"), ("h2", "Gate Review Questions")]),
    ("OpenQMS", "openqms.md", "https://raw.githubusercontent.com/Open-Industry-System/OpenQMS/main/docs/en/modules/planning.md",
     [("p", "Deliverable check"), ("p", "Gate History")]),
    ("SupplyOn", "supply.pdf", "https://supportcenter.supplyon.com/system/files/content-public/document/15_project-management_tg_v1.0_en_s_r2019_vfinal.pdf",
     [("p", "sets due dates for elements"), ("p", "using status reports")]),
]

def extract(name, filename, url, probes, cache):
    raw = (cache / filename).read_bytes() if cache else urllib.request.urlopen(url, timeout=25).read()
    if filename.endswith(".html"):
        markup = raw.decode("utf-8-sig")
    else:
        if filename.endswith(".pdf"):
            data = subprocess.run(["pdftotext", "-layout", "-", "-"], input=raw,
                                  capture_output=True, check=True).stdout.decode()
        else:
            data = raw.decode("utf-8")
        markup = "<article>" + "".join("<p>" + html.escape(line) + "</p>" for line in data.splitlines()) + "</article>"
    doc = Selector(markup, url=url)
    hits = []
    for selector, term in probes:
        matches = [node for node in doc.css(selector) if term in node.get_all_text()]
        if not matches:
            raise ValueError(f"{name}: fonte mudou, revisar {term!r}")
        hits.append(dict(selector=selector, trecho=term, elementos_encontrados=len(matches)))
    return dict(projeto=name, url=url, sha256=hashlib.sha256(raw).hexdigest(), evidencias=hits)

if __name__ == "__main__":
    cache = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    print(json.dumps(dict(data=datetime.now(timezone.utc).date().isoformat(), scrapling=version("scrapling"),
                          fontes=[extract(*s, cache) for s in SOURCES]), ensure_ascii=False, indent=2))
