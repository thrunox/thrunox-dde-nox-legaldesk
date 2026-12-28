"""Refresh the supplemental admin history from this checkout before building."""
import json, subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def git(*args):
    return subprocess.check_output(['git', '-c', 'safe.directory='+root.as_posix(), *args],cwd=root,encoding='utf8')

rows=[]
for line in git('log','9807b5f..HEAD','--format=%H%x09%ct%x09%an%x09%s').splitlines():
    sha, time, author, subject = line.split('\t',3)
    files=git('diff-tree','--root','-m','--no-commit-id','--name-only','-r',sha).splitlines()
    rows.append(dict(hash=sha,time=int(time),author=author,subject=subject,paths=sorted(set(files))))
payload=json.dumps(rows,ensure_ascii=True,indent=2)
(root/'public/admin/recent.php').write_text("<?php\nreturn json_decode(<<<'HISTORY'\n"+payload+"\nHISTORY,true);\n",encoding='utf8')
