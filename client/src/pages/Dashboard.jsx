import { useEffect, useState } from 'react';
import {
  Cloud, Plus, LayoutDashboard, FolderGit2, Layers, Server, Users, Settings,
  Search, Bell, HelpCircle, RefreshCw, Sparkles, Clock, Trash2, X, LogOut
} from 'lucide-react';
import api from '../api/axios';

export default function Dashboard({ user, onLogout }) {
  const [services, setServices] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeNav, setActiveNav] = useState('DASHBOARD');
  const [topTab, setTopTab] = useState('Infrastructure');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [probingId, setProbingId] = useState(null);

  const [newSvc, setNewSvc] = useState({
    name: '',
    provider: 'AWS',
    region: 'us-east-1',
    version: 'v1.0.0',
    healthUrl: 'https://httpbin.org/status/200',
    monthlyCost: 0
  });

  const fetchData = async () => {
    try {
      const { data } = await api.get('/services');
      setServices(data.services || []);
      setLogs(data.logs || []);
    } catch (err) {
      if (err.response?.status === 401) onLogout();
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await api.post('/services', newSvc);
      setShowModal(false);
      setNewSvc({
        name: '',
        provider: 'AWS',
        region: 'us-east-1',
        version: 'v1.0.0',
        healthUrl: 'https://httpbin.org/status/200',
        monthlyCost: 0
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating service');
    }
  };

  const handleDeployBump = async (svc) => {
    const parts = svc.version.replace('v', '').split('.').map(Number);
    const nextVersion = parts.length === 3
      ? `v${parts[0]}.${parts[1]}.${(parts[2] || 0) + 1}`
      : 'v1.0.1';
    try {
      await api.patch(`/services/${svc._id}/deploy`, { version: nextVersion });
      fetchData();
    } catch (err) {
      alert('Deploy failed');
    }
  };

  const handleProbe = async (id) => {
    setProbingId(id);
    try {
      await api.post(`/services/${id}/probe`);
      await fetchData();
    } finally {
      setProbingId(null);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/services/${id}`);
    fetchData();
  };

  const filteredServices = services.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.provider?.toLowerCase().includes(search.toLowerCase())
  );

  const runningCount = services.filter((s) => s.status === 'RUNNING').length;
  const totalCost = services.reduce((sum, s) => sum + (Number(s.monthlyCost) || 0), 0);

  const providerBadge = (provider) => {
    if (provider === 'GCP') return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    if (provider === 'Azure') return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
    return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  };

  const navItems = [
    { id: 'DASHBOARD', label: 'DASHBOARD', icon: LayoutDashboard },
    { id: 'PROJECTS', label: 'PROJECTS', icon: FolderGit2 },
    { id: 'TEMPLATES', label: 'TEMPLATES', icon: Layers },
    { id: 'ENVIRONMENTS', label: 'ENVIRONMENTS', icon: Server },
    { id: 'TEAM', label: 'TEAM', icon: Users },
    { id: 'SETTINGS', label: 'SETTINGS', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#090d14] text-slate-200 flex font-sans">
      {/* LEFT SIDEBAR */}
      <aside className="w-60 bg-[#0d121b] border-r border-slate-800/80 flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-9 h-9 rounded-lg bg-[#0ea5e9] flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-base leading-tight">DevOpsFlow</div>
              <div className="text-[10px] tracking-widest text-slate-400 uppercase">Cloud Infrastructure</div>
            </div>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-medium text-sm py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 mb-6 transition shadow-md shadow-sky-500/10"
          >
            <Plus className="w-4 h-4" /> New Deployment
          </button>

          <nav className="space-y-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveNav(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wider transition ${
                  activeNav === id
                    ? 'bg-[#162032] text-[#38bdf8] border-l-2 border-[#0ea5e9]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between px-2">
          <div className="truncate">
            <div className="text-xs font-medium text-white truncate">{user?.name || 'DevOps Engineer'}</div>
            <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
          </div>
          <button onClick={onLogout} title="Logout" className="text-slate-400 hover:text-red-400 p-1.5">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-[#0d121b] border-b border-slate-800/80 px-6 flex items-center justify-between gap-4">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
              className="w-full bg-[#131a26] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#0ea5e9]"
            />
          </div>

          <div className="flex items-center gap-6 text-xs font-medium">
            {['Infrastructure', 'Deployments', 'Monitoring'].map((tab) => (
              <button
                key={tab}
                onClick={() => setTopTab(tab)}
                className={`py-4 border-b-2 transition ${
                  topTab === tab
                    ? 'border-[#0ea5e9] text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 text-slate-400 hover:text-white"><Bell className="w-4 h-4" /></button>
            <button className="p-2 text-slate-400 hover:text-white"><HelpCircle className="w-4 h-4" /></button>
            <button
              onClick={() => setShowModal(true)}
              className="bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md"
            >
              Deploy
            </button>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 space-y-6">
            {/* TOP 3 KPI CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#111722] border border-slate-800/90 rounded-xl p-4">
                <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
                  Active Services
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">{runningCount}</span>
                  <span className="text-xs text-slate-400">across {services.length} projects</span>
                </div>
              </div>

              <div className="bg-[#111722] border border-slate-800/90 rounded-xl p-4">
                <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
                  Deployments This Month
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">{logs.length}</span>
                  <span className="text-xs text-emerald-400">+2 from last week</span>
                </div>
              </div>

              <div className="bg-[#111722] border border-slate-800/90 rounded-xl p-4">
                <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
                  Estimated Monthly Cost
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-white">${totalCost}</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    {totalCost === 0 ? 'Free Tier' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Your Projects</h2>
              <button
                onClick={() => setShowModal(true)}
                className="bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> New Project
              </button>
            </div>

            {/* PROJECT CARDS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredServices.map((svc) => {
                const isRunning = svc.status === 'RUNNING';
                return (
                  <div
                    key={svc._id}
                    className="bg-[#111722] border border-slate-800/90 hover:border-slate-700 rounded-xl p-5 flex flex-col justify-between transition"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-base font-bold text-[#38bdf8]">{svc.name}</h3>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleProbe(svc._id)}
                            title="Run Health Probe"
                            className="p-1 text-slate-400 hover:text-sky-400"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${probingId === svc._id ? 'animate-spin' : ''}`} />
                          </button>
                          <button
                            onClick={() => handleDelete(svc._id)}
                            title="Delete Service"
                            className="p-1 text-slate-500 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${providerBadge(svc.provider)}`}>
                          {svc.provider || 'AWS'}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1.5 ${
                            isRunning
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-slate-700/50 text-slate-300'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                          {svc.status}
                        </span>
                        <span className="text-[11px] text-slate-500 ml-auto">{svc.latencyMs} ms</span>
                      </div>

                      <div className="flex items-center gap-1.5 mb-3">
                        {(svc.environments || ['prod', 'staging', 'dev']).map((env) => (
                          <span
                            key={env}
                            className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                              env === 'prod'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : env === 'staging'
                                ? 'bg-amber-500/15 text-amber-400'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {env}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{new Date(svc.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span>•</span>
                        <span className="font-mono text-slate-300">{svc.version}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800/70">
                      <button
                        onClick={() => setSelectedService(svc)}
                        className="bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-xs font-semibold py-2 rounded-lg transition"
                      >
                        Open Canvas
                      </button>
                      <button
                        onClick={() => handleDeployBump(svc)}
                        className="bg-[#1b2434] hover:bg-[#253147] text-slate-200 text-xs font-semibold py-2 rounded-lg transition"
                      >
                        Deploy
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                onClick={() => setShowModal(true)}
                className="min-h-[220px] border-2 border-dashed border-slate-800 hover:border-[#0ea5e9]/60 rounded-xl p-6 flex flex-col items-center justify-center text-center group transition"
              >
                <div className="w-10 h-10 rounded-full bg-slate-800/80 group-hover:bg-[#0ea5e9]/20 flex items-center justify-center text-slate-400 group-hover:text-[#38bdf8] mb-3 transition">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold text-white mb-1">Start a new project</div>
                <p className="text-xs text-slate-400 max-w-[200px]">
                  Quickly deploy your code or infrastructure from our library of templates.
                </p>
              </button>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="xl:col-span-4 space-y-5">
            <div className="bg-[#111722] border border-slate-800/90 rounded-xl p-5">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase mb-4">
                Recent Activity
              </h3>
              <div className="space-y-4">
                {logs.length === 0 ? (
                  <p className="text-xs text-slate-500">No deployment events yet. Create a project to begin.</p>
                ) : (
                  logs.slice(0, 5).map((log) => (
                    <div key={log._id} className="flex items-start gap-2.5 text-xs">
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          log.actionType === 'INCIDENT' ? 'bg-red-400' : 'bg-emerald-400'
                        }`}
                      />
                      <div>
                        <p className="text-slate-300 leading-relaxed">
                          <span className="text-[#38bdf8] font-medium">{log.serviceName}</span> {log.message}
                        </p>
                        <span className="text-[11px] text-slate-500">
                          {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#0e2233] to-[#111722] border border-sky-500/30 rounded-xl p-5">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#38bdf8] uppercase mb-2">
                <Sparkles className="w-4 h-4" /> Optimized Advice
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {services.length > 0
                  ? `Switching ${services[0].name} (${services[0].provider}) to ARM/Graviton instances could reduce compute latency and save up to 20% monthly.`
                  : 'Add your first microservice endpoint to enable automated latency probing and cost optimization insights.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* NEW DEPLOYMENT MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111722] border border-slate-800 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Deploy New Service</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateService} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Service Name</label>
                <input
                  required
                  placeholder="api-backend"
                  value={newSvc.name}
                  onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })}
                  className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Cloud Provider</label>
                  <select
                    value={newSvc.provider}
                    onChange={(e) => setNewSvc({ ...newSvc, provider: e.target.value })}
                    className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="AWS">AWS</option>
                    <option value="GCP">GCP</option>
                    <option value="Azure">Azure</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Release Version</label>
                  <input
                    value={newSvc.version}
                    onChange={(e) => setNewSvc({ ...newSvc, version: e.target.value })}
                    className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Health Check URL</label>
                <input
                  required
                  type="url"
                  value={newSvc.healthUrl}
                  onChange={(e) => setNewSvc({ ...newSvc, healthUrl: e.target.value })}
                  className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <button className="w-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold py-2.5 rounded-lg mt-2">
                Launch Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* OPEN CANVAS MODAL */}
      {selectedService && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#111722] border border-slate-800 rounded-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#38bdf8]">{selectedService.name} — Topology Canvas</h3>
                <p className="text-xs text-slate-400">{selectedService.provider} • {selectedService.region}</p>
              </div>
              <button onClick={() => setSelectedService(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#090d14] border border-slate-800 rounded-lg p-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between"><span className="text-slate-400">Endpoint:</span><span className="text-white">{selectedService.healthUrl}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Active Build:</span><span className="text-sky-400">{selectedService.version}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Probe Latency:</span><span className="text-emerald-400">{selectedService.latencyMs} ms</span></div>
              <div className="flex justify-between"><span className="text-slate-400">State:</span><span>{selectedService.status}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}