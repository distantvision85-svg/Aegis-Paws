
import React, { useState, useRef, useEffect } from 'react';
import { 
  Shield, 
  Dog, 
  Cat, 
  Ruler, 
  Layers, 
  FileText, 
  Camera, 
  ChevronRight, 
  ChevronLeft,
  Hammer,
  Cpu,
  Settings,
  Activity,
  Eye,
  Map,
  Microscope,
  Download,
  X,
  Info,
  Maximize2,
  Box,
  Check,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { ProjectState, ArmorStyle, MaterialGauge, PetMeasurements, LayoutView, FabricationSettings, AnatomicalNodes } from './types';
import { ARMOR_STYLE_DATA, ARMOR_PARTS, FELINE_DRAWING_STEPS } from './constants';
import { analyzePetPhoto } from './services/geminiService';
import { BlueprintRenderer } from './components/BlueprintRenderer';

const App: React.FC = () => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [draftingTab, setDraftingTab] = useState<'parts' | 'guide'>('parts');
  
  const [project, setProject] = useState<ProjectState>(() => {
    try {
      const saved = localStorage.getItem('aegis_project_active');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Corrupted saved project state ignored:', e);
    }
    
    return {
      id: `AP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      petName: 'Henrie',
      measurements: {
        neckCircumference: 9,
        chestGirth: 16,
        backLength: 14,
        legLength: 10,
        weight: 11,
        species: 'cat',
        breed: 'Adult Male'
      },
      style: ArmorStyle.GOTHIC,
      gauge: MaterialGauge.G24,
      activePartId: 'FR-01A',
      activeView: LayoutView.GHOST,
      settings: {
        seamLap: 0.25,
        hemWidth: 0.1875,
        beadRadius: 0.125,
        showGrid: true,
        materialType: 'Steel'
      }
    };
  });

  useEffect(() => {
    try {
      const { photoUrl: _omitPhoto, ...persistable } = project;
      localStorage.setItem('aegis_project_active', JSON.stringify(persistable));
    } catch (e) {
      console.warn('Failed to persist project state:', e);
    }
  }, [project]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const measurementsRef = useRef(project.measurements);
  useEffect(() => {
    measurementsRef.current = project.measurements;
  }, [project.measurements]);

  const updateMeasurements = (key: keyof PetMeasurements, value: any) => {
    setProject(prev => ({
      ...prev,
      measurements: { ...prev.measurements, [key]: value }
    }));
  };

  const handleCommitExport = () => {
    const slug = (project.petName || 'aegis-project').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const jsonBlob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);
    const a = document.createElement('a');
    a.href = jsonUrl;
    a.download = `${slug}-${project.activePartId}.json`;
    a.click();
    URL.revokeObjectURL(jsonUrl);

    const svgEl = document.querySelector('svg');
    if (svgEl) {
      const svgText = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const b = document.createElement('a');
      b.href = svgUrl;
      b.download = `${slug}-${project.activePartId}.svg`;
      b.click();
      URL.revokeObjectURL(svgUrl);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setProject(prev => ({ ...prev, photoUrl: base64 }));
      setLoading(true);
      const results = await analyzePetPhoto(base64, measurementsRef.current);
      
      setProject(prev => ({ 
        ...prev, 
        analysisResults: results.summary,
        anatomicalNodes: results.nodes 
      }));
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const activePart = ARMOR_PARTS.find(p => p.id === project.activePartId);
  const styleInfo = ARMOR_STYLE_DATA[project.style];

  const steps = [
    { id: 0, label: '01. MEASURE', icon: Ruler },
    { id: 1, label: '02. STYLE', icon: Layers },
    { id: 2, label: '03. CUSTOMIZE', icon: Hammer },
    { id: 3, label: '04. DRAFTING', icon: FileText }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#020617] text-slate-200 selection:bg-indigo-500/30 font-sans overflow-hidden">
      {/* Integrated Header */}
      <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 md:px-6 z-50 shrink-0">
        <div className="flex items-center gap-4 lg:gap-8 overflow-hidden shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <div className="flex flex-col">
              <span className="text-[10px] mono font-black text-white uppercase tracking-tighter truncate leading-none">Aegis_Fab</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[7px] mono text-slate-500 uppercase font-black tracking-widest">Live_v0.0.3</span>
              </div>
            </div>
          </div>
          <div className="h-8 w-[1px] bg-slate-800 hidden lg:block" />
          <div className="hidden lg:flex flex-col shrink-0">
            <span className="text-[8px] mono text-slate-500 font-black uppercase tracking-[0.2em] leading-none">Active_Subject</span>
            <span className="text-[10px] mono text-indigo-400 font-black uppercase tracking-widest mt-1">{project.petName || 'UNNAMED'}</span>
          </div>
        </div>
        
        <nav className="flex-1 flex items-center h-full overflow-x-auto no-scrollbar mx-4">
          {steps.map((item) => (
            <button
              key={item.id}
              onClick={() => setStep(item.id)}
              disabled={item.id > 0 && !project.petName}
              className={`flex-1 h-full flex items-center justify-center gap-2 px-3 md:px-5 transition-all border-b-2 font-black mono text-[9px] md:text-[10px] uppercase tracking-tight whitespace-nowrap disabled:opacity-20 ${
                step === item.id 
                ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'
              }`}
            >
              <item.icon className="w-3 h-3" />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <button onClick={() => setShowSettings(!showSettings)} className={`p-2 transition-colors ${showSettings ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute inset-0 blueprint-bg opacity-10 pointer-events-none" />
        
        <main className="flex-1 overflow-y-auto relative z-10 p-4 md:p-10 custom-scrollbar">
          {step === 0 && (
            <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
              <header className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase leading-none">Anatomical_Registry</h2>
                  <p className="text-slate-500 mono text-[9px] mt-1 uppercase tracking-[0.2em] font-black italic">Target unit skeletal metrics</p>
                </div>
              </header>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                  <div className="p-5 bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
                    <div className="flex gap-3">
                      <button onClick={() => updateMeasurements('species', 'dog')} className={`flex-1 p-3 border transition-all flex items-center justify-center gap-2 ${project.measurements.species === 'dog' ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                        <Dog className="w-4 h-4" /> <span className="text-[10px] mono font-black uppercase">Canine</span>
                      </button>
                      <button onClick={() => updateMeasurements('species', 'cat')} className={`flex-1 p-3 border transition-all flex items-center justify-center gap-2 ${project.measurements.species === 'cat' ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                        <Cat className="w-4 h-4" /> <span className="text-[10px] mono font-black uppercase">Feline</span>
                      </button>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] mono text-slate-500 font-black uppercase">Unit_Identifier</label>
                      <input type="text" value={project.petName} onChange={(e) => setProject(p => ({ ...p, petName: e.target.value }))} className="w-full bg-slate-950 border border-slate-800 p-3 focus:border-indigo-500 focus:outline-none text-white text-sm mono font-black" placeholder="IDENT_STRING" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[{ key: 'neckCircumference', label: 'Neck Cir.' }, { key: 'chestGirth', label: 'Chest Girth' }, { key: 'backLength', label: 'Body Length' }, { key: 'legLength', label: 'Stride' }].map((item) => (
                      <div key={item.key} className="p-4 bg-slate-900 border border-slate-800 space-y-2 hover:border-indigo-500 transition-all">
                        <label className="text-[9px] mono text-slate-500 font-black uppercase">{item.label}</label>
                        <div className="flex items-end gap-2">
                          <input type="number" step="0.5" value={project.measurements[item.key as keyof PetMeasurements] || ''} onChange={(e) => updateMeasurements(item.key as keyof PetMeasurements, parseFloat(e.target.value) || 0)} className="w-full bg-transparent border-none text-xl md:text-2xl font-black text-white focus:outline-none mono" />
                          <span className="text-[10px] mono text-slate-600 font-black uppercase mb-1">IN</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-4 h-full flex flex-col gap-4">
                  <div className="bg-slate-900 border border-slate-800 flex-1 relative flex flex-col items-center justify-center p-8 text-center shadow-xl overflow-hidden">
                    {project.photoUrl ? (
                      <div className="relative w-full h-full group">
                        <img src={project.photoUrl} className="w-full h-full object-cover opacity-50 grayscale" />
                        <div className="absolute inset-0 border border-dashed border-indigo-500/50 animate-pulse" />
                        <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-2 right-2 p-2 bg-indigo-600 rounded-full text-white shadow-lg z-20"><Camera className="w-4 h-4" /></button>
                        {project.anatomicalNodes && (
                          <div className="absolute top-2 left-2 px-2 py-1 bg-green-600 text-[8px] mono font-black text-white uppercase rounded-none">
                            Biometric_Nodes_Locked
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <Camera className="w-10 h-10 text-indigo-400 mb-4" />
                        <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black mono transition-all uppercase tracking-widest">Vision_Input_Scan</button>
                      </>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
              <header className="border-b border-slate-800 pb-4">
                <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase leading-none">Style_Archetypes</h2>
              </header>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                {Object.entries(ARMOR_STYLE_DATA).map(([style, data]) => (
                  <button key={style} onClick={() => setProject(p => ({ ...p, style: style as ArmorStyle }))} className={`text-left border-2 transition-all p-1 relative min-h-[160px] ${project.style === style ? 'bg-indigo-600 border-indigo-400' : 'bg-slate-900 border-slate-800 hover:border-slate-600'}`}>
                    <div className={`p-4 space-y-4 flex flex-col h-full ${project.style === style ? 'bg-[#020617]' : 'bg-transparent'}`}>
                      <h3 className="text-sm font-black text-white uppercase tracking-tighter">{style}</h3>
                      <p className="text-[10px] text-slate-500 leading-tight uppercase mono font-bold italic line-clamp-2">{data.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300 py-10">
              <header className="text-center border-b border-slate-800 pb-4">
                <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase leading-none">Material_Calibration</h2>
              </header>
              <div className="bg-slate-900 border border-slate-800 p-8 shadow-xl">
                <div className="grid grid-cols-2 gap-6">
                  {[22, 24, 26, 28].map(g => (
                    <button key={g} onClick={() => setProject(p => ({ ...p, gauge: g as MaterialGauge }))} className={`p-10 border-2 text-center transition-all ${project.gauge === g ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-600'}`}>
                      <div className="text-4xl font-black">{g}G</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="h-full flex flex-col animate-in zoom-in-95 duration-500 overflow-hidden min-h-[500px]">
              <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 border-b border-slate-800 pb-3">
                <div className="overflow-hidden">
                  <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase leading-none truncate">Drafting_Suite</h2>
                </div>
                
                <div className="flex items-center gap-3 w-full lg:w-auto">
                  <div className="flex-1 lg:flex-none flex bg-slate-900 border border-slate-800 p-1 shadow-lg shrink-0 overflow-x-auto no-scrollbar">
                    {[
                      { id: LayoutView.GHOST, icon: Eye, label: 'WIRE_REPLICA' },
                      { id: LayoutView.PATTERN, icon: Map, label: 'FLAT_PAT' },
                    ].map(view => (
                      <button 
                        key={view.id} 
                        onClick={() => setProject(p => ({ ...p, activeView: view.id }))} 
                        className={`flex-1 flex items-center justify-center gap-2 px-3 md:px-5 py-2 text-[9px] md:text-[10px] mono font-black transition-all uppercase tracking-widest whitespace-nowrap ${project.activeView === view.id ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        <view.icon className="w-3 md:w-4 h-3 md:h-4" /> {view.label}
                      </button>
                    ))}
                  </div>
                  
                  <button onClick={handleCommitExport} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-[10px] font-black mono transition-all uppercase tracking-widest shadow-lg shrink-0">
                    Commit <Download className="w-3 h-3" />
                  </button>
                </div>
              </header>

              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 min-h-0 overflow-hidden">
                <div className="lg:col-span-3 space-y-4 flex flex-col overflow-hidden">
                  <div className="bg-slate-900 border border-slate-800 flex-1 overflow-hidden shadow-xl flex flex-col">
                    <div className="flex border-b border-slate-800 shrink-0">
                      <button 
                        onClick={() => setDraftingTab('parts')} 
                        className={`flex-1 py-2 text-[8px] mono font-black uppercase tracking-widest flex items-center justify-center gap-2 ${draftingTab === 'parts' ? 'bg-indigo-600/10 text-indigo-400' : 'text-slate-600 hover:text-slate-400'}`}
                      >
                        <Layers className="w-3 h-3" /> Parts
                      </button>
                      <button 
                        onClick={() => setDraftingTab('guide')} 
                        className={`flex-1 py-2 text-[8px] mono font-black uppercase tracking-widest flex items-center justify-center gap-2 border-l border-slate-800 ${draftingTab === 'guide' ? 'bg-indigo-600/10 text-indigo-400' : 'text-slate-600 hover:text-slate-400'}`}
                      >
                        <BookOpen className="w-3 h-3" /> Guide
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                      {draftingTab === 'parts' ? (
                        <div className="space-y-1">
                          {ARMOR_PARTS.map(part => (
                            <button key={part.id} onClick={() => setProject(p => ({ ...p, activePartId: part.id }))} className={`w-full text-left p-3 border transition-all flex items-center justify-between group ${project.activePartId === part.id ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' : 'bg-[#020617] border-slate-800 text-slate-500'}`}>
                              <div className="overflow-hidden">
                                <div className="text-[8px] mono opacity-40 uppercase font-black">{part.id}</div>
                                <div className="text-[10px] font-black uppercase mt-0.5 truncate">{part.name.split(' (')[0]}</div>
                              </div>
                              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${project.activePartId === part.id ? 'translate-x-1' : ''}`} />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <h4 className="text-[9px] mono text-indigo-400 font-black uppercase tracking-widest italic border-b border-indigo-500/20 pb-2">Anatomical_Methodology</h4>
                          {FELINE_DRAWING_STEPS.map(item => (
                            <div key={item.step} className="space-y-1 group">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] mono font-black text-indigo-500/60 group-hover:text-indigo-400 transition-colors">{item.step}.</span>
                                <span className="text-[10px] mono font-black text-slate-300 uppercase tracking-tight">{item.title}</span>
                              </div>
                              <p className="text-[8px] mono text-slate-500 leading-relaxed uppercase">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {project.analysisResults && (
                    <div className="bg-indigo-900/10 border border-indigo-500/20 p-4 shadow-xl overflow-hidden shrink-0">
                      <div className="flex items-center gap-2 mb-2 text-indigo-400">
                        <Microscope className="w-3 h-3" />
                        <h4 className="text-[9px] mono font-black uppercase tracking-widest italic">Anatomy_Calibration</h4>
                      </div>
                      <div className="text-[8px] mono text-slate-400 uppercase leading-relaxed max-h-[120px] overflow-y-auto custom-scrollbar">
                        {project.analysisResults}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-9 h-full flex flex-col min-h-0 overflow-hidden">
                  <div className="flex-1 shadow-2xl border border-slate-800 relative bg-[#020617] min-h-[400px]">
                     <BlueprintRenderer project={project} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[90] flex items-center justify-center p-4" onClick={() => setShowSettings(false)}>
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs mono font-black uppercase tracking-widest text-indigo-400">Fabrication_Settings</h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white text-xs mono uppercase">Close</button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[10px] mono uppercase">
              <label className="space-y-1">
                <span className="text-slate-400">Seam Lap (in)</span>
                <input
                  type="number"
                  step="0.0625"
                  value={project.settings.seamLap}
                  onChange={(e) => setProject(p => ({ ...p, settings: { ...p.settings, seamLap: parseFloat(e.target.value) || 0 } }))}
                  className="w-full bg-slate-950 border border-slate-700 px-2 py-1.5 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Hem Width (in)</span>
                <input
                  type="number"
                  step="0.0625"
                  value={project.settings.hemWidth}
                  onChange={(e) => setProject(p => ({ ...p, settings: { ...p.settings, hemWidth: parseFloat(e.target.value) || 0 } }))}
                  className="w-full bg-slate-950 border border-slate-700 px-2 py-1.5 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Bead Radius (in)</span>
                <input
                  type="number"
                  step="0.0625"
                  value={project.settings.beadRadius}
                  onChange={(e) => setProject(p => ({ ...p, settings: { ...p.settings, beadRadius: parseFloat(e.target.value) || 0 } }))}
                  className="w-full bg-slate-950 border border-slate-700 px-2 py-1.5 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Material</span>
                <select
                  value={project.settings.materialType}
                  onChange={(e) => setProject(p => ({ ...p, settings: { ...p.settings, materialType: e.target.value as any } }))}
                  className="w-full bg-slate-950 border border-slate-700 px-2 py-1.5 text-white"
                >
                  <option value="Steel">Steel</option>
                  <option value="Aluminum">Aluminum</option>
                  <option value="Titanium">Titanium</option>
                </select>
              </label>
            </div>
            <label className="flex items-center gap-2 text-[10px] mono uppercase text-slate-300">
              <input
                type="checkbox"
                checked={project.settings.showGrid}
                onChange={(e) => setProject(p => ({ ...p, settings: { ...p.settings, showGrid: e.target.checked } }))}
              />
              Show Blueprint Grid
            </label>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
              <button
                onClick={() => { try { localStorage.removeItem('aegis_paws_proxy_auth'); } catch {} }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] mono uppercase"
              >
                Clear Proxy Auth
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] mono font-black uppercase"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl z-[100] flex flex-col items-center justify-center p-6 text-center">
          <div className="relative mb-8">
             <div className="w-14 h-14 md:w-16 md:h-16 border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
             <div className="absolute inset-0 flex items-center justify-center">
               <Shield className="w-6 h-6 text-indigo-400 animate-pulse" />
             </div>
          </div>
          <div className="text-sm mono text-indigo-400 animate-pulse tracking-[0.4em] uppercase font-black">Synthesizing_Matrix</div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #020617; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #4f46e5; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
