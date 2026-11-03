# Local practice runtime notices

Pinned npm distribution: pyodide 0.29.3, MPL-2.0.
Upstream source: https://github.com/pyodide/pyodide/tree/0.29.3
See PYODIDE-LICENSE.txt; core assets are copied unmodified from the npm package.

Observed runtime: CPython 3.13.2. See CPYTHON-LICENSE.txt (PSF and included notices).
Source and licensing: https://github.com/python/cpython/tree/v3.13.2

Package-manager dependencies (not imported by the browser practice UI):
ws 8.22.0 (MIT), @types/emscripten 1.41.6 (MIT); exact resolutions/integrities in frontend/package-lock.json.
Runtime includes upstream WebAssembly/Emscripten components and their applicable notices;
these files do not claim that all bundled components have a single license.

No micropip/package installation from practice code is supported. No CDN fallback.
This is local practice software, not a certified production execution sandbox.
