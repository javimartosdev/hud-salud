import json,sys
HEAD='''#define name HUD Salud
#define color teal
#define glyph heart

#include 'actions/network'
#include 'actions/calendar'
#include 'actions/text'
#include 'actions/documents'
#include 'actions/crypto'
#include 'actions/web'

comment('Pega aquí tu token')
@tokenTexto = text("")
@tokenTexto = trimWhitespace(@tokenTexto)
if @tokenTexto == "" {
    alert("Falta el token.\\nAbre el Atajo en el editor y pega tu token de GitHub en la primera acción de Texto (la de debajo del comentario «Pega aquí tu token»).", "HUD Salud")
    stop()
}

const ahora = currentDate()
const actualizado = formatTimestamp("{ahora}", "ISO 8601", "Medium")
@hayDatos = text("")
'''


FECHAS={'inicio','fin'}
PROP={'inicio':'Start Date','fin':'End Date','valor':'Value','fuente':'Source'}
P4=['inicio','fin','valor','fuente']
METRICAS=[
 ('pasos',['Steps'],3,600,P4,{}),
 ('energiaActiva',['Active Calories'],2,900,['inicio','valor'],{}),
 ('sueno',['Sleep'],8,500,['inicio','fin','valor'],{}),
 ('frecuenciaCardiacaReposo',['Resting Heart Rate'],30,60,['inicio','valor'],{}),
 ('vfc',['Heart Rate Variability','Heart Rate Variability SDNN'],14,100,['inicio','valor'],{}),
 ('peso',['Weight'],365,30,['inicio','valor'],{}),
 ('entrenos',['Exercise Minutes','Apple Exercise Time','Exercise Time'],14,400,['inicio','fin','valor'],{'valor':'minutos'}),
]
def filtro(m,i,tipo,dias,limite):
    return '''nothing()
@%s%dMuestras = rawAction("is.workflow.actions.filter.health.quantity", {
    "WFContentItemSortProperty": "Start Date",
    "WFContentItemSortOrder": "Latest First",
    "WFContentItemLimitEnabled": true,
    "WFContentItemLimitNumber": %d,
    "WFContentItemFilter": {
        "Value": {
            "WFActionParameterFilterPrefix": 1,
            "WFContentPredicateBoundedDate": false,
            "WFActionParameterFilterTemplates": [
                {"Bounded": true, "Operator": 4, "Property": "Type", "Removable": false,
                 "Values": {"Enumeration": {"Value": "%s", "WFSerializationType": "WFStringSubstitutableState"}}},
                {"Bounded": true, "Operator": 1001, "Property": "Start Date", "Removable": false,
                 "Values": {"Number": "%d", "Unit": 16}}
            ]
        },
        "WFSerializationType": "WFContentPredicateTableTemplate"
    }
})
'''%(m,i,limite,tipo,dias)
def bloque(m,tipos,dias,limite,props,claves,pl):
    s='@%sJ = text("")\n@%s: array\n'%(m,m)
    for i,tipo in enumerate(tipos):
        s+=filtro(m,i,tipo,dias,limite)
        s+='const n_%s%d = count(@%s%dMuestras)\nif n_%s%d > 0 {\n    @hayDatos = text("si")\n    for item in @%s%dMuestras {\n'%(m,i,m,i,m,i,m,i)
        cols=[]
        for p in props:
            s+='        const %s%d_%s = rawAction("is.workflow.actions.properties.health.quantity", {\n            "WFContentItemPropertyName": "%s",\n            "WFInput": "${@item}"\n        })\n'%(m,i,p,PROP[p])
            v='%s%d_%s'%(m,i,p)
            if p in FECHAS:
                s+='        const %sT = formatTimestamp("{%s}", "ISO 8601", "Medium")\n'%(v,v); v+='T'
            cols.append('"%s":"<<%s>>"'%(claves.get(p,p),v))
        pl['ITEM_%s%d'%(m,i)]='{'+','.join(cols)+'}'
        s+='        const item_%s%d = text("@@ITEM_%s%d@@")\n        @%s += item_%s%d\n    }\n}\n'%(m,i,m,i,m,m,i)
    s+='@%sJ = joinText(@%s, ",")\n\n'%(m,m)
    return s
def subida(prueba):
    RES=RESUMEN if not prueba else ''
    ok='PRUEBA OK.\nEl PUT funciona: GitHub ha guardado el JSON mínimo con la fecha {actualizado}.\nAhora instala el atajo normal.' if prueba else 'Subido OK.\nGitHub ha guardado data/salud-crudo.json ({actualizado}).\nMuestras: pasos {n_pasos0}, energía {n_energiaActiva0}, sueño {n_sueno0}, FC reposo {n_frecuenciaCardiacaReposo0}, VFC {n_vfc0}+{n_vfc1}, peso {n_peso0}, ejercicio {n_entrenos0}+{n_entrenos1}+{n_entrenos2}.'
    aviso=''
    if prueba:
        aviso='''    if lenSha > 0 {
        alert("GET OK.\\nSha encontrado: SI (longitud {lenSha}).", "HUD Salud")
    } else {
        alert("GET sin sha.\\nSha encontrado: NO.\\nRespuesta del GET: {@actualCorta}", "HUD Salud")
    }
'''
    return '''if @hayDatos == "si" {
    @json = text("@@JSON@@")
    @contenidoBase64 = rawAction("is.workflow.actions.base64encode", {
        "WFEncodeMode": "Encode",
        "WFBase64LineBreakMode": "None",
        "WFInput": "${@json}"
    })
    nothing()
    @actual = downloadURL("https://api.github.com/repos/javimartosdev/hud-salud-datos/contents/data/salud-crudo.json", {
        "Authorization": "Bearer {@tokenTexto}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "HUD-Salud"
    })
    @actualTxt = text("{@actual}")
    @actualCorta = replaceText('(?s)^(.{0,300}).*$', "$1", @actualTxt, true, true)
    @actualDict = getDictionary(@actual)
    @sha = getValue(@actualDict, "sha")
    const nSha = count(@sha)
    const lenSha = count(@sha, "Characters")
%s    nothing()
    @respuestaPut = jsonRequest("https://api.github.com/repos/javimartosdev/hud-salud-datos/contents/data/salud-crudo.json", "PUT", {
        "message": "Actualizar salud {actualizado}",
        "content": "{@contenidoBase64}",
        "sha": "{@sha}",
        "branch": "main"
    }, {
        "Authorization": "Bearer {@tokenTexto}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "HUD-Salud",
        "Content-Type": "application/json"
    })
    @respuestaTxt = text("{@respuestaPut}")
    @respuestaCorta = replaceText('(?s)^(.{0,300}).*$', "$1", @respuestaTxt, true, true)
    @respuestaDict = getDictionary(@respuestaPut)
    @objContenido = getValue(@respuestaDict, "content")
    const hayContenido = count(@objContenido)
    if hayContenido > 0 {
        alert("%s", "HUD Salud")
    } else {
        alert("No se ha podido subir a GitHub.\nRespuesta de GitHub (primeros 300 caracteres):\n{@respuestaCorta}\n\n401: token mal o caducado. 403/404: sin acceso a hud-salud-datos o falta Contents: Read and write. 409: sha desfasado. 422: content o sha no válidos.", "HUD Salud")
    }
}
if @hayDatos == "" {
    alert("No se ha subido nada.\nApple Salud no ha devuelto ningún dato (iPhone bloqueado o sin permiso de lectura). Lo que había en GitHub no se ha tocado.", "HUD Salud")
}
'''%(aviso,ok)

RESUMEN=''
def gen(prueba):
    s=HEAD
    pl={}
    if prueba:
        s+='@hayDatos = text("si")\n'
        pl['JSON']='{"version":2,"origen":"atajo-ios","ejemplo":true,"prueba":true,"actualizado":"<<actualizado>>","zonaHoraria":"Europe/Madrid","muestras":{"entrenos":[],"sueno":[],"pasos":[],"energiaActiva":[],"frecuenciaCardiacaReposo":[],"vfc":[],"peso":[]}}'
    else:
        for m,t,d,l,pr,cl in METRICAS: s+=bloque(m,t,d,l,pr,cl,pl)
        pl['JSON']='{"version":2,"origen":"atajo-ios","ejemplo":false,"actualizado":"<<actualizado>>","zonaHoraria":"Europe/Madrid","muestras":{'+','.join('"%s":[<<%sJ>>]'%(m,m) for m,*_ in METRICAS)+'}}'
    s+=subida(prueba)
    return s,pl
if __name__=='__main__':
    for prueba,n in ((True,'prueba'),(False,'normal')):
        s,pl=gen(prueba)
        open('v5-%s.cherri'%n,'w').write(s); json.dump(pl,open('v5-%s.plantillas.json'%n,'w'),ensure_ascii=False)
