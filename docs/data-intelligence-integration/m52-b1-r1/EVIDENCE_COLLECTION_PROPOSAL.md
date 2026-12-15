# Minimal evidence collection improvement — candidate only

The old runner used subprocess.run(check=True); a nonzero result raised before integration.log was written. Historical JUnit survives, but the numeric child code/stdout were not retained by that runner. Do not reconstruct them. Original operator and historical evidence remain untouched.

Future continuation runner should run the fixed approved child command with check=False, bounded output capture and explicit timeout. Record its actual integer returncode (negative signal codes retained), sanitized/bounded stdout and stderr, actual JUnit presence/hash, safe case status summary and failure stage/category **before** raising ChildStageFailed. Never convert a nonzero result to success. Timeout/launch failure is a distinct category; returncode is null if no actual child code exists, never invented.

candidate/continuation_protocol.record_child_result is an offline-tested small evidence sink, not an executable subprocess operator. It accepts an already observed numeric code, allowlists only pytest summary/progress lines, clips32KiB per stream and omits arbitrary tracebacks/DSNs/rows/tokens. Actual original JUnit stays byte-identical in its new private attempt location; public receipt contains only SHA/status/case names, not raw failure payloads. Missing/invalid/unsafe JUnit is recorded and must fail the mandatory acceptance gate even if child exit0.

The future actual process reader must bound captured bytes while draining both pipes (not only truncate after an unbounded communicate), enforce timeout, record child termination code when obtainable, and write private0600 attempt artifacts exclusively/atomically before propagating failure. Raw JUnit is excluded from public packets unless separately reviewed/redacted. Evidence I/O failure itself must fail loudly without implying a successful child stage.

Offline tests demonstrate nonzero1 and signal−9 retained before raise, missing JUnit preserving code2, fake actual XML unchanged and hashable, numeric raw rows/secret-like lines omitted. These are **synthetic unit evidence**, not historical child output or a verified real continuation process capture.
