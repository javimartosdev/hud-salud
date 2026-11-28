import plistlib,sys
src,dst=sys.argv[1:3]
p=plistlib.load(open(src,'rb'))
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
        a['WFWorkflowActionIdentifier']='is.workflow.actions.filter.health.quantity'
        prm['WFContentItemFilter']={"Value":{"WFActionParameterFilterPrefix":1,"WFContentPredicateBoundedDate":False,
          "WFActionParameterFilterTemplates":[
            {"Bounded":True,"Operator":4,"Property":"Type","Removable":False,"Values":{"Enumeration":{"Value":t,"WFSerializationType":"WFStringSubstitutableState"}}},
            {"Bounded":True,"Operator":1001,"Property":"Start Date","Removable":False,"Values":{"Number":"30","Unit":16}}]},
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
# --- arreglos v4.1: pregunta de importación en la acción 0 y números como enteros ---
acts=p['WFWorkflowActions']
for a in acts:
    if a['WFWorkflowActionIdentifier']=='is.workflow.actions.number':
        v=a['WFWorkflowActionParameters']['WFNumberActionNumber']
        a['WFWorkflowActionParameters']['WFNumberActionNumber']=int(v)
g=[i for i,a in enumerate(acts) if a['WFWorkflowActionIdentifier']=='is.workflow.actions.gettext'][0]
ids=[a['WFWorkflowActionIdentifier'].split('actions.')[-1] for a in acts[g:g+4]]
assert ids==['gettext','setvariable','text.trimwhitespace','setvariable'],ids
bloque=acts[g:g+4]
p['WFWorkflowActions']=bloque+acts[:g]+acts[g+4:]
qs=p['WFWorkflowImportQuestions']
assert len(qs)==1 and qs[0]['ParameterKey']=='WFTextActionText'
qs[0]['ActionIndex']=0
assert p['WFWorkflowActions'][0]['WFWorkflowActionIdentifier']=='is.workflow.actions.gettext'
plistlib.dump(p,open(dst,'wb'),fmt=plistlib.FMT_BINARY)
print('ok',len(p['WFWorkflowActions']),'acciones')
