"""Extrai sinais públicos para comparar a gestão por fase com o cronograma local."""
import json
from benchmark import extract
from importlib.metadata import version
from datetime import datetime, timezone

url = "https://qualitymanager.com.br/apqp/"
probes = [("h2", "Painéis de controle por fase"), ("h3", "FMEA"),
          ("h3", "Formulários personalizados"), ("h3", "Acompanhamento em tempo real")]
if __name__ == "__main__":
    source = extract("QualityManager", "apqp.html", url, probes, None)
    print(json.dumps({"data": datetime.now(timezone.utc).isoformat(),
                      "scrapling": version("scrapling"), "fonte": source},
                     indent=2, ensure_ascii=False))
