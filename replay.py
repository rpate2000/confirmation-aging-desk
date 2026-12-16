"""Reproduce the complete synthetic sequential checkpoint audit."""
import argparse,json,csv,sys
from collections import Counter
SEED=41217
PRODUCTS=('Bonds','Equities','ETFs')
DESKS=('Toronto','London','Mumbai','Singapore')
REASONS=('Awaiting reply','Terms mismatch','Amendment reset')
def trade(i):
    x=(i*104729+SEED)%1000003
    group=i%101
    arrival=group%6
    return (i,group%4,(x//7)%3,arrival,10+(x%10),1+(x//31)%480,
            arrival+1+x%8, (arrival+5+(x//17)%6) if x%5==0 else 99,
            (arrival+12+x%8) if x%9 else 99, x%3!=0)
def state(t,k):
    i,d,p,start,cut,value,reply,amend,confirm,match=t
    if k<start:return ('Not booked',0)
    if k>=confirm and (k<amend or k>=amend+3):return ('Confirmed',0)
    if k>=amend:return (('Amendment reset' if k<amend+3 else 'Terms mismatch'),k-amend)
    if k>=reply and not match:return ('Terms mismatch',k-start)
    return ('Awaiting reply',k-start)
def replay(n,export=None):
    states=Counter(); transitions=Counter(); checksum=0
    w=csv.writer(export) if export else None
    if w:w.writerow(('trade_id','desk','product','checkpoint','cutoff','notional_10k','state','age'))
    for i in range(n):
        t=trade(i); prev='Not booked'
        for k in range(20):
            st,age=state(t,k)
            if st!=prev: transitions[(prev,st)]+=1
            prev=st
            states[st]+=1; checksum+=age
            if w:w.writerow((i,t[1],t[2],k,t[4],t[5],st,age))
    assert sum(states.values())==n*20
    return dict(trades=n,facts=n*20,states=dict(states),age_checksum=checksum,transitions={a+' → '+b:n for (a,b),n in transitions.items()})
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--trades',type=int,default=300000);p.add_argument('--csv',action='store_true');a=p.parse_args()
    print(json.dumps(replay(a.trades,sys.stdout if a.csv else None),indent=2),file=sys.stderr if a.csv else sys.stdout)
