import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowLeft, Check, Copy, FileText, LoaderCircle, Settings2, Sparkles } from 'lucide-react';
import { DemoArtwork } from './Workspace';

const notes = ['El título principal es más grande y conserva el espacio en blanco actual. El color del subtítulo es claro, de modo que el orden de lectura es más claro.','El botón principal se cambia a verde oscuro, y las esquinas redondeadas son más pequeñas. La copia se cambia a「Explorar colección」。','Mueva la silla hacia la derecha un poco y deje más espacio para respirar hacia el lado izquierdo del texto.'];
const example = `Revisión de primera pantalla en casa

1. Nivel de título
Aumentar el título principal de manera adecuada「A quieter kind of home.」，Mantenga la fuente original, dos filas de tipografía y en blanco. El color del subtítulo es claro, de modo que el orden de lectura del título, las instrucciones y los botones son más claros.

2. Estilo de botón
¿De voluntad「EXPLORE THE EDIT」El botón principal se cambia a verde oscuro, la esquina redondeada es pequeña y la copia se cambia a「Explorar colección」。Mantenga un contraste de texto claro.

3. Ubicación de la foto
Mueva la silla derecha hacia la derecha, alinee el borde derecho de la imagen con el límite derecho del contenido de la página y extraiga la distancia que dibuja con el título de la izquierda.`;

export default function Analysis({provider,onSettings,onBack,onToast}:{provider:string;onSettings:()=>void;onBack:()=>void;onToast:(message:string)=>void}) {
  const [output,setOutput] = useState(example);
  const [tab,setTab] = useState<'image'|'notes'>('image');
  const [busy,setBusy] = useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const generate=()=>{if(busy){clearTimeout(timer.current);setBusy(false);return;}setBusy(true);timer.current=setTimeout(()=>{setOutput(example);setBusy(false);onToast('El análisis de demostración se completa y los resultados se pueden editar directamente.');},1500);};
  const copy=async()=>{try{await navigator.clipboard.writeText(output);onToast('Copia de la modificación de texto plano');}catch{onToast('Copiar fallido, por favor seleccione el texto y la copia');}};
  const download=()=>{const url=URL.createObjectURL(new Blob([output],{type:'text/plain;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='EditHere-Comentarios.txt';anchor.click();URL.revokeObjectURL(url);};
  return <div className="analysis-page">
    <div className="page-heading page-heading-with-action"><div><h1>AI Análisis</h1><p>Combine la imagen y las anotaciones para organizar un cambio que se pueda implementar directamente.</p></div><button className="button secondary" onClick={onBack}><ArrowLeft size={15}/>Volver a la anotación</button></div>
    <div className="analysis-layout">
      <section className="analysis-source">
        <div className="panel-heading"><h2>Pantalla y comentarios</h2><span className="badge neutral">Ejemplos de proyectos</span></div>
        <div className="source-tabs" role="tablist" aria-label="Contenido original"><button role="tab" aria-selected={tab==='image'} className={tab==='image'?'active':''} onClick={()=>setTab('image')}>Imagen</button><button role="tab" aria-selected={tab==='notes'} className={tab==='notes'?'active':''} onClick={()=>setTab('notes')}>Anotación <span>3</span></button></div>
        {tab==='image'?<div className="analysis-artwork"><DemoArtwork/><span className="analysis-pin a1">1</span><span className="analysis-pin a2">2</span><span className="analysis-pin a3">3</span></div>:<div className="source-notes">{notes.map((note,index)=><div key={note}><span>{index+1}</span><p>{note}</p></div>)}</div>}
        <div className="source-file"><FileText size={16}/><div><strong>morrow-homepage.png</strong><span>800 × 480 · 3 anotaciones</span></div></div>
        <div className="source-configuration"><span>Análisis de los servicios</span><button className="source-model-button" onClick={onSettings}><img src={`./providers/${['OpenAI','Claude','DeepSeek','GLM','Kimi'].includes(provider)?provider.toLowerCase():'openai'}.svg`} alt=""/><strong>{provider}</strong><Settings2 size={15}/></button></div>
        <p className="source-preview-note">Actualmente muestra ejemplos incorporados. ¿Real API Se llamará después del acceso de fondo.</p>
      </section>
      <section className="analysis-document"><div className="panel-heading"><h2>Comentarios</h2><span className="badge neutral">Se puede editar.</span></div><textarea className="analysis-output" aria-label="Modificaciones que se pueden editar" spellCheck={false} value={output} onChange={event=>setOutput(event.target.value)}/>{busy&&<div className="analysis-progress" role="status"><LoaderCircle className="spin" size={18}/><span>Se está demostrando el proceso de análisis.…</span></div>}<div className="document-footer"><span>Texto sin formato · {output.replace(/\s/g,'').length} Palabra</span><button className="text-button" onClick={download}><ArrowDownToLine size={14}/>Exportar .txt</button></div></section>
    </div>
    <div className="analysis-actions"><span><Check size={15}/>Solo copia el texto, fácil de dar Agent</span><div><button className="button secondary" onClick={generate}>{busy?<LoaderCircle size={15} className="spin"/>:<Sparkles size={15}/>} {busy?'Detener demostración':'Análisis de demostración'}</button><button className="button primary" onClick={copy}><Copy size={15}/>Copia de las enmiendas</button></div></div>
  </div>;
}
