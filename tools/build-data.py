from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
def read(p): return json.loads(p.read_text(encoding='utf-8'))
lessons={}
counts={}
for p in sorted(root.glob('courses/**/theory.json'),key=lambda p:read(p)['id']):
 t=read(p); course=t['id'].rsplit('.',1)[0]; c=counts.setdefault(course,{})
 for s in t['sections']:
  for b in s['blocks']:
   if b['type']=='media':
    k=b['kind'];c[k]=c.get(k,0)+1;b['number']=c[k]
 lessons[t['id']]={'theory':t,'tasks':read(p.with_name('tasks.json'))}
data={'lessons':lessons,'symbols':read(root/'assets/data/symbols.json'),'formulas':read(root/'assets/data/formulas.json'),'references':read(root/'reference/catalog.json')}
(root/'assets/data/lesson-data.js').write_text('window.LEARNING_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
