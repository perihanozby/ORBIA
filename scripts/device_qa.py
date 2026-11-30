"""Opt-in physical-device QA helper. Never clears app storage or uninstalls."""
import pathlib
import subprocess
import sys
import xml.etree.ElementTree as ET
import re
sys.stdout.reconfigure(encoding='utf-8')

ADB = r'C:\Android\Sdk\platform-tools\adb.exe'
SERIAL = '9c4341cb'
ROOT = pathlib.Path(__file__).resolve().parent.parent


def adb(*args):
    return subprocess.check_output([ADB, '-s', SERIAL, *args])


def nodes():
    subprocess.check_output([ADB, '-s', SERIAL, 'shell', 'uiautomator', 'dump', '/sdcard/orbia-qa-window.xml'], stderr=subprocess.DEVNULL)
    return ET.fromstring(adb('shell', 'cat', '/sdcard/orbia-qa-window.xml')).iter('node')


action = sys.argv[1]
if action == 'dump':
    for node in nodes():
        attrs = node.attrib
        if attrs.get('text') or attrs.get('content-desc') or attrs.get('class', '').endswith('EditText'):
            print(attrs.get('text', ''), '|', attrs.get('content-desc', ''), '|', attrs.get('class', ''), '|', attrs.get('bounds', ''))
elif action == 'tap':
    wanted = sys.argv[2]
    if '\\u' in wanted:
        wanted = wanted.encode('ascii').decode('unicode_escape')
    available = list(nodes())
    found = [n for n in available if n.get('content-desc') == wanted]
    if not found:
        found = [n for n in available if n.get('text') == wanted]
    if len(found) != 1:
        raise SystemExit(f'Expected one match for {wanted!r}, found {len(found)}')
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', found[0].get('bounds')))
    adb('shell', 'input', 'tap', str((x1+x2)//2), str((y1+y2)//2))
elif action == 'screenshot':
    target = (ROOT / sys.argv[2]).resolve()
    if ROOT not in target.parents or target.suffix != '.png':
        raise SystemExit('Screenshot must be a PNG inside the project')
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(adb('exec-out', 'screencap', '-p'))
    print(target)
else:
    raise SystemExit('Use dump, tap <exact text>, screenshot <relative.png>')
