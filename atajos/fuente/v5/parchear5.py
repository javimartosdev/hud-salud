import plistlib,sys
src,dst=sys.argv[1:3]
p=plistlib.load(open(src,'rb'))
def find_num(o):
    if isinstance(o,dict):
        if 'WFKey' in o and o['WFKey'].get('Value',{}).get('string')=='Number':
            return o['WFValue']['Value']['string']
        for v in o.values():
            r=find_num(v)
            if r: return r
    elif isinstance(o,list):
        for v in o:
            r=find_num(v)
            if r: return r
def find_type(o):
    # busca el valor de la enumeración "Type" en el filtro aplanado por Cherri
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='Enumeration' or (isinstance(v,dict) and False): pass
        if 'WFKey' in o and o['WFKey'].get('Value',{}).get('string')=='Enumeration':
            items=o['WFValue']['Value']['WFDictionaryFieldValueItems']
            for it in items:
                if it['WFKey']['Value']['string']=='Value':
                    return it['WFValue']['Value']['string']
        for v in o.values():
            r=find_type(v)
            if r: return r
    elif isinstance(o,list):
        for v in o:
            r=find_type(v)
            if r: return r
for a in p['WFWorkflowActions']:
    if a['WFWorkflowActionIdentifier']!='is.workflow.actions.rawaction': continue
    prm=a['WFWorkflowActionParameters']
    if 'WFContentItemFilter' in prm:
        t=find_type(prm['WFContentItemFilter'])
        assert t, 'sin tipo'
        dias=find_num(prm['WFContentItemFilter']); assert dias, 'sin dias'
        a['WFWorkflowActionIdentifier']='is.workflow.actions.filter.health.quantity'
        prm['WFContentItemFilter']={"Value":{"WFActionParameterFilterPrefix":1,"WFContentPredicateBoundedDate":False,
          "WFActionParameterFilterTemplates":[
            {"Bounded":True,"Operator":4,"Property":"Type","Removable":False,"Values":{"Enumeration":{"Value":t,"WFSerializationType":"WFStringSubstitutableState"}}},
            {"Bounded":True,"Operator":1001,"Property":"Start Date","Removable":False,"Values":{"Number":dias,"Unit":16}}]},
          "WFSerializationType":"WFContentPredicateTableTemplate"}
        for k in ('WFHKSampleFilteringGroupBy','WFHKSampleFilteringFillMissing'): prm.pop(k,None)
        prm['WFContentItemLimitEnabled']=True
    elif 'WFContentItemPropertyName' in prm:
        a['WFWorkflowActionIdentifier']='is.workflow.actions.properties.health.quantity'
    elif 'WFDictionaryKey' in prm:
        a['WFWorkflowActionIdentifier']='is.workflow.actions.setvalueforkey'
    elif 'WFBase64LineBreakMode' in prm:
        a['WFWorkflowActionIdentifier']='is.workflow.actions.base64encode'
    else:
        raise SystemExit('rawaction desconocida: %s'%list(prm))
for a in p['WFWorkflowActions']:
    if a['WFWorkflowActionIdentifier']=='is.workflow.actions.format.date':
        a['WFWorkflowActionParameters']['WFISO8601IncludeTime']=True
# --- v4.3: plantillas de texto con variables en línea ---
import json,re
def cargar():
    return json.load(open(sys.argv[3])) if len(sys.argv)>3 else {}
PL=cargar()
acts=p['WFWorkflowActions']
setvars={a['WFWorkflowActionParameters']['WFVariableName'] for a in acts if a['WFWorkflowActionIdentifier']=='is.workflow.actions.setvariable'}
salidas={a['WFWorkflowActionParameters']['CustomOutputName']:a['WFWorkflowActionParameters']['UUID'] for a in acts if 'CustomOutputName' in a.get('WFWorkflowActionParameters',{})}
def token(tpl):
    out='';att={}
    for parte in re.split(r'(<<\w+>>)',tpl):
        m=re.fullmatch(r'<<(\w+)>>',parte)
        if m:
            n=m.group(1)
            if n in setvars: ref={'Type':'Variable','VariableName':n}
            else:
                assert n in salidas,'sin referencia: '+n
                ref={'OutputName':n,'OutputUUID':salidas[n],'Type':'ActionOutput'}
            att['{%d, 1}'%len(out)]=ref; out+='\ufffc'
        else: out+=parte
    return {'Value':{'attachmentsByRange':att,'string':out},'WFSerializationType':'WFTextTokenString'}
n_tpl=0
for a in acts:
    if a['WFWorkflowActionIdentifier']=='is.workflow.actions.gettext':
        t=a['WFWorkflowActionParameters'].get('WFTextActionText')
        if isinstance(t,dict): t=t.get('Value',{}).get('string')
        if isinstance(t,str) and t.startswith('@@') and t.endswith('@@'):
            a['WFWorkflowActionParameters']['WFTextActionText']=token(PL[t[2:-2]]); n_tpl+=1
print('plantillas aplicadas',n_tpl)
for a in acts:
    assert a['WFWorkflowActionIdentifier'] not in ('is.workflow.actions.number','is.workflow.actions.setvalueforkey'),a['WFWorkflowActionIdentifier']
p['WFWorkflowImportQuestions']=[]
plistlib.dump(p,open(dst,'wb'),fmt=plistlib.FMT_BINARY)
print('ok',len(acts),'acciones')
