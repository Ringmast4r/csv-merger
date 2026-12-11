<p align="center">
  <img src="docs/media/hero.webp" width="100%" alt="CSV // Merger: the Ringmast4r top hat turns in front of one long table with a single header, while sheets fly in from both sides, let their own headers fall and land in the table as new rows">
</p>

<p align="center"><b>RINGMAST4R</b>&nbsp;&nbsp;·&nbsp;&nbsp;ONE PYTHON FILE, NOTHING TO INSTALL&nbsp;&nbsp;·&nbsp;&nbsp;6,000,000 ROWS MERGED WITH 14 MB OF MEMORY&nbsp;&nbsp;·&nbsp;&nbsp;RUN ON DECEMBER 11, 2026</p>

<p align="center">
<a href="#-how_big_is_too_big"><img src="https://img.shields.io/badge/Merged_here-6%2C000%2C000_rows-75273E?style=for-the-badge&labelColor=000000" alt="Merged here: 6,000,000 rows"></a>
<a href="#-how_big_is_too_big"><img src="https://img.shields.io/badge/Memory-14_MB_at_most-75273E?style=for-the-badge&labelColor=000000" alt="Memory: 14 MB at most"></a>
<a href="#-quick_start"><img src="https://img.shields.io/badge/Needs-Python_3%2C_nothing_else-000000?style=for-the-badge&labelColor=000000" alt="Needs Python 3 and nothing else"></a>
<a href="#-good_to_know"><img src="https://img.shields.io/badge/Run_on-Windows_10%2C_Ubuntu_24.04-000000?style=for-the-badge&labelColor=000000" alt="Run on Windows 10 and Ubuntu 24.04"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/Code-MIT-000000?style=for-the-badge&labelColor=000000" alt="The code is under the MIT licence"></a>
</p>

<br>

## `> what_is_this`

```text
you@desk:~$ cat csv-merger.txt

  NAME:      CSV // Merger
  TAKES:     a folder of CSV files, or the files you name
  MAKES:     one CSV: the header of the first file once, then every row of every file
  NEEDS:     Python 3 and nothing else. Nothing to install, nothing sent anywhere
  KEEPS:     started from its window or its script, every result in a dated folder of its own
  STATUS:    [ works ] run on Windows 10 and Ubuntu 24.04 on December 11, 2026
```

A report that comes as one file a month, an export that arrives in pieces, a week of wardriving logs, readings from a dozen sensors: sooner or later you want them as one file. CSV // Merger does that and nothing else. It writes the header of the first file once, then every row of every file in order, and it reads one row at a time, so the size of the files does not matter.

It is one Python file that uses only what comes with Python. On Windows a window asks you for the folder. On Linux it is one line in a terminal.

`Windows` `Linux` `macOS` [`Python`](https://www.python.org/) `CSV` `CLI` `Batch` `Bash` `Utility` - many CSV files in, one CSV out, with the header kept once.

<br>

## `> screens`

<p align="center"><img src="docs/media/demo.webp" width="100%" alt="The window of CSV Merger.bat: it asks for a folder, lists the twelve CSV files it found, waits for a Y, merges 1,200,000 rows file by file and says where the result is"></p>

`CSV Merger.bat` on Windows, as it ran on December 11, 2026: what the window showed, played back at the speed it came (18 seconds). The folder holds twelve months of made-up orders, 100,000 rows each. Two things were different from a run by hand: the answers were given by a script a second or two after each question, and the line that opens the result in Explorer was taken out, so that no window popped up. [`tools/readme/record_runs.py`](tools/readme/record_runs.py) says how.

<br>

## `> what_it_does`

<p align="center"><img src="docs/media/tile-one-header.webp" width="100%" alt="One header, every row: the first lines of two monthly files and of the merged file, then a count that finds the header once in 1,200,001 lines"></p>
<p align="center"><img src="docs/media/tile-whole-folder.webp" width="100%" alt="A whole folder at once: with -d it takes all twelve files of a folder in name order and reports each one"></p>
<p align="center"><img src="docs/media/tile-subfolders.webp" width="100%" alt="And the folders inside: with --recursive it finds the twelve files in four quarter folders"></p>
<p align="center"><img src="docs/media/tile-named-files.webp" width="100%" alt="Or name the files yourself: south, north and south again are named, and two files are merged in that order"></p>
<p align="center"><img src="docs/media/tile-windows.webp" width="100%" alt="Windows: a window that asks for the folder, waits for a Y and puts the result in a folder named for the date and the time"></p>
<p align="center"><img src="docs/media/tile-linux.webp" width="100%" alt="Linux: one line in a terminal. convert.sh counts twelve files, asks, merges them and saves the result in a dated folder"></p>
<p align="center"><img src="docs/media/tile-big-files.webp" width="100%" alt="Row by row, so size does not matter: 6,000,000 rows and 344.8 MB went through with 14.2 MB of memory in use at the most"></p>

Every line in these windows was printed in a real run: by the tool, or by `head`, `grep`, `wc`, `ls` and `find` looking at its files. The orders in them are made up.

<br>

## `> quick_start`

You need Python 3. If `python --version` answers, you have it. If not, it is at [python.org/downloads](https://www.python.org/downloads/); on Windows, tick "Add Python to PATH" while it installs.

```bash
git clone https://github.com/Ringmast4r/csv-merger.git
cd csv-merger
```

| Where | What you do | Where the result is |
|:--|:--|:--|
| **Windows** | Double-click `CSV Merger.bat`. Drag the folder with your CSV files into the window, press Enter, answer `Y` | `merge_vault\<date>_<time>\MERGED_ALL.csv`, next to the tool. The folder opens when it is done |
| **Linux, macOS** | `chmod +x convert.sh` once. Then `./convert.sh /path/to/folder` and answer `y` | `merge_vault/<date>_<time>/MERGED_ALL.csv`, next to the tool |
| **Anywhere, by hand** | `python3 csv_merger.py -d /path/to/folder -o merged.csv -v` | The file you name with `-o` |

On Windows, write `python` where this page says `python3`.

```bash
# every CSV in a folder
python3 csv_merger.py -d ./reports -o year.csv -v

# and in the folders inside it
python3 csv_merger.py -d ./reports -o year.csv --recursive -v

# only these files, in this order
python3 csv_merger.py january.csv february.csv march.csv -o q1.csv -v
```

<br>

## `> options`

| Option | What it does |
|:--|:--|
| `one.csv two.csv ...` | Files to merge, in the order you name them. A file named twice is taken once |
| `-d`, `--directory` | A folder. Every `.csv` in it is taken, sorted by name |
| `--recursive` | With `-d`: the folders inside that folder as well |
| `-o`, `--output` | The file to write. Always needed |
| `-v`, `--verbose` | Say what is being done. Without it, a merge that works prints nothing |

`-d` and named files can be given together: the folder's files come first, then the named ones. `convert.sh` takes a folder and, after it, `--recursive`. The Windows window takes a folder and has no other choices.

<br>

## `> architecture`

```mermaid
%%{init: {"theme": "dark", "themeVariables": {"primaryColor": "#1a0c12", "primaryBorderColor": "#e2567f", "lineColor": "#e2567f", "clusterBkg": "#0d0709", "clusterBorder": "#5a2c3c"}}}%%
flowchart LR
    subgraph IN["What goes in"]
        F["a folder<br/>-d"]
        S["the folders inside it<br/>--recursive"]
        N["files you name"]
    end
    subgraph RUN["Two ways to start it without typing options"]
        B["CSV Merger.bat<br/>Windows: asks for a folder"]
        C["convert.sh<br/>Linux, macOS: ./convert.sh folder"]
    end
    M["csv_merger.py<br/>reads a row, writes a row.<br/>Header of the first file only"]
    O["one CSV<br/>the file named with -o"]
    V["merge_vault / date_time /<br/>MERGED_ALL.csv"]
    F --> M
    S --> M
    N --> M
    B -- "-d folder -v" --> M
    C -- "-d folder -v" --> M
    M --> O
    M -- "started by a launcher" --> V
```

1. **The list.** With `-d`, every `.csv` in the folder, sorted by name; with `--recursive` the folders inside it too. Then the files you named. A file that is in the list twice stays in it once.
2. **The header.** The first line of the first file is written to the result. From every later file the first line is read and left out, whatever it says.
3. **The rows.** Every other line is read with Python's `csv` module and written at once, so a comma, a line break or a quotation mark inside a cell arrives as it left. Empty lines are left out. Nothing is sorted and nothing is checked for doubles.
4. **What goes wrong.** A file that is missing, empty or cannot be read is passed over and counted. With `-v` the end of the run says how many files went in, how many rows, and how many files failed.
5. **The launchers.** `CSV Merger.bat` asks for the folder; `convert.sh` takes it on its line. Both count the CSV files, wait for your yes, make a folder named for the date and the time under `merge_vault`, and run the script with that folder's `MERGED_ALL.csv` as the result. Then they open the folder.

<br>

## `> how_big_is_too_big`

We have not found out. The script never holds a file in memory, so what it needs does not grow with what you give it. Measured on December 11, 2026 by [`tools/readme/record_runs.py`](tools/readme/record_runs.py), on made-up orders with seven columns:

| | |
|:--|--:|
| Files | 12, of 500,000 rows each |
| Rows merged | 6,000,000 |
| Size of the result | 344.8 MB |
| Memory in use, at the most | 14.2 MB |
| Time | 63 seconds |

- **The memory is the point.** 14.2 MB is what Python 3.13 held on Windows while it merged 6,000,000 rows. Merging 24,000 rows the same way, it held 14.1 MB.
- **Do not read much into the time.** The PC was drawing this page's pictures and doing other work while it was measured, and an earlier run of the same files took 54 seconds. Take it as an idea of the size: about 100,000 rows a second on a busy desktop.
- **A check on the result.** It is 517 bytes smaller than the twelve files together. That is eleven headers of 47 bytes: the ones that were left out.

<br>

## `> tech_stack --full`

| Layer | What | Version here | What it does |
|:--|:--|:--|:--|
| The tool | [Python](https://www.python.org/), standard library only: `csv`, `argparse`, `pathlib`, `os`, `sys` | 3.13.17 on Windows 10, 3.12.3 on Ubuntu 24.04 | [`csv_merger.py`](csv_merger.py): builds the list of files, reads and writes row by row, counts |
| Windows launcher | Batch, run by `cmd.exe` | Windows 10 (10.0.19045) | [`CSV Merger.bat`](CSV%20Merger.bat): the window that asks, the dated folder, then the script |
| Linux and macOS launcher | Bash | 5.2.21 on Ubuntu 24.04, in WSL 2 | [`convert.sh`](convert.sh): the same in a terminal |
| Where things are kept | Plain files | | The result is a CSV. There is no database, no settings file and no use of the network |
| Pictures | [three.js](https://threejs.org/) r180, [Playwright](https://playwright.dev/python/) 1.60, Pillow 13, NumPy 2.4 | Python 3.13 | [`tools/readme/`](tools/readme): the moving picture, the tiles and the film, all drawn offline from files in this repository |

As far as we can read it, the script uses nothing newer than Python 3.6. It was run here on 3.12 and 3.13 only. There is no web page, no server, no sign-in and nothing to host: those layers do not exist here.

**Files worth opening**

| File | What is in it |
|:--|:--|
| [`csv_merger.py`](csv_merger.py) | The whole tool: one class and two functions |
| [`CSV Merger.bat`](CSV%20Merger.bat) | The Windows window |
| [`convert.sh`](convert.sh) | The Linux and macOS script |
| [`tools/readme/record_runs.py`](tools/readme/record_runs.py) | Makes the sample orders, runs the tool seven ways and writes down every line with its time |
| [`tools/readme/runs.tsv`](tools/readme/runs.tsv), [`runs.json`](tools/readme/runs.json) | What it wrote down on December 11, 2026, and what it measured |

**How it is built and checked.** There is nothing to build: you run the file. The repository has no test suite. What stands in for one is `py -3.13 -B tools/readme/record_runs.py`, which runs the real tool on Windows and, through WSL, on Linux, and stops if a run ends badly. The pictures are then made with `capture_demo.py`, `capture_tiles.py` and `render_hero.py` in the same folder, and the tiles are not made if the row counts in the recording do not agree with each other.

<br>

## `> good_to_know`

Each of these was tried on December 11, 2026, unless it says otherwise.

- **The files should have the same columns in the same order.** Columns are not matched by name. The first file's header is kept, and the rows of the others go under it as they are.
- **Every file is taken to have a header.** A file without one loses its first row.
- **UTF-8 only.** A file in another encoding is given up at the first byte that is not UTF-8. The rows read before that point are already in the result, and the run counts the file as failed. Files that start with a byte order mark are fine.
- **Commas only.** A file that uses semicolons still goes through, but its cells in quotation marks come out with the marks doubled.
- **The result's lines end in CR LF,** whatever the files had. That is what Python's `csv` module writes unless it is told otherwise.
- **A run that passed over a file still ends with status 0.** The status is 1 when there was nothing to merge and, by the code, when the result cannot be written. Read the "Failed files" line.
- **Names of the dated folders.** The Linux script names them to the second: `20261211_004009`. The Windows window names them to the minute and by the 12-hour clock: `20261211_1239` was 12:39 AM. So two merges in the same minute, or twelve hours apart to the minute, get the same folder, and by the script the later one is written over the earlier (read from the script, not tried).
- **`convert.sh` counts only the files at the top of the folder.** With `--recursive` it merges the folders inside as well (it said 1 and merged 3), but a folder whose CSV files are all in subfolders is turned away with "No CSV files found". `python3 csv_merger.py -d folder --recursive` has no such trouble.
- **`.CSV` in capital letters** is found on Windows and not on Linux.
- **Not run on a Mac.** `convert.sh` has a line for macOS, which opens the folder with `open`. Nobody here has tried it.
- **Three older guides** are in the repository: [`START_HERE.txt`](START_HERE.txt), [`HOW_TO_USE.txt`](HOW_TO_USE.txt) and [`QUICKSTART.md`](QUICKSTART.md). They describe a menu ("keep separate or merge") that the window does not have. Where they and this page differ, this page is the one that was checked.
- **Licences.** The tool is under the [MIT licence](LICENSE). The pictures are not: see [`docs/media/LICENSE.txt`](docs/media/LICENSE.txt). three.js and the two typefaces in `tools/readme/vendor` come with their own licences, which are next to them.

<br>

## `> related_projects`

| | |
|:--|:--|
| [**wardriving-converter**](https://github.com/Ringmast4r/wardriving-converter) | Converts wardriving files between formats: WiGLE, Kismet, KML and more |
| [**WiGLE-Vault**](https://github.com/Ringmast4r/WiGLE-Vault) | Downloads all your WiGLE wardriving data in one command |
| [**FLOCK-CSV-EXAMINER**](https://github.com/Ringmast4r/FLOCK-CSV-EXAMINER) | Takes wardriving CSV files and finds Flock Safety cameras in them |

<p align="center"><img src="docs/media/foot.webp" width="100%" alt="CSV // Merger · Ringmast4r · many files in, one file out"></p>
