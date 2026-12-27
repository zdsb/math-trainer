"""Build and verify a delta against an unpacked previous release."""
import argparse, hashlib, re, subprocess, sys, tempfile, shutil, zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('previous',type=Path)
parser.add_argument('output',type=Path)
args=parser.parse_args()
before=args.previous.resolve()
out=args.output.resolve()
assert before!=root and (before/'index.html').exists() and not out.is_relative_to(root)
subprocess.run([sys.executable,'tools/build-data.py'],cwd=root,check=True)
subprocess.run(['node','tools/quality-gate.cjs','--release','--previous',str(before)],cwd=root,check=True)
def inventory(folder):
 return {p.relative_to(folder):hashlib.sha256(p.read_bytes()).digest() for p in folder.rglob('*') if p.is_file() and not any(x in ('.git','node_modules','__pycache__') for x in p.relative_to(folder).parts)}
old,new=inventory(before),inventory(root)
changed=sorted(k for k in new if old.get(k)!=new[k])
assert changed and not old.keys()-new.keys(), 'Removed files require explicit migration'
def startup(folder):
 html=(folder/'index.html').read_text()
 return sum((folder/k).stat().st_size for k in re.findall(r'<(?:script src|link rel="stylesheet" href)="([^"?]+)',html))
print('Initial JS and CSS bytes',startup(before),'->',startup(root))
with tempfile.TemporaryDirectory() as d:
 tmp=Path(d)/'site';z=Path(d)/'release.zip'
 with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as f:
  for k in changed:f.write(root/k,k.as_posix())
 shutil.copytree(before,tmp)
 with zipfile.ZipFile(z) as f:
  assert f.testzip() is None
  f.extractall(tmp)
 assert inventory(tmp)==new
 for path,token in re.findall(r'(assets/[\w./-]+)\?v=([\w-]+)',(tmp/'index.html').read_text()):
  assert new[Path(path)].hex()[:12]==token,path
 for path in sorted((tmp/'tools').glob('test-*.js')):
  if 'browser' not in path.name:subprocess.run(['node',str(path)],cwd=tmp,check=True)
 for k in changed:print(k)
 shutil.copyfile(z,out)
 print(len(changed),'files, verified',out)
