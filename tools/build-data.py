from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
def read(p): return json.loads(p.read_text(encoding='utf-8'))
lessons={}
counts={}
for p in sorted(root.glob('courses/**/theory.json'),key=lambda p:read(p)['id']):
 t=read(p); course=t['id'].rsplit('.',1)[0]; c=counts.setdefault(course,{})
 for si,s in enumerate(t['sections']):
  for bi,b in enumerate(s['blocks']):
   b.setdefault('anchor',f'block-{si}-{bi}')
   if b['type']=='media':
    k=b['kind'];c[k]=c.get(k,0)+1;b['number']=c[k]
   if b['type']=='numberModel':
    c['model']=c.get('model',0)+1;b['modelIndex']=c['model'];assert b.get('id'), 'Missing stable model placement ID'
 lessons[t['id']]={'theory':t,'tasks':read(p.with_name('tasks.json'))}
plans=read(root/'assets/data/task-groups.json')
for lid,l in lessons.items():
 l['groups']=plans.get(lid.rsplit('.',1)[-1],{})
links={'terms':{},'signs':{}}
for lid,l in lessons.items():
 for sec in l['theory']['sections']:
  for b in sec['blocks']:
   for kind,values in b.get('teaches',{}).items():
    for value in values:
     links[kind].setdefault(value,[]).append({'lesson':lid,'anchor':b['anchor'],'title':l['theory']['title'],'section':sec['title']})
data={'links':links,'lessons':lessons,'symbols':read(root/'assets/data/symbols.json'),'formulas':read(root/'assets/data/formulas.json'),'references':read(root/'reference/catalog.json')}

# Catalog IDs are stable. Course numbering belongs to individual placements.
models=read(root/'reference/models.json')
by_key={m['key']:m for m in models}
assert len(by_key)==len(models)==len({m['id'] for m in models})
for m in models:
 for a in m.get('aliases',[]):
  assert a['key'] not in by_key
  by_key[a['key']]=m
for m in models:m['uses']=[]
for lid,l in lessons.items():
 primary={}
 for sec in l['theory']['sections']:
  for b in sec['blocks']:
   if b['type']=='numberModel' or b.get('kind')=='model':
    m=by_key[b.get('model',b['id'])];b['modelId']=m['id']
    assert sum(v.get('id')==b['id'] for section in l['theory']['sections'] for v in section['blocks'])==1
    index=b.get('modelIndex',b.get('number'))
    if m['id'] in primary:
     first=primary[m['id']];b['modelRef']=first['id'];b['displayModelIndex']=first.get('modelIndex',first.get('number'))
     first['modelModes']=list(dict.fromkeys(first.get('modelModes',[])+b.get('modelModes',[])))
    else:primary[m['id']]=b;b['displayModelIndex']=index
    m['uses'].append(dict(lesson=lid,anchor='object-'+b['id'],index=index,displayIndex=b['displayModelIndex'],reference=bool(b.get('modelRef')),context=b.get('modelContext',{}),start=b.get('number') if b['type']=='numberModel' else None))
data['models']=models
# Keep each chapter independent. Rebuild only files whose contents changed.
def write(path,value):
 if not path.exists() or path.read_text(encoding='utf8')!=value:
  path.write_text(value,encoding='utf8')
def pack(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
curriculum=json.loads((root/'assets/data/curriculum.js').read_text().split('=',1)[1].strip().rstrip(';'))
groups={}
for c in curriculum:
 for index,section in enumerate(c['sections'],1):
  for topic in section['topics']:
   key=f"grade-{c['grade']:02d}.{c['subject']}.{topic['id']}"
   if key in lessons:
    file=f"assets/data/grade-{c['grade']:02d}-{c['subject']}-chapter-{index:02d}.js"
    groups.setdefault(file,{})[key]=lessons[key]
assert set(lessons)=={k for group in groups.values() for k in group}
# Keep only routing, curriculum and reference anchors on first load.
inventory=read(root/'tools/inventory.json')
data['policy']={k:v for k,v in inventory.items() if k!='books'}
assert set(inventory['books'])==set(lessons)
data['owls']=[]
data['lessons']={}
ids=set()
for path,group in groups.items():
 for lid,lesson in group.items():
  t=lesson['theory']
  meta={k:t[k] for k in ['id','title','afterTitle'] if k in t}
  meta['chapterSummary']=bool(t.get('chapterSummary'))
  meta['afterLessons']=[{'id':b.get('id')} for b in t.get('afterLessons',[])]
  meta['sections']=[{'blocks':[b for s in t['sections'] for b in s['blocks'] if b['type']=='formula']}]
  data['lessons'][lid]={'theory':meta,'bundle':path,'modules':sorted(set(c['generator'] for c in lesson['tasks']))}
  if 'compareBook' in data['lessons'][lid]['modules']:data['lessons'][lid]['modules'].append('reduceBook')
  for c in lesson['tasks']:
   assert (lid,c['id']) not in ids
   ids.add((lid,c['id']))
   if c['rubric']=='owl':
    n=int(c['sourceNumber'])
    url=f"interactive/wise-owl/{lid.split('.')[0]}/task-{n:03d}.html"
    assert (root/url).exists(),url
    data['owls'].append(dict(id=c['id'],name=f"№ {n}. {c['title']}",path=f"wise-owl/{n}",url=url))

write(root/'assets/data/lesson-data.js','window.LEARNING_DATA='+pack(data)+';\n')
import hashlib,re
tags=''
for path,group in groups.items():
 value='Object.assign(window.LEARNING_DATA.lessons,'+pack(group)+');\n'
 write(root/path,value)
 token=hashlib.sha256(value.encode()).hexdigest()[:12]
 tags+=f'<script data-src="{path}?v={token}"></script>'
index=root/'index.html'
html=index.read_text()
html=re.sub(r'(<script src="assets/data/lesson-data.js[^"]*"></script>)(?:<script (?:data-)?src="assets/data/grade-[^"]*"></script>)*',lambda m:m.group(1)+tags,html)
assert tags in html
def version(match):
 path=match[1]
 return path+'?v='+hashlib.sha256((root/path).read_bytes()).hexdigest()[:12]
html=re.sub(r'(assets/(?:js|css|data)/[a-zA-Z0-9./_-]+)\?v=[\w-]+',version,html)
write(index,html)
