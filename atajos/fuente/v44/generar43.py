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
METRICAS=[('pasos','Steps',['inicio','valor']),
 ('sueno','Sleep',['inicio','fin','tipo','valor','duracion']),
 ('energiaActiva','Active Calories',['inicio','valor']),
 ('frecuenciaCardiacaReposo','Resting Heart Rate',['inicio','valor']),
 ('vfc','Heart Rate Variability (SDNN)',['inicio','valor']),
 ('peso','Weight',['inicio','valor'])]
PROP={'inicio':'Start Date','fin':'End Date','tipo':'Type','valor':'Value','duracion':'Duration'}
FECHAS={'inicio','fin'}
def filtro(m,tipo):
    return '''nothing()
@%sMuestras = rawAction("is.workflow.actions.filter.health.quantity", {
    "WFContentItemSortProperty": "Start Date",
    "WFContentItemSortOrder": "Latest First",
    "WFContentItemLimitEnabled": true,
    "WFContentItemLimitNumber": 400,
    "WFContentItemFilter": {
        "Value": {
            "WFActionParameterFilterPrefix": 1,
            "WFContentPredicateBoundedDate": false,
            "WFActionParameterFilterTemplates": [
                {"Bounded": true, "Operator": 4, "Property": "Type", "Removable": false,
                 "Values": {"Enumeration": {"Value": "%s", "WFSerializationType": "WFStringSubstitutableState"}}},
                {"Bounded": true, "Operator": 1001, "Property": "Start Date", "Removable": false,
                 "Values": {"Number": "30", "Unit": 16}}
            ]
        },
        "WFSerializationType": "WFContentPredicateTableTemplate"
    }
})
'''%(m,tipo)
def bloque(m,tipo,props):
    s=filtro(m,tipo)
    s+='const n_%s = count(@%sMuestras)\n@%sJ = text("")\n@%s: array\nif n_%s > 0 {\n    @hayDatos = text("si")\n    for item in @%sMuestras {\n'%(m,m,m,m,m,m)
    for p in props:
        s+='        const %s_%s = rawAction("is.workflow.actions.properties.health.quantity", {\n            "WFContentItemPropertyName": "%s",\n            "WFInput": "${@item}"\n        })\n'%(m,p,PROP[p])
        if p in FECHAS:
            s+='        const %s_%sT = formatTimestamp("{%s_%s}", "ISO 8601", "Medium")\n'%(m,p,m,p)
    s+='        const item_%s = text("@@ITEM_%s@@")\n        @%s += item_%s\n    }\n    @%sJ = joinText(@%s, ",")\n}\n\n'%(m,m,m,m,m,m)
    return s
def subida(prueba):
    ok='PRUEBA OK.\nEl PUT funciona: GitHub ha guardado el JSON mínimo con la fecha {actualizado}.\nAhora instala el atajo normal.' if prueba else 'Subido OK.\nGitHub ha guardado data/salud-crudo.json ({actualizado}).'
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
def gen(prueba):
    s=HEAD
    pl={}
    vacias='"entrenos":[],'
    if prueba:
        s+='@hayDatos = text("si")\n'
        pl['JSON']='{"version":2,"origen":"atajo-ios","ejemplo":true,"prueba":true,"actualizado":"<<actualizado>>","zonaHoraria":"Europe/Madrid","muestras":{"entrenos":[],"sueno":[],"pasos":[],"energiaActiva":[],"frecuenciaCardiacaReposo":[],"vfc":[],"peso":[]}}'
    else:
        for m,t,props in METRICAS:
            s+=bloque(m,t,props)
            cols=[]
            for p in props:
                v=('%s_%sT'%(m,p)) if p in FECHAS else '%s_%s'%(m,p)
                cols.append('"%s":"<<%s>>"'%(p,v))
            pl['ITEM_'+m]='{'+','.join(cols)+'}'
        pl['JSON']='{"version":2,"origen":"atajo-ios","ejemplo":false,"actualizado":"<<actualizado>>","zonaHoraria":"Europe/Madrid","muestras":{"entrenos":[],'+','.join('"%s":[<<%sJ>>]'%(m,m) for m,_,_ in METRICAS)+'}}'
    s+=subida(prueba)
    return s,pl
for prueba,n in ((True,'prueba'),(False,'normal')):
    s,pl=gen(prueba)
    open('v43-%s.cherri'%n,'w').write(s); json.dump(pl,open('v43-%s.plantillas.json'%n,'w'),ensure_ascii=False)
