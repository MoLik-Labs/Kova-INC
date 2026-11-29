#!/usr/bin/env python3
"""Exercise fail-closed startup against a disposable real native database."""
import hashlib
import os
from pathlib import Path
import subprocess
import tempfile

binary = Path('./alist').resolve()
env = os.environ.copy()
env.pop('ALIST_JWT_SECRET', None)
env['ALIST_ADMIN_PASSWORD'] = 'DisposableTestPassword!123'

def run(data):
    return subprocess.run([str(binary), 'admin', 'set', 'DisposableTestPassword!123', '--data', str(data)],
                          env=env, capture_output=True, text=True, timeout=30)

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

with tempfile.TemporaryDirectory(prefix='kova-config-test-') as tmp:
    data = Path(tmp) / 'data'
    first = run(data)
    assert first.returncode == 0, first.stderr
    config, db = data / 'config.json', data / 'data.db'
    original = config.read_bytes()
    before = digest(db)
    config.write_text('{broken', encoding='utf8')
    invalid = run(data)
    assert invalid.returncode != 0 and 'Cannot safely load' in invalid.stderr
    assert config.read_text() == '{broken' and digest(db) == before
    config.unlink()
    missing = run(data)
    assert missing.returncode != 0 and 'Cannot safely load' in missing.stderr
    assert not config.exists() and digest(db) == before
    config.write_bytes(original)
    recovered = run(data)
    assert recovered.returncode == 0, recovered.stderr
print('Native startup rejects lost/corrupt config and recovers with the original config')
