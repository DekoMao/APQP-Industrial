"""Scrapling no HTML público ou na amostra textual documentada da mesma página."""
import argparse
import hashlib
import html
import json
from pathlib import Path
from importlib.metadata import version
from datetime import datetime, timezone
from scrapling.parser import Selector
from benchmark import extract

url = "https://qualitymanager.com.br/apqp/"
terms = ["por fase do APQP", "Formulários personalizados", "Acompanhamento em tempo real", "FMEA"]
parser = argparse.ArgumentParser()
parser.add_argument("--amostra", type=Path)
if __name__ == "__main__":
    args = parser.parse_args()
    if args.amostra:
        raw = args.amostra.read_bytes()
        snapshot = json.loads(raw)
        markup = "".join(f'<p data-line="{int(line)}">{html.escape(title)}</p>'
                         for line, title in snapshot["linhas"])
        doc = Selector(markup, url=url)
        hits = []
        for term in terms:
            lines = [node.attrib["data-line"] for node in doc.css("p[data-line]")
                     if term in node.get_all_text()]
            if not lines:
                raise ValueError(f"Marcador ausente: {term}")
            hits.append({"marcador": term, "linhas": lines})
        source = {"url": url, "tipo": "amostra textual pública normalizada",
                  "sha256_amostra": hashlib.sha256(raw).hexdigest(), "evidencias": hits}
    else:
        source = extract("QualityManager", "apqp.html", url,
                         [("h2,h3", term) for term in terms], None)
    print(json.dumps({"data": datetime.now(timezone.utc).isoformat(),
                      "scrapling": version("scrapling"), "fonte": source},
                     indent=2, ensure_ascii=False))
