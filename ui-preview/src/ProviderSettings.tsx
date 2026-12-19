import { useEffect, useRef, useState, type FormEvent } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Switch from '@radix-ui/react-switch';
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, Copy, Eye, EyeOff, Globe2, KeyRound, LoaderCircle, MoreHorizontal, Pencil, Plus, RotateCcw, Search, Settings2, ShieldCheck, Sparkles, Star } from 'lucide-react';
import './provider-settings.css';

type Preset = { id: string; name: string; company: string; model: string; endpoint: string; protocol: string; docs: string; regional?: boolean };
type Configuration = { id: string; presetId: string; name: string; model: string; endpoint: string; protocol: string; key: string; region: string; timeout: string; note: string; saved: boolean };
type Props = { onToast: (message: string) => void; onProviderChange: (provider: string) => void };
const presets: Preset[] = [
  { id: 'openai', name: 'OpenAI', company: 'OpenAI', model: 'gpt-6.1-sol', endpoint: 'https://api.openai.com/v1', protocol: 'responses', docs: 'https://platform.openai.com' },
  { id: 'claude', name: 'Claude', company: 'Anthropic', model: 'claude-sonnet-5-5', endpoint: 'https://api.anthropic.com/v1', protocol: 'anthropic', docs: 'https://platform.claude.com' },
  { id: 'deepseek', name: 'DeepSeek', company: 'DeepSeek', model: 'deepseek-flash', endpoint: 'https://api.deepseek.com', protocol: 'chat', docs: 'https://platform.deepseek.com' },
  { id: 'glm', name: 'GLM', company: 'Zhipu · Z.AI', model: 'glm-4.6v', endpoint: 'https://open.bigmodel.cn/api/paas/v4', protocol: 'chat', docs: 'https://open.bigmodel.cn', regional: true },
  { id: 'kimi', name: 'Kimi', company: 'Moonshot AI', model: 'kimi-k3', endpoint: 'https://api.moonshot.cn/v1', protocol: 'chat', docs: 'https://platform.moonshot.cn', regional: true },
  { id: 'custom', name: 'Servicio personalizado', company: 'Interfaz compatible', model: '', endpoint: '', protocol: 'chat', docs: '' },
];
const presetFor = (id: string) => presets.find(preset => preset.id === id) ?? presets[5];
const fromPreset = (preset: Preset, id = preset.id): Configuration => ({ id, presetId: preset.id, name: preset.name, model: preset.model, endpoint: preset.endpoint, protocol: preset.protocol, key: '', region: 'cn', timeout: '120', note: '', saved: false });
const endpointHost = (endpoint: string) => { try { return new URL(endpoint).host; } catch { return 'Introduce la URL de la API'; } };

function Brand({ id, large = false }: { id: string; large?: boolean }) {
  return <span className={`provider-brand${large ? ' provider-brand-large' : ''}`} data-brand={id}>{id === 'custom' ? <Settings2 size={large ? 24 : 21} strokeWidth={1.65} /> : <img src={`./providers/${id}.svg`} alt="" />}</span>;
}

export default function ProviderSettings({ onToast, onProviderChange }: Props) {
  const [configurations, setConfigurations] = useState<Configuration[]>(() => presets.map(preset => fromPreset(preset)));
  const [defaultId, setDefaultId] = useState('openai');
  const [tab, setTab] = useState<'providers' | 'preferences'>('providers');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Configuration | null>(null);
  const [creating, setCreating] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [error, setError] = useState('');
  const [testing, setTesting] = useState(false);
  const testGeneration = useRef(0);
  const testTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { testGeneration.current++; clearTimeout(testTimer.current); }, []);
  const invalidateTest = () => { testGeneration.current++; clearTimeout(testTimer.current); setTesting(false); setTestResult(''); };
  const [testResult, setTestResult] = useState('');
  const [preferences, setPreferences] = useState({ coordinates: true, quotes: true, language: 'Español (España)' });
  const currentPreset = draft ? presetFor(draft.presetId) : presets[0];
  const openEditor = (configuration?: Configuration) => {
    invalidateTest();
    setCreating(!configuration); setDraft(configuration ? { ...configuration } : fromPreset(presets[0], `configuration-${Date.now()}`));
    setShowKey(false); setAdvanced(false); setError(''); setTestResult('');
  };
  const closeEditor = () => { invalidateTest(); setDraft(null); setError(''); };
  const update = (field: keyof Configuration, value: string) => { invalidateTest(); setDraft(previous => previous ? { ...previous, [field]: value } : previous); setError(''); };
  const selectPreset = (preset: Preset) => { invalidateTest(); setDraft(previous => previous ? fromPreset(preset, previous.id) : null); };
  const save = (event: FormEvent) => {
    event.preventDefault(); if (!draft) return;
    if (!draft.name.trim()) { setError('Escribe un nombre para la configuración.'); return; }
    if (!draft.model.trim()) { setError('Escribe el nombre del modelo.'); return; }
    try { if (!['http:', 'https:'].includes(new URL(draft.endpoint).protocol)) throw new Error(); }
    catch { setError('Introduce una URL HTTP o HTTPS válida.'); return; }
    if (!Number.isFinite(Number(draft.timeout)) || Number(draft.timeout) < 10 || Number(draft.timeout) > 600) { setError('El tiempo de espera de la solicitud debe ser de 10 a 600 segundos.'); return; }
    const saved = { ...draft, name: draft.name.trim(), model: draft.model.trim(), endpoint: draft.endpoint.trim(), saved: true };
    setConfigurations(previous => creating ? [...previous, saved] : previous.map(item => item.id === draft.id ? saved : item));
    if (defaultId === saved.id) onProviderChange(presetFor(saved.presetId).name);
    closeEditor(); onToast(`${saved.name} Configuración guardada en esta sesión`);
  };
  const makeDefault = (configuration: Configuration) => {
    setDefaultId(configuration.id); onProviderChange(presetFor(configuration.presetId).name); onToast(`${configuration.name} es ahora el servicio de análisis predeterminado`);
  };
  const copyEndpoint = async (configuration: Configuration) => {
    if (!configuration.endpoint) { onToast('Falta la URL de la API en esta configuración.'); return; }
    try { await navigator.clipboard.writeText(configuration.endpoint); onToast('URL de la API copiada.'); } catch { onToast('El navegador no permite copiar la URL. Cópiala manualmente desde el editor.'); }
  };
  const resetConfiguration = (configuration: Configuration) => {
    setConfigurations(previous => previous.map(item => item.id === configuration.id ? { ...fromPreset(presetFor(item.presetId), item.id), name: item.name, key: item.key, saved: item.saved } : item));
    onToast('Se han restaurado el modelo, la URL y el protocolo predeterminados. Se conserva la clave.');
  };
  const changeRegion = (region: string) => {
    if (!draft) return;
    invalidateTest();
    const endpoint = draft.presetId === 'glm' ? (region === 'cn' ? 'https://open.bigmodel.cn/api/paas/v4' : 'https://api.z.ai/api/paas/v4') : (region === 'cn' ? 'https://api.moonshot.cn/v1' : 'https://api.moonshot.ai/v1');
    setDraft({ ...draft, region, endpoint });
  };
  const test = () => {
    invalidateTest();
    const generation = testGeneration.current;
    setTesting(true);
    testTimer.current = setTimeout(() => {
      if (generation !== testGeneration.current) return;
      setTesting(false); setTestResult('Se completó la presentación local. No se envió ninguna solicitud al proveedor de servicios.');
    }, 650);
  };
  const filtered = configurations.filter(configuration => `${configuration.name} ${configuration.model} ${configuration.endpoint}`.toLowerCase().includes(query.toLowerCase()));

  return <section className="provider-page">
    {draft ? <form className="provider-edit-page" onSubmit={save}>
      <button className="provider-back-button" type="button" onClick={closeEditor}><ArrowLeft size={16} />Modelos</button>
      <header className="provider-edit-heading"><Brand id={draft.presetId} large /><div><h1>{creating ? 'Añadir configuración' : `Editar ${draft.name}`}</h1><p>{creating ? 'Elige un proveedor e introduce los datos de conexión.' : 'Actualiza el modelo, la URL de la API y la clave de acceso.'}</p></div></header>
      {creating && <section className="provider-edit-section"><h2>Elegir un ajuste predefinido</h2><div className="provider-preset-grid">{presets.map(preset => <button key={preset.id} type="button" onClick={() => selectPreset(preset)} aria-pressed={draft.presetId === preset.id} className={`provider-preset-tile${draft.presetId === preset.id ? ' provider-preset-selected' : ''}`}><Brand id={preset.id} /><span>{preset.name}</span>{draft.presetId === preset.id && <Check size={13} />}</button>)}</div></section>}
      <section className="provider-edit-section"><h2>Información básica</h2><div className="provider-form-group"><div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-config-name">Nombre de configuración</label><p>El nombre que aparece en la lista de servicios.</p></div><input id="provider-config-name" maxLength={48} value={draft.name} onChange={event => update('name', event.target.value)} placeholder="Por ejemplo: mi OpenAI" /></div><div className="provider-form-row"><div className="provider-form-caption"><span>Proveedor</span></div><div className="provider-readonly-value"><Brand id={draft.presetId} /><span>{currentPreset.name}</span>{currentPreset.docs && <a href={currentPreset.docs} target="_blank" rel="noreferrer">Abrir plataforma<ArrowUpRight size={13} /></a>}</div></div></div></section>
      <section className="provider-edit-section"><h2>Ajustes de conexión</h2><div className="provider-form-group">
        {currentPreset.regional && <div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-region">Área de servicio</label><p>Al cambiar de región se actualiza la URL predeterminada.</p></div><div className="provider-select"><select id="provider-region" value={draft.region} onChange={event => changeRegion(event.target.value)}><option value="cn">China continental</option><option value="global">Global</option></select><ChevronDown size={14} /></div></div>}
        <div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-model">Nombre del modelo</label><p>Usa un modelo que admita imágenes.</p></div><input id="provider-model" value={draft.model} onChange={event => update('model', event.target.value)} placeholder="ID del modelo" list={`provider-models-${draft.presetId}`} spellCheck={false} autoComplete="off" /><datalist id={`provider-models-${draft.presetId}`}>{currentPreset.model && <option value={currentPreset.model} />}</datalist></div>
        <div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-protocol">Protocolo de la API</label></div><div className="provider-select"><select id="provider-protocol" value={draft.protocol} onChange={event => update('protocol', event.target.value)}><option value="responses">OpenAI Responses</option><option value="chat">Chat Completions</option><option value="anthropic">Anthropic Messages</option></select><ChevronDown size={14} /></div></div>
        <div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-endpoint">URL de la API</label><p>Introduce la URL base sin la ruta de la petición.</p></div><div className="provider-endpoint-input"><Globe2 size={15} /><input id="provider-endpoint" value={draft.endpoint} onChange={event => update('endpoint', event.target.value)} placeholder="https://api.example.com/v1" spellCheck={false} autoComplete="off" /></div></div>
        <div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-key">Clave de API</label><p>Solo permanece en la sesión de vista previa actual.</p></div><div className="provider-key-input"><input id="provider-key" type={showKey ? 'text' : 'password'} value={draft.key} onChange={event => update('key', event.target.value)} autoComplete="off" placeholder="Introduce la clave de API" spellCheck={false} /><button type="button" onClick={() => setShowKey(value => !value)} aria-label={showKey ? 'Ocultar clave de API' : 'Mostrar clave de API'}>{showKey ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></div>
      </div></section>
      <section className="provider-edit-section"><button type="button" className="provider-advanced-toggle" aria-expanded={advanced} onClick={() => setAdvanced(value => !value)}><Settings2 size={16} /><span>Opciones avanzadas</span><ChevronDown size={15} className={advanced ? 'provider-chevron-open' : ''} /></button>{advanced && <div className="provider-form-group provider-advanced-group"><div className="provider-form-row"><div className="provider-form-caption"><label htmlFor="provider-timeout">Tiempo de espera</label><p>Entre 10 y 600 segundos.</p></div><input id="provider-timeout" type="number" min={10} max={600} value={draft.timeout} onChange={event => update('timeout', event.target.value)} /></div><div className="provider-form-row provider-form-row-textarea"><div className="provider-form-caption"><label htmlFor="provider-note">Instrucciones adicionales</label><p>Se añaden al final del mensaje predeterminado.</p></div><textarea id="provider-note" rows={3} value={draft.note} onChange={event => update('note', event.target.value)} placeholder="Por ejemplo, reserve el nombre del componente y envíe el cambio a la lista." /></div></div>}</section>
      {error && <p className="provider-validation-error" role="alert">{error}</p>}{testResult && <p className="provider-test-result" role="status"><Check size={14} />{testResult}</p>}
      <footer className="provider-editor-footer"><button type="button" className="provider-button provider-button-secondary" disabled={testing} onClick={test}>{testing ? <LoaderCircle className="provider-spin" size={15} /> : <Sparkles size={15} />}{testing ? 'Simulando…' : 'Simular conexión'}</button><div><button type="button" className="provider-button provider-button-secondary" onClick={closeEditor}>Cancelar</button><button type="submit" className="provider-button provider-button-primary"><Check size={15} />Guardar configuración</button></div></footer>
    </form> : <>
      <header className="provider-page-heading"><div><h1>Modelos</h1><p>Gestiona los servicios de IA para analizar capturas y anotaciones.</p></div><button className="provider-button provider-button-primary" onClick={() => openEditor()}><Plus size={16} />Añadir configuración</button></header>
      <div className="provider-toolbar"><div className="provider-tabs" role="tablist" aria-label="Categorías de ajustes del modelo"><button role="tab" aria-selected={tab === 'providers'} className={tab === 'providers' ? 'provider-tab-active' : ''} onClick={() => setTab('providers')}>Proveedor<span>{configurations.length}</span></button><button role="tab" aria-selected={tab === 'preferences'} className={tab === 'preferences' ? 'provider-tab-active' : ''} onClick={() => setTab('preferences')}>Preferencias de análisis</button></div>{tab === 'providers' && <label className="provider-search"><Search size={15} /><input placeholder="Nombre o modelo de búsqueda" aria-label="Buscar proveedor" value={query} onChange={event => setQuery(event.target.value)} /></label>}</div>
      {tab === 'providers' ? <><div className="provider-list-summary"><span>{configurations.length} configuraciones</span><span><KeyRound size={13} />{configurations.filter(configuration => configuration.key.trim()).length} con clave</span></div><div className="provider-list" aria-label="Proveedores">{filtered.map(configuration => <article key={configuration.id} className={`provider-configuration-card${configuration.id === defaultId ? ' provider-card-default' : ''}`}>
        <Brand id={configuration.presetId} /><div className="provider-card-identity"><div><h2>{configuration.name}</h2>{configuration.id === defaultId && <span className="provider-default-badge">Análisis por defecto</span>}</div><p><span>{configuration.model || 'Sin modelo'}</span><span className="provider-meta-dot">·</span><span>{endpointHost(configuration.endpoint)}</span></p></div>
        <span className={`provider-key-status${configuration.key.trim() ? ' provider-key-filled' : ''}`}><span />{configuration.key.trim() ? 'Clave configurada' : 'Sin clave'}</span>
        <div className="provider-card-actions">{configuration.id !== defaultId && <button className="provider-default-button" onClick={() => makeDefault(configuration)} aria-label={`Establecer ${configuration.name} como predeterminado`} title="Establecer como predeterminado"><Star size={15} /></button>}<button className="provider-button provider-button-secondary provider-configure-button" onClick={() => openEditor(configuration)}><Pencil size={14} />{configuration.saved ? 'Editar' : 'Configuración'}</button><DropdownMenu.Root><DropdownMenu.Trigger asChild><button className="provider-more-button" aria-label={`${configuration.name} Más acciones`}><MoreHorizontal size={18} /></button></DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content className="provider-menu" sideOffset={6} align="end">{configuration.id !== defaultId && <DropdownMenu.Item className="provider-menu-item" onSelect={() => makeDefault(configuration)}><Star size={14} />Establecer como predeterminado</DropdownMenu.Item>}<DropdownMenu.Item className="provider-menu-item" onSelect={() => void copyEndpoint(configuration)}><Copy size={14} />Copiar URL de la API</DropdownMenu.Item><DropdownMenu.Separator className="provider-menu-separator" /><DropdownMenu.Item className="provider-menu-item" onSelect={() => resetConfiguration(configuration)}><RotateCcw size={14} />Restaurar valores predeterminados</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root></div>
      </article>)}{filtered.length === 0 && <div className="provider-empty"><Search size={23} /><h2>Sin configuración coincidente</h2><p>Prueba con otro servicio o modelo.</p><button className="provider-button provider-button-secondary" onClick={() => setQuery('')}>Borrar búsqueda</button></div>}</div></> : <div className="provider-preferences"><h2>Análisis de contenido</h2><div className="provider-form-group"><div className="provider-preference-row"><div><strong>Conservar las coordenadas exactas</strong><p>Conserva el desplazamiento, el tamaño y la posición en las anotaciones.</p></div><Switch.Root className="provider-switch" checked={preferences.coordinates} onCheckedChange={value => setPreferences(previous => ({ ...previous, coordinates: value }))} aria-label="Conservar las coordenadas exactas"><Switch.Thumb className="provider-switch-thumb" /></Switch.Root></div><div className="provider-preference-row"><div><strong>Conservar el texto original</strong><p>Las anotaciones originales se citan para reducir la pérdida de información durante el proceso de comprensión.</p></div><Switch.Root className="provider-switch" checked={preferences.quotes} onCheckedChange={value => setPreferences(previous => ({ ...previous, quotes: value }))} aria-label="Conservar el texto original"><Switch.Thumb className="provider-switch-thumb" /></Switch.Root></div><div className="provider-preference-row"><div><label htmlFor="provider-language">Idioma de salida</label><p>Modificar el idioma utilizado por defecto.</p></div><div className="provider-select"><select id="provider-language" value={preferences.language} onChange={event => setPreferences(previous => ({ ...previous, language: event.target.value }))}><option>Español (España)</option><option>简体中文</option><option>English</option><option>Usar el idioma de la anotación</option></select><ChevronDown size={14} /></div></div></div><footer className="provider-preferences-footer"><button className="provider-button provider-button-primary" onClick={() => onToast('Las preferencias de análisis se han guardado en esta sesión')}><Check size={15} />Guardar preferencias</button></footer></div>}
    </>}
    <p className="provider-preview-note"><ShieldCheck size={13} />Vista previa local · Claves solo para esta sesión · Sin llamadas a la API</p>
  </section>;
}
