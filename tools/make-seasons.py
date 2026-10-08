#!/usr/bin/env python3
"""Generate the seasonal cover pages from teacher.html (the spring master).

teacher.html is the one page edited by hand; the other three seasons are copies
of it with the cover's video, still and ambience swapped. Re-run this after
changing teacher.html so the seasons do not drift:

    python3 tools/make-seasons.py

A season whose video or ambience has not been delivered yet falls back to its
still image on its own - drop images/<season>.mp4 in and re-run.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASTER = os.path.join(ROOT, "teacher.html")
SEASONS = [
    ("summer", "Summer"),
    ("fall", "Autumn"),
    ("winter", "Winter"),
]

VIDEO_RE = re.compile(
    r'<video class="wl-bg" src="images/spring\.mp4" poster="images/spring_start\.webp"')
STAGE_RE = re.compile(r'background-image: url\("images/spring_start\.webp"\);')
# Whatever the product is called in the master's title. Spelling the name out
# here stopped the script dead when Wonder Story Lab became Story Studio.
TITLE_RE = re.compile(r'<title>([^<]+?) - Teacher</title>')
AMBIENCE_RE = re.compile(
    r'  ambienceTrack = new Audio\("images/spring_ambience\.m4a"\);\n'
    r'  ambienceTrack\.loop = true;\n'
    r'  ambienceTrack\.preload = "auto";\n'
    r'  ambienceTrack\.volume = 0;\n'
    r'  ambienceTrack\.addEventListener\("error", \(\) => '
    r'console\.warn\("Could not load cover ambience\.", ambienceTrack\.error\)\);')

AMBIENCE_TMPL = (
    '  ambienceTrack = new Audio("images/{season}_ambience.m4a");\n'
    '  ambienceTrack.loop = true;\n'
    '  ambienceTrack.preload = "auto";\n'
    '  ambienceTrack.volume = 0;\n'
    '  ambienceTrack.addEventListener("error", () => '
    'console.warn("Could not load cover ambience.", ambienceTrack.error));')

AMBIENCE_NONE = (
    '  /* No {season} ambience yet: the cover runs on BGM alone until\n'
    '     images/{season}_ambience.m4a exists. */\n'
    '  ambienceTrack = null;')

VIDEO_TMPL = '<video class="wl-bg" src="images/{season}.mp4" poster="images/{season}_start.webp"'

VIDEO_NONE = (
    '<!-- images/{season}.mp4 has not been delivered yet, so the element carries\n'
    '             no src and the poster holds the stage on its own. -->\n'
    '        <video class="wl-bg" poster="images/{season}_start.webp"')


def build(season, label, src):
    """Return (html, missing_swaps, has_video, has_ambience) for one season.

    missing_swaps names each swap whose markup was not found in the master, so
    a failed run says which one to update rather than only how many.
    """
    has_video = os.path.exists(os.path.join(ROOT, "images", season + ".mp4"))
    has_amb = os.path.exists(os.path.join(ROOT, "images", season + "_ambience.m4a"))
    missing = []

    video = (VIDEO_TMPL if has_video else VIDEO_NONE).format(season=season)
    out, n = VIDEO_RE.subn(lambda m: video, src)
    if not n:
        missing.append("cover video")

    out, n = STAGE_RE.subn(
        'background-image: url("images/%s_start.webp");' % season, out)
    if not n:
        missing.append("stage still")

    ambience = (AMBIENCE_TMPL if has_amb else AMBIENCE_NONE).format(season=season)
    out, n = AMBIENCE_RE.subn(lambda m: ambience, out)
    if not n:
        missing.append("ambience")

    out, n = TITLE_RE.subn(
        lambda m: "<title>%s - Teacher (%s)</title>" % (m.group(1), label), out)
    if not n:
        missing.append("title")

    return out, missing, has_video, has_amb


def main():
    if not os.path.exists(MASTER):
        sys.exit("teacher.html not found at %s" % MASTER)
    with open(MASTER, encoding="utf-8") as handle:
        src = handle.read()

    for season, label in SEASONS:
        out, missing, has_video, has_amb = build(season, label, src)
        if missing:
            sys.exit(
                "teacher.html no longer matches the markup this script rewrites "
                "(%s not found for %s). Update tools/make-seasons.py to match "
                "the new markup." % (", ".join(missing), season))
        dst = os.path.join(ROOT, "teacher-%s.html" % season)
        with open(dst, "w", encoding="utf-8") as handle:
            handle.write(out)
        print("teacher-%-6s.html   video: %-7s ambience: %s"
              % (season,
                 "ok" if has_video else "MISSING",
                 "ok" if has_amb else "MISSING"))


if __name__ == "__main__":
    main()
