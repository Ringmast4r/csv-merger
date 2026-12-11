"""Runs the real tool on made-up orders and writes down what it printed, with the time of every line.

  py -3.13 -B record_runs.py                                 a few minutes; writes runs.tsv and runs.json next to this file
  py -3.13 -B record_runs.py --rows 2000 --big-rows 5000     a quick try with small files

The film and the tiles of the README show these lines and nothing else (capture_demo.py, capture_tiles.py).

Everything happens in a folder of its own, csv-merger-demo, which is deleted at the end. It is made in the Public folder on
Windows and in /tmp on Linux, so that the paths the tool prints carry nobody's name:

  merge      python csv_merger.py -d orders -o merged.csv -v              12 monthly files
  look       head, grep -c and wc -l on the files                         needs bash (on Windows: the one that comes with Git)
  recursive  ls, then python csv_merger.py -d by_quarter ... --recursive  the same months as small files in four folders
  files      python csv_merger.py south.csv north.csv south.csv           files named one by one, one of them twice
  big        python csv_merger.py -d big -o big.csv -v                    12 large files; timed, and the most memory it held is read
  window     CSV Merger.bat                                               Windows only. Its questions are answered through a pipe
  linux      ./convert.sh orders, then find merge_vault                   in Linux, in a terminal of its own (on Windows: inside WSL)

Three things differ from what you get when you run the tool by hand, and only these:
  - The copies of CSV Merger.bat and convert.sh that are run have the lines taken out that open the output folder in the
    file manager, so no window pops up while this records.
  - CSV Merger.bat gets its answers through a pipe. Windows then does not show what was typed, so the answers are written
    into the recording where they were given. The answers are given a second or so after each question appears.
  - The command lines are shown with `python` where the full path of the Python program was used.

In runs.tsv every row is: part, seconds since that command was started, line. Inside a line, \\x01 and \\x02 stand around what was
typed, \\x03 at the end means the line is still waiting for an answer, \\x04 at the start means it replaces that waiting
line, \\x05 at the start marks a command line, and a line that is only \\x0c means the screen was cleared.
"""
import argparse
import calendar
import codecs
import csv
import json
import os
import platform
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
STORES = ["Harbor Row", "Mill Street", "North Gate", "Old Quarry", "Pier Nine", "Station Road"]
ITEMS = [("lantern", 1850), ("rope, 10 m", 725), ("canvas tarp", 3200), ("tin cup", 340), ("compass", 1290),
         ("wool blanket", 4100), ("enamel pot", 1575), ("field notebook", 460)]
HEADER = ["order_id", "date", "store", "item", "qty", "unit_price", "total"]
YEAR = 2026


def money(cents):
    return f"{cents // 100}.{cents % 100:02d}"


def orders(file, month, rows, first_id, stores=STORES):
    """One month of made-up orders. Nothing in it is anybody's: six shop names, eight things, numbers from a formula."""
    days = calendar.monthrange(YEAR, month)[1]
    with open(file, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(HEADER)
        w.writerows((first_id + r, f"{YEAR}-{month:02d}-{1 + r * days // rows:02d}", stores[(r * 7 + month) % len(stores)],
                     ITEMS[(r * 5 + r // 11) % 8][0], 1 + (r * 3 + r // 7) % 6, money(ITEMS[(r * 5 + r // 11) % 8][1]),
                     money(ITEMS[(r * 5 + r // 11) % 8][1] * (1 + (r * 3 + r // 7) % 6))) for r in range(rows))


def sample(work, rows, small, big=0):
    (work / "orders").mkdir()
    (work / "big").mkdir()
    for m in range(1, 13):
        orders(work / "orders" / f"orders_{YEAR}-{m:02d}.csv", m, rows, m * 10_000_000)
        if big:
            orders(work / "big" / f"orders_{YEAR}-{m:02d}.csv", m, big, m * 10_000_000)
        q = work / "by_quarter" / f"q{(m + 2) // 3}"
        q.mkdir(parents=True, exist_ok=True)
        orders(q / f"orders_{YEAR}-{m:02d}.csv", m, small, m * 10_000_000)
    orders(work / "north.csv", 6, 400, 1, STORES[:3])
    orders(work / "south.csv", 6, 250, 5001, STORES[3:])


def stage(work, lf=False):
    """Copies of the three programs. The two launchers lose the lines that open the output folder."""
    eol = (lambda b: b.replace(b"\r\n", b"\n")) if lf else (lambda b: b)
    (work / "csv_merger.py").write_bytes(eol((REPO / "csv_merger.py").read_bytes()))
    bat = (REPO / "CSV Merger.bat").read_bytes().splitlines(keepends=True)
    kept = [l for l in bat if not l.startswith(b'start "" "%OUTPUT_FOLDER%"')]
    assert len(kept) == len(bat) - 1, "CSV Merger.bat no longer has the one line that opens the folder"
    (work / "CSV Merger.bat").write_bytes(b"".join(kept))
    sh = eol((REPO / "convert.sh").read_bytes()).splitlines(keepends=True)
    a = next(i for i, l in enumerate(sh) if l.startswith(b"# Open folder (platform specific)"))
    b = next(i for i, l in enumerate(sh) if l.startswith(b'echo "Done!"'))
    (work / "convert.sh").write_bytes(b"".join(sh[:a] + sh[b:]))
    os.chmod(work / "convert.sh", 0o755)


def workdir():
    """A new folder with a plain name. The tool prints the full path of what it writes, and the pictures show it."""
    work = Path(os.environ["PUBLIC"] if sys.platform == "win32" else tempfile.gettempdir()) / "csv-merger-demo"
    work.mkdir()                                            # stops here if an earlier run left one behind: look, then delete it
    return work


class Recording:
    def __init__(self):
        self.rows = []

    def follow(self, part, read, write, answers=(), echo=False, shown=None):
        """Writes down every line a program prints, with the time it was finished. Answers a question when it appears."""
        t0, line, answers, drop = time.perf_counter(), "", list(answers), False
        now = lambda: round(time.perf_counter() - t0, 3)
        if shown:
            self.rows.append((part, 0.0, "\x05" + shown))
        dec = codecs.getincrementaldecoder("utf-8")("replace")
        while chunk := read():
            for ch in dec.decode(chunk):
                if drop:                                    # a terminal repeats what was typed: already written down
                    drop = ch != "\n"
                elif ch == "\n":
                    self.rows.append((part, now(), line.rstrip("\r")))
                    line = ""
                elif ch == "\x0c":
                    self.rows.append((part, now(), "\x0c"))
                    line = ""
                else:
                    line += ch
                    if answers and line.endswith(answers[0][0]):
                        _, reply, wait = answers.pop(0)
                        self.rows.append((part, now(), line + "\x03"))
                        time.sleep(wait)
                        write((reply + "\n").encode())
                        self.rows.append((part, now(), "\x04" + line + "\x01" + reply + "\x02"))
                        line, drop = "", echo
        if line:
            self.rows.append((part, now(), line))
        return now()

    def run(self, part, shown, argv, cwd, answers=(), env=None):
        """A program with pipes. Returns the seconds it ran and the most memory it held."""
        p = subprocess.Popen(argv, cwd=cwd, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, bufsize=0)
        errors = []
        threading.Thread(target=lambda: errors.append(p.stderr.read()), daemon=True).start()
        took = self.follow(part, lambda: os.read(p.stdout.fileno(), 4096), lambda b: (p.stdin.write(b), p.stdin.flush()), answers, shown=shown)
        code, peak = p.wait(), peak_memory(p)
        if code:
            sys.exit(f"{part}: ended with status {code}\n{(errors or [b''])[0].decode(errors='replace')[-800:]}")
        return took, peak

    def run_in_terminal(self, part, shown, argv, cwd, answers=()):
        """A program in a terminal of its own (Linux), so it asks its questions and prints its colours as it does for a person."""
        import pty
        pid, fd = pty.fork()
        if pid == 0:
            os.chdir(cwd)
            os.environ["TERM"] = "xterm-256color"
            os.execvp(argv[0], argv)

        def read():
            try:
                return os.read(fd, 4096)
            except OSError:
                return b""
        self.follow(part, read, lambda b: os.write(fd, b), answers, echo=True, shown=shown)
        if os.waitpid(pid, 0)[1]:
            sys.exit(f"{part}: did not end well")


def peak_memory(p):
    if sys.platform == "win32":
        import ctypes
        from ctypes import wintypes

        class Counters(ctypes.Structure):
            _fields_ = [("cb", wintypes.DWORD), ("faults", wintypes.DWORD)] + [(n, ctypes.c_size_t) for n in
                        ("peak", "now", "a", "b", "c", "d", "pagefile", "peak_pagefile")]
        c = Counters()
        c.cb = ctypes.sizeof(c)
        ctypes.windll.kernel32.K32GetProcessMemoryInfo(wintypes.HANDLE(int(p._handle)), ctypes.byref(c), c.cb)
        return c.peak
    import resource
    return resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss * 1024


def linux_part(rows):
    """convert.sh in a real terminal, then a look into merge_vault. Prints its recording as JSON."""
    rec, work = Recording(), workdir()
    try:
        stage(work, lf=True)                                # a Windows checkout has CRLF line ends; git gives Linux LF
        sample(work, rows, 10)
        rec.run_in_terminal("linux", "./convert.sh orders", ["bash", "./convert.sh", "orders"], work, [("Continue with merge? (Y/N): ", "y", 1.0)])
        rec.run_in_terminal("linux", "find merge_vault -type f", ["find", "merge_vault", "-type", "f"], work)
        merged = next((work / "merge_vault").rglob("MERGED_ALL.csv"))
        rec.run_in_terminal("linux", "wc -l < merge_vault/*/MERGED_ALL.csv", ["bash", "-c", f"wc -l < '{merged}'"], work)
    finally:
        shutil.rmtree(work, ignore_errors=True)
    os_name = next((l.split("=", 1)[1].strip().strip('"') for l in open("/etc/os-release") if l.startswith("PRETTY_NAME=")), platform.system())
    print(json.dumps({"rows": rec.rows, "linux": os_name, "linux_python": platform.python_version(),
                      "linux_wsl": "microsoft" in platform.release().lower()}))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--rows", type=int, default=100_000, help="rows in each of the 12 monthly files")
    ap.add_argument("--big-rows", type=int, default=500_000, help="rows in each of the 12 large files")
    ap.add_argument("--linux-part", action="store_true", help=argparse.SUPPRESS)
    a = ap.parse_args()
    if a.linux_part:
        return linux_part(a.rows)
    rec, work, win = Recording(), workdir(), sys.platform == "win32"
    facts = {"date": date.today().isoformat(), "files": 12, "rows_each": a.rows, "big_rows_each": a.big_rows, "python": platform.python_version(),
             "system": f"{platform.system()} {platform.release()}"}
    py, env = [sys.executable, "-u"], dict(os.environ, PYTHONUNBUFFERED="1", PATH=str(Path(sys.executable).parent) + os.pathsep + os.environ["PATH"])
    try:
        stage(work)
        t = time.perf_counter()
        sample(work, a.rows, 1500, a.big_rows)
        print(f"made the sample in {time.perf_counter() - t:.1f} s", flush=True)

        rec.run("merge", "python csv_merger.py -d orders -o merged.csv -v", py + ["csv_merger.py", "-d", "orders", "-o", "merged.csv", "-v"], work)
        bash = shutil.which("bash")
        if win:                                             # not the bash.exe in System32, which starts WSL
            bash = next((str(d / "bin" / "bash.exe") for d in Path(shutil.which("git") or ".").resolve().parents if (d / "bin" / "bash.exe").exists()), None)
        if bash:
            for line in ("head -3 orders/orders_2026-01.csv", "head -3 orders/orders_2026-02.csv", "head -3 merged.csv",
                         "grep -c '^order_id,' merged.csv", "wc -l < merged.csv"):
                rec.run("look", line, [bash, "-c", line], work)
        if bash:
            rec.run("recursive", "ls by_quarter/*/*.csv", [bash, "-c", "ls by_quarter/*/*.csv"], work)
        rec.run("recursive", "python csv_merger.py -d by_quarter -o year.csv --recursive -v", py + ["csv_merger.py", "-d", "by_quarter", "-o", "year.csv", "--recursive", "-v"], work)
        rec.run("files", "python csv_merger.py south.csv north.csv south.csv -o both.csv -v", py + ["csv_merger.py", "south.csv", "north.csv", "south.csv", "-o", "both.csv", "-v"], work)
        took, peak = rec.run("big", "python csv_merger.py -d big -o big.csv -v", py + ["csv_merger.py", "-d", "big", "-o", "big.csv", "-v"], work)
        facts.update(big_bytes_in=sum(f.stat().st_size for f in (work / "big").iterdir()), big_bytes_out=(work / "big.csv").stat().st_size,
                     big_seconds=took, big_peak_memory=peak)
        print(f"big: {took:.1f} s, {peak / 2**20:.1f} MB at most", flush=True)
        if win:
            rec.run("window", "CSV Merger.bat", 'cmd /d /s /c "".\\CSV Merger.bat""', work, env=env,
                    answers=[("Folder path: ", "orders", 1.5), ("Continue with merge? (Y/N): ", "Y", 1.2), ("Enter choice (1-2): ", "2", 2.0)])
            vault = sorted(p.relative_to(work).as_posix() for p in (work / "merge_vault").rglob("*") if p.is_file())
            facts["window_vault"] = vault
            me = str(Path(__file__).resolve())
            inside = subprocess.run(["wsl", "-e", "python3", "-B", f"/mnt/{me[0].lower()}{me[2:].replace(chr(92), '/')}", "--linux-part", "--rows", "1500"],
                                    capture_output=True) if shutil.which("wsl") else None
            if inside and inside.returncode == 0:
                got = json.loads(inside.stdout.decode("utf-8"))
                rec.rows += [tuple(r) for r in got.pop("rows")]
                facts.update(got)
            elif inside:
                print("the Linux part did not run:", inside.stderr.decode(errors="replace")[-400:], flush=True)
        else:
            rec.run_in_terminal("linux", "./convert.sh orders", ["bash", "./convert.sh", "orders"], work, [("Continue with merge? (Y/N): ", "y", 1.0)])
            rec.run_in_terminal("linux", "find merge_vault -type f", ["find", "merge_vault", "-type", "f"], work)
            facts.update(linux=platform.platform(), linux_python=platform.python_version())
    finally:
        shutil.rmtree(work, ignore_errors=True)
    for part, _, line in rec.rows:
        assert "\t" not in line and str(Path.home()) not in line, f"{part}: a line that must not be kept: {line[:80]}"
    (HERE / "runs.tsv").write_text("".join(f"{p}\t{t:.3f}\t{l}\n" for p, t, l in rec.rows), encoding="utf-8", newline="\n")
    (HERE / "runs.json").write_text(json.dumps(facts, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"runs.tsv: {len(rec.rows)} lines in {len({r[0] for r in rec.rows})} parts", flush=True)


if __name__ == "__main__":
    main()
