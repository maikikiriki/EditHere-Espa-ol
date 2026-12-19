import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Switch from '@radix-ui/react-switch';
import { Check, ChevronLeft, CircleHelp, Info, LayoutGrid, Menu, Moon, Palette, Settings2, SlidersHorizontal, Sparkles, Sun, X } from 'lucide-react';
import ProviderSettings from './ProviderSettings';
import Workspace from './Workspace';
import Analysis from './Analysis';

type View = 'workspace' | 'analysis' | 'providers' | 'settings';
type Theme = 'light' | 'dark' | 'system';
const labels: Record<View, string> = {workspace: 'Editor de anotaciones', analysis: 'AI Análisis', providers: 'Modelos', settings: 'Ajustes'};

export default function App() {
  const [view, setView] = useState<View>('providers');
  const [provider, setProvider] = useState('OpenAI');
  const [toast, setToast] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [about, setAbout] = useState(false);
  const [compact, setCompact] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    try { const saved = localStorage.getItem('edithere-preview-theme'); return ['light','dark','system'].includes(saved || '') ? saved as Theme : 'system'; }
    catch { return 'system'; }
  });
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notify = (message: string) => { clearTimeout(toastTimer.current); setToast(message); toastTimer.current = setTimeout(() => setToast(''), 3000); };
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(media.matches); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    window.edithereDesktop?.setTheme?.(dark ? 'dark' : 'light');
    try { localStorage.setItem('edithere-preview-theme', theme); } catch { /* Disabled storage does not block preview. */ }
  }, [theme, dark]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ['1','2','3','4'].includes(event.key)) {
        event.preventDefault(); setView((['workspace','analysis','providers','settings'] as View[])[Number(event.key)-1]);
      }
    };
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler);
  }, []);
  const navigate = (next: View) => { setView(next); document.querySelector('.app-main')?.scrollTo({top: 0}); };

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''} ${compact ? 'density-compact' : ''}`}>
    <header className="desktop-titlebar"><div className="titlebar-identity"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4H2v18h18v-3M7 13l4 4L22 6l-4-4L7 13Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="m15 5 4 4M7 13l-1 5 5-1" stroke="currentColor" strokeWidth="1.7"/></svg><span>EditHere</span></div><span className="titlebar-description">Vista previa de escritorio</span></header>
    <aside className="app-sidebar">
      <div className="sidebar-heading"><strong>EditHere</strong><button className="icon-button" aria-label={collapsed ? 'Ampliar la navegación' : 'Deseche la navegación.'} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <Menu size={17}/> : <ChevronLeft size={17}/>}</button></div>
      <nav className="primary-navigation" aria-label="Navegación principal">
        {([{id:'workspace', icon:LayoutGrid},{id:'analysis', icon:Sparkles},{id:'providers', icon:SlidersHorizontal}] as const).map(({id, icon:Icon}) => <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} aria-label={labels[id]} aria-current={view === id ? 'page' : undefined} title={labels[id]} onClick={() => navigate(id)}><Icon size={19}/><span>{labels[id]}</span></button>)}
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-separator"/><button className={`nav-item ${view === 'settings' ? 'active' : ''}`} aria-label="Ajustes" aria-current={view === 'settings' ? 'page' : undefined} title="Ajustes" onClick={() => navigate('settings')}><Settings2 size={19}/><span>Ajustes</span></button><button className="nav-item" title="Acerca de EditHere" aria-label="Acerca de EditHere" onClick={() => setAbout(true)}><CircleHelp size={19}/><span>Acerca de</span></button><div className="sidebar-footer"><span>0.13.0 Vista previa</span><button className="icon-button theme-shortcut" aria-label={dark ? 'Usar tema claro' : 'Usar tema oscuro'} title={dark ? 'Usar tema claro' : 'Usar tema oscuro'} onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</button></div></div>
    </aside>
    <div className="app-content"><main className={`app-main view-${view}`}>
      <div className="settings-page" hidden={view !== 'providers'}><ProviderSettings onToast={notify} onProviderChange={setProvider}/></div>
      <div hidden={view !== 'workspace'}><Workspace onAnalyze={() => navigate('analysis')} onToast={notify}/></div>
      <div hidden={view !== 'analysis'}><Analysis provider={provider} onSettings={() => navigate('providers')} onBack={() => navigate('workspace')} onToast={notify}/></div>
      <div className="settings-page general-settings" hidden={view !== 'settings'}>
        <div className="page-heading"><h1>Ajustes</h1><p>Ajustar EditHere Apariencia y visualización.</p></div>
        <section className="settings-group"><h2>Apariencia</h2><div className="settings-row"><span className="settings-row-icon"><Palette size={20}/></span><div className="settings-row-label"><strong>Tema de la aplicación</strong><p>Seleccione la luz, la oscuridad o siga la configuración del sistema.</p></div><div className="segmented-control" aria-label="Tema de la aplicación">{([{id:'light',name:'Claro'},{id:'dark',name:'Oscuro'},{id:'system',name:'Seguir al sistema'}] as const).map(option => <button key={option.id} aria-pressed={theme === option.id} className={theme === option.id ? 'selected' : ''} onClick={() => setTheme(option.id)}>{option.name}</button>)}</div></div><div className="settings-row"><span className="settings-row-icon"><SlidersHorizontal size={20}/></span><div className="settings-row-label"><strong>Diseño compacto</strong><p>Reduzca el espaciado de la página y muestre más en la misma ventana.</p></div><Switch.Root className="ui-switch" aria-label="Diseño compacto" checked={compact} onCheckedChange={setCompact}><Switch.Thumb className="ui-switch-thumb"/></Switch.Root></div></section>
        <section className="settings-group"><h2>Acerca de la vista previa</h2><div className="settings-row"><span className="settings-row-icon"><Info size={20}/></span><div className="settings-row-label"><strong>EditHere 0.13.0</strong><p>El prototipo de interfaz de escritorio independiente, que actualmente utiliza datos de demostración, aún no ha accedido al backend del servicio.</p></div><button className="button secondary" onClick={() => setAbout(true)}>Información detallada</button></div></section>
      </div>
    </main></div>
    {toast && <div className="toast" role="status"><Check size={16}/><span>{toast}</span><button className="icon-button" aria-label="Cerrar aviso" onClick={() => setToast('')}><X size={14}/></button></div>}
    <Dialog.Root open={about} onOpenChange={setAbout}><Dialog.Portal><Dialog.Overlay className="dialog-overlay"/><Dialog.Content className="dialog-content about-dialog"><Dialog.Title>EditHere</Dialog.Title><Dialog.Description>0.13.0 · Vista previa de escritorio</Dialog.Description><p>Anote la pantalla, organice la revisión y luego dásela Agent。</p><div className="about-details"><strong>Ámbito de vista previa actual</strong><p>Configuración del modelo, tabla de anotaciones、AI Los ajustes de análisis y color oscuro se pueden experimentar de forma interactiva. El análisis y la detección de conexión utilizan datos de presentación sin llamar al real API；Key Guarde solo en la memoria de proceso actual.</p></div><p className="about-shortcuts">Ctrl + 1 / 2 / 3 / 4 Cambiar la página</p><Dialog.Close className="button primary">Entendido</Dialog.Close><Dialog.Close className="icon-button dialog-close" aria-label="Cerrar información"><X size={17}/></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>
  </div>;
}
