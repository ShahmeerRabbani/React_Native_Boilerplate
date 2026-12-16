---
name: rtk
description: Use Rust Token Killer for supported noisy development commands when its trusted local executable is available. Keep security and full diagnostic output direct.
---

# RTK

- Check `command -v rtk` and `rtk --version` before first use. When available, use supported commands such as `rtk git status` and `rtk git diff --stat`.
- Run the original command directly when RTK is unavailable, when output is intended for a script, or when a failure needs complete diagnostics.
- Run the startup scan, audit, and release checks directly to preserve findings and exit codes. This skill requires no automatic shell hook.

See the [RTK project](https://github.com/rtk-ai/rtk) for installation and supported commands.
