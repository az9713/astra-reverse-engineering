import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

for scene in ["koi", "venice", "thread", "savanna", "portrait", ""]:
    subprocess.run(["node", "build.mjs", scene], check=True)
subprocess.run([sys.executable, "build.py"], cwd="guide-source", check=True)
root = Path("docs")
with ZipFile("Five-Studies.zip", "w", ZIP_DEFLATED) as archive:
    for file in sorted(root.rglob("*")):
        if file.suffix in {".html", ".jpg"}:
            archive.write(file, file.relative_to(root))
