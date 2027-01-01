#!/usr/bin/env python3
"""Genera el listado de secundarios de La Pampa desde el padrón oficial.

Uso:
  python3 scripts/build-schools.py /ruta/al/padron.xlsx

Fuente: Padrón Oficial de Establecimientos Educativos,
https://www.argentina.gob.ar/educacion/evaluacion-e-informacion-educativa/padron-oficial-de-establecimientos-educativos
Actualización del archivo usado: 09/12/2026.
"""

import json
import sys
from pathlib import Path

import openpyxl

SOURCE = "Padrón Oficial de Establecimientos Educativos, actualización 09/12/2026"
PROVINCE = "La Pampa"


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Pasá la ruta del XLSX del padrón oficial.")
    workbook = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)
    sheet = workbook.active
    rows = sheet.iter_rows(values_only=True)
    header = None
    schools = {}
    secondary_columns: list[int] = []
    for row in rows:
        values = list(row)
        if header is None:
            if values and values[0] == "Jurisdicción":
                header = values
                secondary_columns = [index for index, name in enumerate(header) if name == "Secundario"]
            continue
        if values[0] != PROVINCE:
            continue
        if not any(values[index] in (1, "1", True) for index in secondary_columns):
            continue
        name = str(values[8] or "").strip()
        locality = str(values[5] or "").strip()
        cue = str(values[7] or "").strip()
        if not name:
            continue
        key = (name.casefold(), locality.casefold())
        if key in schools:
            continue
        schools[key] = {
            "id": cue or f"{name}-{locality}",
            "name": name,
            "locality": locality,
            "province": "LPA",
        }
    ordered = sorted(schools.values(), key=lambda item: (item["locality"], item["name"]))
    output = {
        "source": SOURCE,
        "province": "LPA",
        "count": len(ordered),
        "schools": ordered,
    }
    target = Path("src/data/schools-lpa.json")
    target.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(ordered)} secundarios de La Pampa en {target}")


if __name__ == "__main__":
    main()
