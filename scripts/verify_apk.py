"""Read-only Android APK/AAB native checks; no device connection or installation."""
import json
import struct
import sys
import zipfile

def verify(path):
    failures = []
    libraries = []
    with zipfile.ZipFile(path) as apk:
        names = apk.namelist()
        prefix = 'base/' if 'BundleConfig.pb' in names else ''
        bundled = prefix + 'assets/index.android.bundle' in names
        if not bundled:
            failures.append('Missing embedded JavaScript bundle')
        for name in names:
            if not name.startswith(prefix + 'lib/') or not name.endswith('.so'):
                continue
            data = apk.read(name)
            if len(data) < 64 or data[:4] != b'\x7fELF' or data[4] not in (1,2):
                failures.append(f'Unsupported ELF class: {name}')
                continue
            endian = '<' if data[5] == 1 else '>'
            is64 = data[4] == 2
            phoff = struct.unpack_from(endian + ('Q' if is64 else 'I'), data, 32 if is64 else 28)[0]
            size, count = struct.unpack_from(endian + 'HH', data, 54 if is64 else 42)
            if size < (56 if is64 else 32) or phoff + size * count > len(data):
                failures.append(f'Truncated ELF program headers: {name}')
                continue
            alignments = []
            relro_ends = []
            loads = []
            relros = []
            for index in range(count):
                fields = struct.unpack_from(endian + ('IIQQQQQQ' if is64 else 'IIIIIIII'), data, phoff + index * size)
                if is64:
                    kind, flags, _, address, _, _, memory_size, alignment = fields
                else:
                    kind, _, address, _, _, memory_size, flags, alignment = fields
                if kind == 1:
                    loads.append((address, address + memory_size, flags))
                    alignments.append(alignment)
                    if alignment < (16384 if is64 else 4096):
                        failures.append(f'Insufficient LOAD alignment: {name}')
                if kind == 0x6474E552:
                    relro_ends.append(address + memory_size)
                    relros.append((address, address + memory_size))
            for start, end in relros:
                # Android also accepts a nonaligned RELRO that occupies the
                # entire remainder of its containing writable LOAD segment.
                # https://developer.android.com/guide/practices/page-sizes
                containing = [load for load in loads if load[2] & 2 and load[0] <= start < load[1] and end <= load[1]]
                if is64 and end % 16384 and not any(load[1] == end for load in containing):
                    failures.append(f'RELRO shares a trailing 16 KB page with writable data: {name}')
            libraries.append({'name': name, 'bits': 64 if is64 else 32, 'loadAlignments': alignments, 'relroEnds': relro_ends})
        if not libraries:
            failures.append('No native libraries found')
    result = {'embeddedJavaScript': bundled, 'nativeLibraries': libraries, 'failures': failures}
    print(json.dumps(result, indent=2))
    return 1 if failures else 0

if __name__ == '__main__':
    sys.exit(verify(sys.argv[1]))
