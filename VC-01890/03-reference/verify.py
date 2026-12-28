#!/usr/bin/env python3
"""Independent Python CSV + SQLite checks of the exact synthetic fixture and mutations."""
import csv, hashlib, io, datetime as dt, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INPUT = ROOT.parent / '02-input'
EXPECTED_HASH = '39388414bba5ba58cc4fc1880d77a5f2e0edcc353ce67354f299384bf94554ae'
HEADER = ['id','channel','booked_cst','state','kind','amount_fen']

def read(path):
    with path.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f); assert reader.fieldnames == HEADER
        rows=[]; seen={}
        for r in reader:
            assert len(r)==6 and None not in r and None not in r.values()
            r['amount_fen']=int(r['amount_fen']); assert r['amount_fen']>0
            ts=dt.datetime.fromisoformat(r['booked_cst']); assert ts.utcoffset()==dt.timedelta(hours=8)
            assert r['state'] in ('posted','pending') and r['kind'] in ('in','refund','fee')
            event=tuple(r[k] for k in HEADER)
            if r['id'] in seen and seen[r['id']]!=event: raise ValueError('conflicting event ID '+r['id'])
            seen.setdefault(r['id'],event); rows.append(r)
    return rows

def summarize(rows,month,store=None):
    y,m=map(int,month.split('-')); tz=dt.timezone(dt.timedelta(hours=8)); lo=dt.datetime(y,m,1,tzinfo=tz); hi=dt.datetime(y+(m==12),m%12+1,1,tzinfo=tz)
    scope=[r for r in rows if store is None or r['channel']==store]
    net=0; seen=set(); nums=dict(raw=0,cross=0,duplicate=0,pending=0,refund=0,fee=0,net=0)
    by={s:0 for s in sorted({r['channel'] for r in rows})}
    for r in scope:
        inc=r['kind']=='in'; ts=dt.datetime.fromisoformat(r['booked_cst']); n=r['amount_fen']; first=r['id'] not in seen; seen.add(r['id'])
        if inc: nums['raw']+=n
        if not lo<=ts<hi:
            if inc:nums['cross']+=n
        elif not first:
            if inc:nums['duplicate']+=n
        elif r['state']!='posted':
            if inc:nums['pending']+=n
        else:
            signed=n if inc else -n; net+=signed; by[r['channel']]+=signed
            if not inc:nums[r['kind']]+=n
    nums['net']=net
    assert nums['raw']-sum(nums[k] for k in ('cross','duplicate','pending','refund','fee'))==net
    # Second implementation: SQLite DISTINCT collapses exact duplicates; independent aggregation.
    db=sqlite3.connect(':memory:'); db.execute('CREATE TABLE rows(id TEXT,channel TEXT,booked_cst TEXT,state TEXT,kind TEXT,amount_fen INTEGER)')
    db.executemany('INSERT INTO rows VALUES(?,?,?,?,?,?)', [tuple(r[k] for k in HEADER) for r in scope])
    lo_str=lo.isoformat(); hi_str=hi.isoformat()
    s=db.execute("SELECT COALESCE(SUM(CASE WHEN kind='in' THEN amount_fen ELSE -amount_fen END),0) FROM (SELECT DISTINCT * FROM rows) WHERE state='posted' AND booked_cst>=? AND booked_cst<?",(lo_str,hi_str)).fetchone()[0]
    assert s==net; db.close()
    return nums,by

def main():
    original=INPUT/'preview.csv'; assert hashlib.sha256(original.read_bytes()).hexdigest()==EXPECTED_HASH; assert (ROOT/'preview.csv').read_bytes()==original.read_bytes()
    print('SHA-256:',EXPECTED_HASH)
    cases=[('base November','preview.csv','2026-11',None,181400),('base East','preview.csv','2026-11','东店',116400),('base West','preview.csv','2026-11','西店',65000),('base December','preview.csv','2026-12',None,45000),('duplicate November','mutate-duplicate.csv','2026-11',None,181400),('posted November','mutate-posted.csv','2026-11',None,211400),('posted December','mutate-posted.csv','2026-12',None,45000),('empty January','preview.csv','2027-01',None,0)]
    for name,filename,month,store,want in cases:
        n,b=summarize(read(INPUT/filename),month,store); assert n['net']==want,(name,n)
        if name=='base November': assert n==dict(raw=395000,cross=45000,duplicate=120000,pending=30000,refund=15000,fee=3600,net=181400) and b=={'东店':116400,'西店':65000}
        print(f'{name:20s} net_fen={want:6d}, raw={n["raw"]}, gap={n["raw"]-want} | Python + SQLite agree')
    try: read(INPUT/'invalid-conflict.csv')
    except ValueError as e: print('invalid conflict rejected:',str(e))
    else:raise AssertionError('conflicting id not rejected')
    print('PASS: 8 quantitative cases + conflict rejection + original hashes')

if __name__=='__main__':main()
