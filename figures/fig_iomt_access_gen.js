const fs=require('fs');const out=process.argv[2];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const F='fontFamily=Helvetica;';
const P={blue:['#2563EB','#EFF6FF'],green:['#16A34A','#F0FDF4'],purple:['#7C3AED','#F5F3FF'],orange:['#EA580C','#FFF7ED'],amber:['#D97706','#FFFBEB'],red:['#DC2626','#FEF2F2'],teal:['#0D9488','#F0FDFA'],slate:['#475569','#F1F5F9']};
let cells,n;
const start=()=>{cells=[];n=0};const id=p=>p+(++n);
const add=(v,style,x,y,w,h,parent='1')=>{const i=id('c');cells.push(`<mxCell id="${i}" value="${esc(v)}" style="${style}html=1;${F}" vertex="1" parent="${parent}"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);return i};
const text=(v,x,y,w,h,o='')=>add(v,`text;whiteSpace=wrap;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontColor=#0F172A;${o}`,x,y,w,h);
const icon=(name,col,x,y,s,parent)=>add('',`sketch=0;outlineConnect=0;fillColor=${col};strokeColor=none;aspect=fixed;pointerEvents=1;shape=mxgraph.aws4.${name};`,x,y,s,s,parent);
const tile=(name,c,x,y,s,parent)=>{const t=add('',`rounded=1;arcSize=22;fillColor=${c[1]};strokeColor=none;`,x,y,s,s,parent);icon(name,c[0],s*0.2,s*0.2,s*0.6,t);return t};
const pill=(v,c,x,y,w=46,h=20)=>add(`<b>${v}</b>`,`rounded=1;arcSize=50;fillColor=${c[0]};strokeColor=none;fontColor=#FFFFFF;fontSize=${h>23?15:h>20?13:11};`,x,y,w,h);
// card with icon on the left
function cardL(c,x,y,w,h,ic,title,sub,o={}){
  const b=add(`<b style="font-size:${o.tf||15}px">${title}</b>`+(sub?`<br><span style="font-size:${o.sf||12}px;color:#475569">${sub}</span>`:''),`rounded=1;arcSize=10;whiteSpace=wrap;fillColor=${o.fill||'#FFFFFF'};strokeColor=${c[0]};strokeWidth=1.5;align=left;verticalAlign=middle;spacingLeft=${(o.ts||52)+22};spacingRight=8;fontColor=#0F172A;`,x,y,w,h);
  tile(ic,c,12,(h-(o.ts||52))/2,o.ts||52,b);return b}
// card with icon on top
function cardT(c,x,y,w,h,ic,title,sub,o={}){
  const b=add(`<b style="font-size:${o.tf||14}px">${title}</b>`+(sub?`<br><span style="font-size:${o.sf||11.5}px;color:#475569">${sub}</span>`:''),`rounded=1;arcSize=8;whiteSpace=wrap;fillColor=${o.fill||'#FFFFFF'};strokeColor=${c[0]};strokeWidth=1.5;verticalAlign=top;spacingTop=58;spacingLeft=6;spacingRight=6;fontColor=#0F172A;`,x,y,w,h);
  tile(ic,c,w/2-22,10,44,b);return b}
function edge(s,t,o={}){const i=id('e');cells.push(`<mxCell id="${i}" value="${esc(o.label||'')}" style="${o.orth===false?'':'edgeStyle=orthogonalEdgeStyle;rounded=1;'}html=1;strokeColor=${o.col||'#334155'};strokeWidth=${o.sw||1.6};endArrow=block;endFill=1;endSize=6;fontSize=${o.fs||12};fontColor=#334155;labelBackgroundColor=#FFFFFF;${o.dashed?'dashed=1;dashPattern=6 4;':''}${o.st||''}${F}" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry">${o.off?`<mxPoint as="offset" x="${o.off[0]}" y="${o.off[1]}"/>`:''}</mxGeometry></mxCell>`);return i}
const save=f=>fs.writeFileSync(`${out}/${f}.drawio`,`<mxfile host="drawio"><diagram id="${f}" name="${f}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`);

start();
const hdr=(v,c,x,y,w)=>text(`<b>${v}</b>`,x,y,w,22,`fontSize=18;fontColor=${c[0]};align=left;`);

/* ---------- Figure 1.1: access to data in a typical IoMT system ---------- */
start();
const so={tf:19,sf:14.5,ts:54};
add("", "rounded=1;arcSize=4;fillColor=#FFF7ED;strokeColor=#EA580C;strokeWidth=1.5;dashed=1;dashPattern=8 5;", 352, 176, 668, 268);
text("<b>Focus of this thesis: the application login</b>", 368, 412, 420, 26, "fontSize=15;fontColor=#C2410C;align=left;");
const lh=(v,x)=>text("<b>"+v+"</b>",x,0,260,24,"fontSize=15;fontColor=#64748B;align=left;");
lh("Device layer",2); lh("Gateway layer",372); lh("Server layer",742);
const sen=cardL(P.green,0,30,260,110,"sensor","Sensors","ECG patch, heart rate monitor, glucose meter",so);
const gw =cardL(P.teal,370,30,260,110,"mobile_client","Gateway","patient's smartphone or bedside hub",so);
const srv=cardL(P.blue,740,30,260,110,"generic_database","Hospital server","cloud platform with patient records and clinical notes",so);
edge(sen,gw,{fs:13.5,label:"BLE / Wi-Fi,<br>device keys"});
edge(gw,srv,{fs:13.5,label:"encrypted<br>link"});
const app=cardL(P.purple,740,290,260,110,"client","Clinician application","workstation, web portal or mobile app",so);
const atk=cardL(P.red,370,290,260,110,"user","Attacker","holds a stolen clinician credential",so);
edge(app,srv,{fs:13.5,label:"username + password<br>→ session and access"});
edge(atk,app,{fs:13.5,dashed:1,col:"#DC2626",label:"same<br>credential"});
save("fig_iomt_access");
