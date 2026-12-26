"""Reproduce reviewed archive additions from their original Downloads PDFs."""

import argparse
import hashlib
import json
import logging
import subprocess
from io import BytesIO
from pathlib import Path

from pypdf import PdfReader, PdfWriter, Transformation

ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = Path.home() / "Downloads"
OUT = ROOT / "public/reports"
logging.getLogger("pypdf").setLevel(logging.ERROR)

COPIES = {
    "nov-2026-lung-infection-reports.pdf": "2026-november-lung-infection-reports.pdf",
    "myeloma-review-30oct-2026.pdf": "2026-october-31-myeloma-final-report.pdf",
    "myelomareview-nov29-2026.pdf": "2026-november-28-myeloma-interim-report.pdf",
    "vipan garg myeloma report May 2026.pdf": "2026-may-myeloma-final-report.pdf",
    "349fb33c-0c27-41f1-9c49-233ef8e8ff3a.pdf": "2026-august-myeloma-final-report.pdf",
    "Papa EHR/Mr Vipin Kumar Garg (1).pdf": "2024-december-23-nephrology-labs.pdf",
    "Papa EHR/Mr Vipin Kumar Garg (2).pdf": "2025-january-23-nephrology-labs.pdf",
    "Papa EHR/WhatsApp Document.pdf": "2025-march-03-max-labs.pdf",
    "Papa EHR/Vipin Kumar Garg (1).pdf": "2025-march-31-nephrology-labs.pdf",
    "Papa EHR/Mr. Vipin Kumar Garg.pdf": "2025-april-08-renal-labs.pdf",
    "Papa EHR/Mr. Vipin Kumar Garg (1).pdf": "2025-april-29-max-labs.pdf",
    "Reading & Research/WhatsApp Report May 21 2025.pdf": "2025-may-21-kidney-function.pdf",
    "Health Records/20 Aug Lalpath Report.pdf": "2025-august-20-liver-function.pdf",
    "IBKR Papa Account/Mr VIPIN KUMAR GARG.pdf": "2025-august-27-kidney-urine-screening.pdf",
    "IBKR Papa Account/Mr VIPIN KUMAR GARG (1).pdf": "2025-august-27-iron-ferritin.pdf",
    "IBKR Papa Account/1Mr VIPIN KUMAR GARG ANTI 1.pdf": "2025-august-29-anti-hbs.pdf",
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def record(source, target, transformation):
    path = OUT / target
    return {"source": source, "sourceSha256": digest(DOWNLOADS / source),
            "file": f"/reports/{target}", "sha256": digest(path),
            "pages": len(PdfReader(path).pages), "transformation": transformation}


def select_pages(source, target, indices):
    reader, writer = PdfReader(DOWNLOADS / source), PdfWriter()
    for index in indices:
        writer.add_page(reader.pages[index])
    writer.write(OUT / target)
    return record(source, target, {"sourcePages": [index + 1 for index in indices]})


def paginate_july():
    source = "444713279_Report_F_SL_2026-08-01T160203_report.pdf"
    target = "2026-july-myeloma-final-report.pdf"
    reader, writer = PdfReader(DOWNLOADS / source), PdfWriter()
    assert len(reader.pages) == 1
    original = reader.pages[0]
    assert tuple(float(x) for x in original.mediabox) == (0, 0, 375, 6681)
    # This iOS export stacks 13 report sheets at a fixed 512.5598-point pitch.
    # Boundaries fall in the blank gutters, preserving all printed content.
    boundaries = [6681] + [6162.459 - 512.5598 * i for i in range(12)] + [0]
    for top, bottom in zip(boundaries, boundaries[1:]):
        page = writer.add_blank_page(375, top - bottom)
        page.merge_transformed_page(original, Transformation().translate(0, -bottom))
        page.scale_by(595.28 / 375)
    writer.write(OUT / target)
    extracted = subprocess.check_output(["pdftotext", "-layout", str(OUT / target), "-"], text=True)
    original_text = subprocess.check_output(["pdftotext", "-layout", str(DOWNLOADS / source), "-"], text=True)
    normalize = lambda text: "".join(text.split())
    assert normalize(extracted) == normalize(original_text), "Pagination must preserve all report text"
    return record(source, target, {"operation": "13 lossless page crops at blank gutters"})


def prepare_legacy_assets():
    records = []
    for source, target in COPIES.items():
        (OUT / target).write_bytes((DOWNLOADS / source).read_bytes())
        records.append(record(source, target, "byte-identical copy"))
    records.append(paginate_july())
    records.append(select_pages("PGI Reports_merged.pdf", "2026-june-pgi-reports.pdf", range(30, 67)))
    records.append(select_pages("discharge-summary_organized.pdf", "2026-july-pgi-discharge-original.pdf", range(3)))
    return records


def prepare_folder_asset(asset):
    # Only use already reviewed input hashes and page selections. Never import the directory wholesale.
    source = DOWNLOADS / asset["source"]
    if digest(source) != asset["sourceSha256"]:
        raise ValueError(f"Source changed, review required: {source.name}")
    selection = asset["transformation"]
    if selection == "byte-identical copy":
        data = source.read_bytes()
    else:
        reader, writer = PdfReader(source), PdfWriter()
        for page in selection["sourcePages"]:
            writer.add_page(reader.pages[page - 1])
        buffer = BytesIO()
        writer.write(buffer)
        data = buffer.getvalue()
    if hashlib.sha256(data).hexdigest() != asset["sha256"]:
        raise ValueError(f"Output differs from reviewed file: {asset['file']}")
    target = OUT / Path(asset["file"]).name
    if not target.exists():
        target.write_bytes(data)
    elif digest(target) != asset["sha256"]:
        raise ValueError(f"Refusing to overwrite a different PDF: {target.name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--iphone-only", action="store_true", help="Reproduce only the reviewed iPhone folder import")
    args = parser.parse_args()
    manifest = ROOT / "testing/report-sources.json"
    reviewed = [item for item in json.loads(manifest.read_text()) if item["source"].startswith("iPhone Downloads/")]
    for item in reviewed:
        prepare_folder_asset(item)
    print(f"Verified {len(reviewed)} reviewed folder assets")
    if not args.iphone_only:
        records = prepare_legacy_assets() + reviewed
        manifest.write_text(json.dumps(records, indent=2) + "\n")
        print(f"Prepared and recorded {len(records)} reviewed report assets")
