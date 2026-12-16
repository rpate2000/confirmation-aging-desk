import json,subprocess,unittest
from replay import trade,state,replay
class Replay(unittest.TestCase):
 def test_sample_parity(self):
    js=subprocess.check_output(['node','-e',"const p=require('./desk');let a=[];for(let i=0;i<2400;i++)for(let k=0;k<20;k++)a.push(p.state(p.trade(i),k));console.log(JSON.stringify(a))"])
    self.assertEqual(json.loads(js),[list(state(trade(i),k)) for i in range(2400) for k in range(20)])
 def test_amendment_is_not_known_early(self):
    t=(1,0,0,0,18,1,2,10,7,False)
    self.assertEqual(state(t,9),('Confirmed',0))
    self.assertEqual(state(t,10),('Amendment reset',0))
    self.assertEqual(state(t,13),('Confirmed',0))
 def test_audit(self):
    d=replay(2000)
    self.assertEqual(sum(d['states'].values()),40000)
    self.assertEqual(sum(n for k,n in d['transitions'].items() if k.startswith('Not booked')),2000)
if __name__=='__main__':unittest.main()
