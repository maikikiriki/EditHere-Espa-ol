import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowLeft, Check, Copy, FileText, LoaderCircle, Settings2, Sparkles } from 'lucide-react';
import { DemoArtwork } from './Workspace';

const notes = ['Amplía el título sin reducir el espacio en blanco. Aclara el subtítulo para distinguirlo del título.','Usa verde oscuro en el botón principal, reduce el radio de las esquinas y cambia el texto a «Explorar la colección».','Mueve la silla un poco a la derecha para dejar más espacio junto al texto.'];
const example = `Cambios en la portada

1. Jerarquía del título
Amplía «A quieter kind of home.» sin cambiar la tipografía, las dos líneas ni el espacio en blanco. Aclara el subtítulo para distinguir el título, la descripción y el botón.

2. Estilo del botón
Cambia el fondo de «EXPLORE THE EDIT» a verde oscuro, reduce el radio de las esquinas y usa el texto «Explorar la colección». Mantén un contraste suficiente.

3. Posición de la imagen
Mueve la silla hacia la derecha y alinea la imagen con el borde derecho del contenido para dejar más espacio junto al título.`;

export default function Analysis({provider,onSettings,onBack,onToast}:{provider:string;onSettings:()=>void;onBack:()=>void;onToast:(message:string)=>void}) {
  const [output,setOutput] = useState(example);
  const [tab,setTab] = useState<'image'|'notes'>('image');
  const [busy,setBusy] = useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const generate=()=>{if(busy){clearTimeout(timer.current);setBusy(false);return;}setBusy(true);timer.current=setTimeout(()=>{setOutput(example);setBusy(false);onToast('Análisis de ejemplo terminado. Ya puedes editar el resultado.');},1500);};
  const copy=async()=>{try{await navigator.clipboard.writeText(output);onToast('Cambios copiados como texto sin formato');}catch{onToast('No se pudo copiar. Selecciona el texto y cópialo.');}};
  const download=()=>{const url=URL.createObjectURL(new Blob([output],{type:'text/plain;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='EditHere-Comentarios.txt';anchor.click();URL.revokeObjectURL(url);};
  return <div className="analysis-page">
    <div className="page-heading page-heading-with-action"><div><h1>Análisis de IA</h1><p>Convierte la imagen y las anotaciones en instrucciones para aplicar los cambios.</p></div><button className="button secondary" onClick={onBack}><ArrowLeft size={15}/>Volver a la anotación</button></div>
    <div className="analysis-layout">
      <section className="analysis-source">
        <div className="panel-heading"><h2>Pantalla y comentarios</h2><span className="badge neutral">Ejemplos de proyectos</span></div>
        <div className="source-tabs" role="tablist" aria-label="Contenido original"><button role="tab" aria-selected={tab==='image'} className={tab==='image'?'active':''} onClick={()=>setTab('image')}>Imagen</button><button role="tab" aria-selected={tab==='notes'} className={tab==='notes'?'active':''} onClick={()=>setTab('notes')}>Anotación <span>3</span></button></div>
        {tab==='image'?<div className="analysis-artwork"><DemoArtwork/><span className="analysis-pin a1">1</span><span className="analysis-pin a2">2</span><span className="analysis-pin a3">3</span></div>:<div className="source-notes">{notes.map((note,index)=><div key={note}><span>{index+1}</span><p>{note}</p></div>)}</div>}
        <div className="source-file"><FileText size={16}/><div><strong>morrow-homepage.png</strong><span>800 × 480 · 3 anotaciones</span></div></div>
        <div className="source-configuration"><span>Servicio de análisis</span><button className="source-model-button" onClick={onSettings}><img src={`./providers/${['OpenAI','Claude','DeepSeek','GLM','Kimi'].includes(provider)?provider.toLowerCase():'openai'}.svg`} alt=""/><strong>{provider}</strong><Settings2 size={15}/></button></div>
        <p className="source-preview-note">Esta vista previa utiliza ejemplos locales. No se realizan llamadas a la API.</p>
      </section>
      <section className="analysis-document"><div className="panel-heading"><h2>Comentarios</h2><span className="badge neutral">Editable</span></div><textarea className="analysis-output" aria-label="Modificaciones que se pueden editar" spellCheck={false} value={output} onChange={event=>setOutput(event.target.value)}/>{busy&&<div className="analysis-progress" role="status"><LoaderCircle className="spin" size={18}/><span>Simulando el análisis…</span></div>}<div className="document-footer"><span>Texto sin formato · {output.replace(/\s/g,'').length} Palabra</span><button className="text-button" onClick={download}><ArrowDownToLine size={14}/>Exportar .txt</button></div></section>
    </div>
    <div className="analysis-actions"><span><Check size={15}/>Copia solo el texto para enviárselo al agente</span><div><button className="button secondary" onClick={generate}>{busy?<LoaderCircle size={15} className="spin"/>:<Sparkles size={15}/>} {busy?'Detener demostración':'Análisis de demostración'}</button><button className="button primary" onClick={copy}><Copy size={15}/>Copiar cambios</button></div></div>
  </div>;
}
