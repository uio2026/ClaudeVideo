"""Download the NASA colour maps and Alexander Holm's sampled grand piano."""

import concurrent.futures
import os
import shutil
import tarfile
import urllib.request
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)
root = Path("assets")
root.mkdir(exist_ok=True)
base = "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/"
resources = {
    "day.jpg": base + "bmng/bmng-topography-bathymetry/july/world.topo.bathy.200407.3x5400x2700.jpg",
    "night.jpg": base + "imagerecords/144000/144898/BlackMarble_2016_3km.jpg",
    "piano.tar.bz2": "https://archive.org/download/SalamanderGrandPianoV3/SalamanderGrandPianoV3_44.1khz16bit.tar.bz2",
}


def download(name):
    target = root / name
    if target.exists():
        return
    print("Fetching", name, flush=True)
    temp = target.with_suffix(".part")
    with urllib.request.urlopen(resources[name], timeout=100) as src, temp.open("wb") as out:
        shutil.copyfileobj(src, out, 1024 * 256)
        if src.getheader("Content-Length"):
            assert out.tell() == int(src.getheader("Content-Length"))
    temp.replace(target)
    print(target, target.stat().st_size, flush=True)


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        list(pool.map(download, resources))
    inst = root / "piano"
    inst.mkdir(exist_ok=True)
    if len(list(inst.glob("*.wav"))) == 641:
        print("641 piano samples already installed")
        raise SystemExit
    with tarfile.open(root / "piano.tar.bz2") as tar:
        for m in tar:
            file = inst / Path(m.name).name
            if m.isfile() and file.suffix.lower() in [".wav", ".sfz", ".txt"] and not file.exists():
                temp = file.with_suffix(".part")
                with temp.open("wb") as out:
                    shutil.copyfileobj(tar.extractfile(m), out)
                temp.replace(file)
    print(len(list(inst.glob("*.wav"))), "samples")
