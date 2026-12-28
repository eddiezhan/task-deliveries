"""Independent pure Python BFS using JSON exported by a tiny Node command."""
import json, subprocess
from collections import deque
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
levels=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {LEVELS} from "./src/levels.mjs"; console.log(JSON.stringify(LEVELS))'],cwd=ROOT,text=True))
def solve(rows,wait=True,low_open=False):
 start=next((x,y) for y,r in enumerate(rows) for x,k in enumerate(r) if k=='S')
 q=deque([(start[0],start[1],0,0,'')]);seen=set()
 while q:
  x,y,t,mask,path=q.popleft()
  if (x,y,t,mask) in seen:continue
  seen.add((x,y,t,mask))
  if rows[y][x]=='E':return path,len(seen)
  moves=[('U',0,-1),('D',0,1),('L',-1,0),('R',1,0)]+([('.',0,0)] if wait else [])
  for k,dx,dy in moves:
   a,b=x+dx,y+dy
   if not(0<=b<len(rows) and 0<=a<len(rows[b])):continue
   tile=rows[b][a]
   if k!='.' and (tile=='#' or (tile=='E' and mask!=3) or (tile=='H' and t!=1) or (tile=='L' and t!=0 and not low_open)):continue
   q.append((a,b,1-t,mask|(1 if tile=='A' else 2 if tile=='B' else 0),path+k))
 return None,len(seen)
for l,expected in zip(levels,[13,19,20]):
 path,visited=solve(l['rows']);assert len(path)==expected
 print(f"Level {l['id']}: {path} ({len(path)} turns), {visited} explored states")
 if l['id']==2:
  assert path=='RDDLRRD.RRURRLLUURR'
  p,n=solve(l['rows'],False);assert p is None;print(f'Level 2 no wait: unreachable ({n} states)')
  p,n=solve(l['rows'],False,True);assert len(p)==18;print(f'Level 2 low bridge always open: {len(p)} turns ({n} states)')
 if l['id']==3:
  for k in 'LH':
   p,n=solve([r.replace(k,'#') for r in l['rows']]);assert p is None;print(f'Level 3 {k} removed: unreachable ({n} states)')
print('PASS independent Python search')
