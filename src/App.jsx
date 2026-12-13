import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./services/api.js";
import OperationsPage from "./components/OperationsPage.jsx";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays,
  Check, ChevronDown, CircleHelp, ClipboardList, Clock3, Download, FileText,
  Filter, Headset, LayoutDashboard, Menu, MoreHorizontal, Package, Plus,
  Search, Settings, ShieldCheck, TrendingUp, Users, Wallet, Wrench, X,
  MapPin, Phone, IndianRupee, Camera, CheckCircle2, CircleAlert
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const initialLeads = [
  { id: "SW-LD-1024", name: "Aarif Traders", phone: "+91 98765 43210", location: "Malegaon Camp", service: "4 Camera Installation", source: "Referral", status: "Site visit", value: 18500, date: "Today", followUp: "2026-12-13", notes: "Confirm site visit time" },
  { id: "SW-LD-1023", name: "Patil Residence", phone: "+91 98230 11445", location: "Soygaon", service: "Home CCTV Setup", source: "Phone", status: "Quotation sent", value: 14200, date: "Today", followUp: "2026-12-14", notes: "Call to discuss quotation" },
  { id: "SW-LD-1022", name: "Metro Garments", phone: "+91 97654 22110", location: "Malegaon", service: "8 Camera Installation", source: "Instagram", status: "New", value: 36000, date: "Yesterday", followUp: "", notes: "" },
  { id: "SW-LD-1021", name: "Khan Clinic", phone: "+91 98900 55120", location: "Malegaon Camp", service: "CCTV Repair", source: "Google", status: "Contacted", value: 2500, date: "Yesterday", followUp: "2026-12-15", notes: "Ask for camera model" },
  { id: "SW-LD-1020", name: "Shree Medical", phone: "+91 90110 33445", location: "Malegaon", service: "2 Camera Installation", source: "Referral", status: "Won", value: 10500, date: "12 Dec", followUp: "", notes: "" }
];

const revenueData = [
  { month: "Jul", revenue: 42000 }, { month: "Aug", revenue: 58000 },
  { month: "Sep", revenue: 51000 }, { month: "Oct", revenue: 73000 },
  { month: "Nov", revenue: 68000 }, { month: "Dec", revenue: 91000 }
];

const navGroups = [
  { label: "OVERVIEW", items: [{ id: "Dashboard", icon: LayoutDashboard }, { id: "Leads", icon: Users }, { id: "Website Enquiries", icon: Headset }, { id: "Customers", icon: Users }, { id: "Projects", icon: BriefcaseBusiness }] },
  { label: "OPERATIONS", items: [{ id: "Quotations", icon: FileText }, { id: "Inventory", icon: Package }, { id: "Service & AMC", icon: Wrench }, { id: "Technicians", icon: Headset }] },
  { label: "MANAGEMENT", items: [{ id: "Finance", icon: Wallet }, { id: "Reports", icon: Activity }, { id: "Settings", icon: Settings }] }
];

const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
const statusClass = (status) => status.toLowerCase().replaceAll(" ", "-");

function mapLead(row) {
  return {
    id: row.lead_code,
    dbId: row.id,
    name: row.customer_name,
    phone: row.phone,
    location: row.location,
    service: row.service_required,
    source: row.lead_source,
    status: row.status,
    value: Number(row.estimated_value || 0),
    date: row.created_at ? new Date(row.created_at).toLocaleDateString("en-IN") : "",
    followUp: row.next_follow_up ? String(row.next_follow_up).slice(0, 10) : "",
    notes: row.notes || ""
  };
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [token, setToken] = useState(() => localStorage.getItem("swastik_token") || "");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("swastik_user") || "null"); } catch { return null; }
  });
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem("swastik_token")));
  const [loginError, setLoginError] = useState("");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [pageLoading, setPageLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [customers, setCustomers] = useState([]);
  const [chatbotEnquiries, setChatbotEnquiries] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerModal, setCustomerModal] = useState(false);
  const [customerForm, setCustomerForm] = useState({ fullName: "", phone: "", email: "", location: "Malegaon", address: "", customerType: "Residential", notes: "" });
  const [form, setForm] = useState({ name: "", phone: "", location: "Malegaon", service: "CCTV Installation", source: "Phone", value: "", followUp: "", notes: "" });

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const loadChatbotEnquiries = async (authToken = token) => {
    if (!authToken) return;
    try { const result = await apiRequest("/chatbot/enquiries", { token: authToken }); setChatbotEnquiries(result.enquiries || []); }
    catch (error) { setPageError(error.message); }
  };

  useEffect(() => { if (active === "Website Enquiries" && token) loadChatbotEnquiries(token); }, [active, token]);

  const loadCustomers = async (authToken = token) => {
    if (!authToken) return;
    setPageLoading(true);
    setPageError("");
    try {
      const result = await apiRequest("/customers", { token: authToken });
      setCustomers(result.customers || []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setPageLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("swastik_token");
    localStorage.removeItem("swastik_user");
    setToken("");
    setUser(null);
    setLeads([]);
    setActive("Dashboard");
    notify("You have been signed out");
  };

  const loadLeads = async (authToken = token) => {
    if (!authToken) return;
    setPageLoading(true);
    setPageError("");
    try {
      const result = await apiRequest("/leads", { token: authToken });
      setLeads((result.leads || []).map(mapLead));
    } catch (error) {
      setPageError(error.message);
      if (/token|session|authentication/i.test(error.message)) logout();
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      if (!token) { setAuthLoading(false); return; }
      try {
        const result = await apiRequest("/auth/me", { token });
        if (!cancelled) {
          setUser(result.user);
          localStorage.setItem("swastik_user", JSON.stringify(result.user));
          await loadLeads(token);
          await loadCustomers(token);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem("swastik_token");
          localStorage.removeItem("swastik_user");
          setToken("");
          setUser(null);
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    }
    verifySession();
    return () => { cancelled = true; };
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");
    setAuthLoading(true);
    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(loginForm)
      });
      localStorage.setItem("swastik_token", result.token);
      localStorage.setItem("swastik_user", JSON.stringify(result.user));
      setToken(result.token);
      setUser(result.user);
      setLoginForm({ email: "", password: "" });
      await loadLeads(result.token);
      await loadCustomers(result.token);
    } catch (error) {
      setLoginError(error.message || "Unable to sign in");
    } finally {
      setAuthLoading(false);
    }
  };

  const filteredLeads = useMemo(() => leads.filter((lead) => {
    const matchesSearch = [lead.name, lead.phone, lead.id, lead.location].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || lead.status === filter;
    return matchesSearch && matchesFilter;
  }), [leads, search, filter]);

  const addLead = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    try {
      const result = await apiRequest("/leads", {
        method: "POST",
        token,
        body: JSON.stringify({
          customerName: form.name,
          phone: form.phone,
          location: form.location,
          serviceRequired: form.service,
          leadSource: form.source,
          estimatedValue: Number(form.value || 0),
          nextFollowUp: form.followUp || null,
          notes: form.notes
        })
      });
      setLeads(current => [mapLead(result.lead), ...current]);
      setForm({ name: "", phone: "", location: "Malegaon", service: "CCTV Installation", source: "Phone", value: "", followUp: "", notes: "" });
      setModal(false);
      setActive("Leads");
      notify("Lead saved to database");
    } catch (error) {
      notify(error.message || "Unable to save lead");
    }
  };

  const createCustomer = async (event) => {
    event.preventDefault();
    try {
      const result = await apiRequest("/customers", {
        method: "POST",
        token,
        body: JSON.stringify(customerForm)
      });
      setCustomers(current => [result.customer, ...current]);
      setCustomerForm({ fullName: "", phone: "", email: "", location: "Malegaon", address: "", customerType: "Residential", notes: "" });
      setCustomerModal(false);
      notify("Customer saved to database");
    } catch (error) {
      notify(error.message || "Unable to save customer");
    }
  };

  const updateLeadStatus = async (id, status) => {
    const lead = leads.find(item => item.id === id);
    if (!lead) return;
    try {
      await apiRequest(`/leads/${lead.dbId}/status`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ status })
      });
      setLeads(current => current.map(item => item.id === id ? { ...item, status } : item));
      notify("Lead status updated");
    } catch (error) {
      notify(error.message || "Unable to update lead");
    }
  };

  const exportLeads = () => {
    const csv = ["Lead ID,Customer,Phone,Location,Service,Source,Status,Value,Follow-up,Notes", ...leads.map(l => [l.id,l.name,l.phone,l.location,l.service,l.source,l.status,l.value,l.followUp,l.notes].map(v => `"${String(v ?? "").replaceAll('"','""')}"`).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "swastik-leads.csv"; a.click(); URL.revokeObjectURL(url);
    notify("Database leads exported");
  };

  if (authLoading) return <div className="auth-screen"><div className="auth-card"><div className="brand-mark"><ShieldCheck size={27}/></div><h1>Swastik Infotech</h1><p>Checking your secure session...</p></div></div>;
  if (!token || !user) return <LoginPage form={loginForm} setForm={setLoginForm} onSubmit={handleLogin} error={loginError} loading={authLoading}/>;

  return (
    <div className="app-shell">
      {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={25} strokeWidth={2.2} /></div>
          <div><div className="brand-name">SWASTIK</div><div className="brand-sub">INFOTECH</div></div>
          <button className="mobile-close icon-btn" onClick={() => setMobileNav(false)}><X size={18}/></button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">S</div>
          <div className="workspace-copy"><strong>Swastik Infotech</strong><span>Malegaon workspace</span></div>
          <ChevronDown size={15} />
        </div>
        <nav className="side-nav">
          {navGroups.map(group => <div className="nav-group" key={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.items.map(item => {
              const Icon = item.icon;
              return <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => { setActive(item.id); setMobileNav(false); }}>
                <Icon size={18} /><span>{item.id}</span>
                {item.id === "Leads" && <span className="nav-count">{leads.filter(l => l.status !== "Won" && l.status !== "Lost").length}</span>}
              </button>;
            })}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Keep your business moving with a little help.</p><button onClick={() => notify("Help centre will be available in a later milestone")}>Visit help centre <span>→</span></button></div>
          <div className="profile-mini"><div className="profile-avatar">{(user.name || "A").slice(0,1).toUpperCase()}</div><div><strong>{user.name}</strong><span>{user.role}</span></div><button className="icon-btn" title="Sign out" onClick={logout}><X size={17}/></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={21}/></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="system-status"><span className="pulse-dot"/> Connected to database</div>
            <button className="icon-btn notification-btn" onClick={() => loadLeads()} title="Refresh leads"><Bell size={19}/></button>
            <div className="top-avatar">{(user.name || "A").slice(0,1).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          {pageError && <div className="info-strip error-strip"><CircleAlert size={16}/><span>{pageError}</span><button onClick={() => loadLeads()}>Retry</button></div>}
          {pageLoading && <div className="loading-strip">Loading records from database...</div>}
          {active === "Dashboard" ? <Dashboard leads={leads} onAdd={() => setModal(true)} onNavigate={setActive} /> :
            active === "Leads" ? <LeadsPage leads={filteredLeads} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} onAdd={() => setModal(true)} onExport={exportLeads} onStatus={updateLeadStatus} /> :
            active === "Website Enquiries" ? <ChatbotEnquiriesPage enquiries={chatbotEnquiries} onRefresh={() => loadChatbotEnquiries()} /> :
            active === "Customers" ? <CustomersPage customers={customers.filter(c => [c.full_name,c.phone,c.customer_code,c.location].join(" ").toLowerCase().includes(customerSearch.toLowerCase()))} search={customerSearch} setSearch={setCustomerSearch} onAdd={() => setCustomerModal(true)} /> :
            ["Projects","Technicians","Inventory"].includes(active) ? <OperationsPage module={active} token={token} customers={customers} /> :
            <PlaceholderPage name={active} onAdd={() => setModal(true)} />}
        </div>
      </main>

      {customerModal && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setCustomerModal(false)}>
        <form className="modal-card" onSubmit={createCustomer}>
          <div className="modal-head"><div><span className="eyebrow">CUSTOMER DIRECTORY</span><h2>Add customer</h2><p>Save a customer profile to your database.</p></div><button type="button" className="icon-btn" onClick={() => setCustomerModal(false)}><X size={20}/></button></div>
          <div className="form-grid">
            <label>Customer name *<input required value={customerForm.fullName} onChange={e => setCustomerForm({...customerForm,fullName:e.target.value})} placeholder="Customer / business name"/></label>
            <label>Phone number *<input required value={customerForm.phone} onChange={e => setCustomerForm({...customerForm,phone:e.target.value})} placeholder="+91"/></label>
            <label>Email<input type="email" value={customerForm.email} onChange={e => setCustomerForm({...customerForm,email:e.target.value})} placeholder="Optional"/></label>
            <label>Customer type<select value={customerForm.customerType} onChange={e => setCustomerForm({...customerForm,customerType:e.target.value})}><option>Residential</option><option>Commercial</option></select></label>
            <label>Location<input value={customerForm.location} onChange={e => setCustomerForm({...customerForm,location:e.target.value})}/></label>
            <label>Address<input value={customerForm.address} onChange={e => setCustomerForm({...customerForm,address:e.target.value})} placeholder="Area, street, landmark"/></label>
            <label className="full-field">Notes<textarea rows="3" value={customerForm.notes} onChange={e => setCustomerForm({...customerForm,notes:e.target.value})} placeholder="Customer preferences or details"/></label>
          </div>
          <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={() => setCustomerModal(false)}>Cancel</button><button className="btn btn-primary" type="submit"><Plus size={16}/> Save customer</button></div>
        </form>
      </div>}
      {modal && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setModal(false)}>
        <form className="modal-card" onSubmit={addLead}>
          <div className="modal-head"><div><span className="eyebrow">CUSTOMER ACQUISITION</span><h2>Add new lead</h2><p>This enquiry will be saved to the Swastik database.</p></div><button type="button" className="icon-btn" onClick={() => setModal(false)}><X size={20}/></button></div>
          <div className="form-grid">
            <label>Customer name *<input required value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="e.g. Rahman Traders"/></label>
            <label>Phone number *<input required value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} placeholder="+91"/></label>
            <label>Location<input value={form.location} onChange={e => setForm({...form,location:e.target.value})}/></label>
            <label>Service required<select value={form.service} onChange={e => setForm({...form,service:e.target.value})}><option>CCTV Installation</option><option>CCTV Repair</option><option>Camera Upgrade</option><option>AMC / Maintenance</option></select></label>
            <label>Lead source<select value={form.source} onChange={e => setForm({...form,source:e.target.value})}><option>Phone</option><option>WhatsApp</option><option>Referral</option><option>Instagram</option><option>Google</option><option>Website</option></select></label>
            <label>Estimated value (₹)<input type="number" min="0" value={form.value} onChange={e => setForm({...form,value:e.target.value})} placeholder="15000"/></label>
            <label>Next follow-up date<input type="date" value={form.followUp} onChange={e => setForm({...form,followUp:e.target.value})}/></label>
            <label className="full-field">Enquiry notes<textarea rows="3" value={form.notes} onChange={e => setForm({...form,notes:e.target.value})} placeholder="Customer requirements, preferred time, site details..."/></label>
          </div>
          <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" type="submit"><Plus size={16}/> Save lead</button></div>
        </form>
      </div>}
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

function ChatbotEnquiriesPage({ enquiries, onRefresh }) {
  return <><div className="page-heading"><div><div className="eyebrow">CUSTOMER WEBSITE</div><h1>Website enquiries</h1><p>Requests submitted through the Swastik AI chatbot.</p></div><button className="btn btn-primary" onClick={onRefresh}><Activity size={16}/> Refresh</button></div>
    <section className="panel"><div className="panel-heading"><div><h3>Chatbot enquiries ({enquiries.length})</h3><p>Newest requests appear first.</p></div></div>
      {enquiries.length ? <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}><thead><tr>{["Customer","Phone","Service","Location","Notes","Status","Received"].map(x=><th key={x} style={{textAlign:"left",padding:12,borderBottom:"1px solid #edf0f5",color:"#64748b"}}>{x}</th>)}</tr></thead><tbody>{enquiries.map(row=><tr key={row.id}>{[row.customer_name,row.phone,row.service_required,row.location,row.notes||"—",row.status,new Date(row.created_at).toLocaleString("en-IN")].map((v,i)=><td key={i} style={{padding:12,borderBottom:"1px solid #edf0f5",verticalAlign:"top"}}>{v}</td>)}</tr>)}</tbody></table></div> : <div style={{padding:28,textAlign:"center",color:"#64748b"}}>No website enquiries yet. New chatbot requests will appear here.</div>}
    </section></>;
}
function LoginPage({ form, setForm, onSubmit, error, loading }) {
  return <div className="auth-screen">
    <div className="auth-card">
      <div className="auth-brand"><div className="brand-mark"><ShieldCheck size={27}/></div><div><strong>SWASTIK</strong><span>INFOTECH</span></div></div>
      <div className="eyebrow">MALEGAON BUSINESS WORKSPACE</div>
      <h1>Welcome back</h1>
      <p className="auth-subtitle">Sign in to manage enquiries, installations and customer relationships.</p>
      <form onSubmit={onSubmit} className="auth-form">
        <label>Email address<input type="email" autoComplete="username" required value={form.email} onChange={e => setForm({...form,email:e.target.value})} placeholder="you@company.com"/></label>
        <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={e => setForm({...form,password:e.target.value})} placeholder="Enter your password"/></label>
        {error && <div className="auth-error"><CircleAlert size={15}/>{error}</div>}
        <button className="btn btn-primary auth-submit" disabled={loading} type="submit">{loading ? "Signing in..." : "Sign in securely"} <span>→</span></button>
      </form>
      <div className="auth-foot"><ShieldCheck size={14}/> Protected Swastik Infotech workspace</div>
    </div>
  </div>;
}

function Dashboard({ leads, onAdd, onNavigate }) {
  const stats = [
    { label: "Total enquiries", value: String(leads.length), change: "Database records", icon: Users, tone: "blue", note: "live from MySQL" },
    { label: "Active projects", value: "—", change: "Not connected", icon: BriefcaseBusiness, tone: "violet", note: "projects module next" },
    { label: "Monthly revenue", value: "—", change: "Not connected", icon: IndianRupee, tone: "green", note: "finance module next" },
    { label: "Pending payments", value: "—", change: "Not connected", icon: Wallet, tone: "amber", note: "finance module next" }
  ];
  return <>
    <div className="page-heading">
      <div><div className="eyebrow">SWASTIK INFOTECH WORKSPACE</div><h1>Welcome, <span className="wave">✦</span></h1><p>Here's what's happening with your business today.</p></div>
      <div className="heading-actions"><button className="btn btn-secondary" onClick={() => onNavigate("Reports")}><Activity size={16}/> View reports</button><button className="btn btn-primary" onClick={onAdd}><Plus size={17}/> Add new lead</button></div>
    </div>
    <div className="welcome-banner">
      <div className="banner-content"><div className="banner-kicker"><span/> BUSINESS AT A GLANCE</div><h2>Build trust. Secure every space.</h2><p>Manage your leads, installations and customer relationships from one place.</p><button onClick={() => onNavigate("Leads")}>Explore leads <span>→</span></button></div>
      <div className="banner-art"><div className="art-ring ring-one"/><div className="art-ring ring-two"/><div className="art-shield"><ShieldCheck size={68} strokeWidth={1.3}/></div><div className="art-camera"><Camera size={26}/></div><div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✧</div></div>
    </div>
    <div className="section-title-row"><div><h3>Business overview</h3><p>Track your business performance at a glance.</p></div><button className="text-btn" onClick={() => onNavigate("Reports")}>View analytics <span>→</span></button></div>
    <div className="stats-grid">
      {stats.map((s) => { const Icon = s.icon; return <div className="stat-card" key={s.label}><div className="stat-top"><div className={`stat-icon ${s.tone}`}><Icon size={19}/></div><button className="dots-btn"><MoreHorizontal size={19}/></button></div><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div><div className="stat-foot"><span className="trend"><ArrowUpRight size={14}/>{s.change}</span><span>{s.note}</span></div></div>; })}
    </div>
    <div className="dashboard-grid">
      <section className="panel revenue-panel">
        <div className="panel-heading"><div><h3>Revenue overview</h3><p>Monthly revenue performance</p></div><button className="select-pill">Last 6 months <ChevronDown size={14}/></button></div>
        <div className="revenue-total"><strong>₹3,83,000</strong><span><TrendingUp size={14}/> 16.8% <small>vs. previous period</small></span></div>
        <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueData} margin={{top:10,right:8,left:-18,bottom:0}}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4b79e8" stopOpacity={0.2}/><stop offset="95%" stopColor="#4b79e8" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:"#98a1b2",fontSize:11}} dy={10}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#98a1b2",fontSize:11}} tickFormatter={v => `${v/1000}k`}/><Tooltip formatter={(v) => [money(v), "Revenue"]} contentStyle={{border:"1px solid #edf0f5",borderRadius:12,fontSize:12}}/><Area type="monotone" dataKey="revenue" stroke="#4b79e8" strokeWidth={2.5} fill="url(#revenueFill)" /></AreaChart></ResponsiveContainer></div>
      </section>
      <section className="panel tasks-panel">
        <div className="panel-heading"><div><h3>Today's priorities</h3><p>Keep your operations on track</p></div><button className="dots-btn"><MoreHorizontal size={19}/></button></div>
        <div className="task-list">
          <Task icon={CalendarDays} color="blue" title="Site visit scheduled" detail="Aarif Traders · 11:30 AM" tag="Upcoming"/>
          <Task icon={FileText} color="violet" title="Quotation follow-up" detail="Patil Residence · ₹14,200" tag="Follow up"/>
          <Task icon={Wrench} color="amber" title="Service request" detail="Khan Clinic · Camera offline" tag="Open"/>
        </div>
        <button className="panel-link" onClick={() => onNavigate("Projects")}>View all activities <span>→</span></button>
      </section>
    </div>
    <div className="section-title-row recent-title"><div><h3>Recent enquiries</h3><p>Latest customer enquiries from your channels.</p></div><button className="text-btn" onClick={() => onNavigate("Leads")}>View all leads <span>→</span></button></div>
    <LeadTable leads={leads.slice(0,4)} compact onNavigate={onNavigate}/>
    <div className="dashboard-bottom"><div className="mini-note"><div className="note-icon"><ShieldCheck size={19}/></div><div><strong>100+ projects completed</strong><p>Your experience is your strongest proof. Keep collecting customer reviews.</p></div></div><div className="mini-note"><div className="note-icon orange"><Clock3 size={19}/></div><div><strong>Follow-ups matter</strong><p>Respond promptly to new enquiries to improve conversion.</p></div></div></div>
    <div className="demo-disclaimer"><CircleAlert size={14}/> Enquiry count is live from MySQL. Revenue, project and payment widgets will be connected in later modules.</div>
  </>;
}

function Task({ icon: Icon, color, title, detail, tag }) {
  return <div className="task-item"><div className={`task-icon ${color}`}><Icon size={17}/></div><div className="task-copy"><strong>{title}</strong><span>{detail}</span></div><span className={`task-tag ${color}`}>{tag}</span></div>;
}

function LeadTable({ leads, compact = false, onStatus }) {
  return <>
    <div className="table-scroll desktop-lead-table"><table className="data-table"><thead><tr><th>LEAD / CUSTOMER</th><th>SERVICE REQUIRED</th><th>LOCATION</th><th>STATUS</th><th>EST. VALUE</th>{!compact && <th>DATE</th>}</tr></thead><tbody>{leads.map(l => <tr key={l.id}><td><div className="customer-cell"><div className="customer-initial">{l.name.slice(0,1)}</div><div><strong>{l.name}</strong><span>{l.id}</span></div></div></td><td>{l.service}</td><td><span className="location-cell"><MapPin size={13}/>{l.location}</span></td><td>{compact ? <span className={`status-badge ${statusClass(l.status)}`}>{l.status}</span> : <select className="inline-status" value={l.status} onChange={e => onStatus?.(l.id,e.target.value)}>{["New","Contacted","Site visit","Quotation sent","Negotiation","Won","Lost"].map(st=><option key={st}>{st}</option>)}</select>}</td><td className="amount-cell">{money(l.value)}</td>{!compact && <td>{l.date}</td>}</tr>)}</tbody></table></div>
    <div className="mobile-lead-list">{leads.map(l => <article className="mobile-lead-card" key={l.id}>
      <div className="mobile-lead-top"><div className="customer-cell"><div className="customer-initial">{l.name.slice(0,1)}</div><div><strong>{l.name}</strong><span>{l.id} · {l.date}</span></div></div><strong className="mobile-lead-value">{money(l.value)}</strong></div>
      <div className="mobile-lead-meta"><span><Camera size={13}/>{l.service}</span><span><MapPin size={13}/>{l.location}</span></div>
      <div className="mobile-lead-bottom">{compact ? <span className={`status-badge ${statusClass(l.status)}`}>{l.status}</span> : <select className="inline-status" value={l.status} onChange={e => onStatus?.(l.id,e.target.value)}>{["New","Contacted","Site visit","Quotation sent","Negotiation","Won","Lost"].map(st=><option key={st}>{st}</option>)}</select>}<div className="mobile-lead-actions"><a href={`tel:${l.phone.replace(/[^+0-9]/g, "")}`} aria-label={`Call ${l.name}`}><Phone size={15}/> Call</a><a href={`https://wa.me/${l.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer"><Headset size={15}/> WhatsApp</a></div></div>
      {l.followUp && <div className="followup-note"><CalendarDays size={13}/> Follow up: {l.followUp}</div>}
      {l.notes && <p className="lead-note">{l.notes}</p>}
    </article>)}</div>
    {leads.length === 0 && <div className="empty-state">No leads match your search.</div>}
  </>;
}

function LeadsPage({ leads, search, setSearch, filter, setFilter, onAdd, onExport, onStatus }) {
  return <>
    <div className="page-heading"><div><div className="eyebrow">CUSTOMER ACQUISITION</div><h1>Leads</h1><p>Capture enquiries, manage follow-ups and convert opportunities.</p></div><div className="heading-actions"><button className="btn btn-secondary" onClick={onExport}><Download size={16}/> Export CSV</button><button className="btn btn-primary" onClick={onAdd}><Plus size={17}/> Add new lead</button></div></div>
    <div className="lead-summary"><div><span>Leads shown</span><strong>{leads.length}</strong></div><div><span>New enquiries</span><strong>{leads.filter(l=>l.status==="New").length}</strong></div><div><span>In progress</span><strong>{leads.filter(l=>["Contacted","Site visit","Quotation sent","Negotiation"].includes(l.status)).length}</strong></div><div><span>Converted</span><strong>{leads.filter(l=>l.status==="Won").length}</strong></div></div>
    <section className="panel leads-panel"><div className="table-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search customer, phone or lead ID..."/>{search && <button onClick={()=>setSearch("")}><X size={14}/></button>}</div><div className="toolbar-right"><div className="filter-wrap"><Filter size={15}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{["New","Contacted","Site visit","Quotation sent","Negotiation","Won","Lost"].map(s=><option key={s}>{s}</option>)}</select></div></div></div><LeadTable leads={leads} onStatus={onStatus}/></section>
    <div className="info-strip"><CircleAlert size={16}/><span>Leads shown here are loaded from MySQL. New leads and status changes are saved to the database.</span></div>
  </>;
}

function CustomersPage({ customers, search, setSearch, onAdd }) {
  return <>
    <div className="page-heading"><div><div className="eyebrow">CUSTOMER RELATIONSHIPS</div><h1>Customers</h1><p>Maintain customer profiles and contact details in one place.</p></div><div className="heading-actions"><button className="btn btn-primary" onClick={onAdd}><Plus size={17}/> Add customer</button></div></div>
    <div className="lead-summary"><div><span>Customers shown</span><strong>{customers.length}</strong></div><div><span>Residential</span><strong>{customers.filter(c=>c.customer_type==="Residential").length}</strong></div><div><span>Commercial</span><strong>{customers.filter(c=>c.customer_type==="Commercial").length}</strong></div><div><span>Directory</span><strong>Live</strong></div></div>
    <section className="panel leads-panel">
      <div className="table-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, phone or location..."/>{search && <button onClick={()=>setSearch("")}><X size={14}/></button>}</div></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>CUSTOMER</th><th>PHONE</th><th>LOCATION</th><th>TYPE</th><th>CONTACT</th></tr></thead><tbody>
        {customers.map(c=><tr key={c.id}><td><div className="customer-cell"><div className="customer-initial">{c.full_name.slice(0,1)}</div><div><strong>{c.full_name}</strong><span>{c.customer_code}</span></div></div></td><td>{c.phone}</td><td><span className="location-cell"><MapPin size={13}/>{c.location}</span></td><td><span className="status-badge">{c.customer_type}</span></td><td><div className="mobile-lead-actions"><a href={`tel:${c.phone.replace(/[^+0-9]/g,"")}`}><Phone size={15}/> Call</a>{c.email && <a href={`mailto:${c.email}`}>Email</a>}</div></td></tr>)}
      </tbody></table></div>
      {customers.length===0 && <div className="empty-state">No customers found. Add your first customer profile.</div>}
    </section>
    <div className="info-strip"><CircleAlert size={16}/><span>Customer profiles are stored in MySQL. Use unique phone numbers for each customer.</span></div>
  </>;
}

function PlaceholderPage({ name, onAdd }) {
  const configs = {
    Customers: ["Customer directory", "Manage customer profiles, contacts and installation history.", Users],
    Projects: ["Project management", "Schedule installations and track technician progress.", BriefcaseBusiness],
    Quotations: ["Quotations & invoices", "Prepare professional CCTV quotations and track approvals.", FileText],
    Inventory: ["Inventory management", "Track Hikvision, CP Plus cameras, DVRs, HDDs and accessories.", Package],
    "Service & AMC": ["Service & maintenance", "Manage repair tickets, warranties and annual maintenance.", Wrench],
    Technicians: ["Technician management", "Assign field work and monitor job completion.", Headset],
    Finance: ["Finance overview", "Track collections, expenses, supplier payments and profitability.", Wallet],
    Reports: ["Business reports", "Understand sales, lead conversion and operational performance.", Activity],
    Settings: ["Workspace settings", "Manage business details, team access and preferences.", Settings]
  };
  const [title, description, Icon] = configs[name] || configs.Dashboard;
  return <div className="placeholder-wrap"><div className="placeholder-icon"><Icon size={30}/></div><div className="eyebrow">SWASTIK INFOTECH WORKSPACE</div><h1>{title}</h1><p>{description}</p><div className="coming-card"><div className="coming-icon"><ClipboardList size={20}/></div><div><strong>This module is next in the build</strong><span>The visual workspace is planned. We'll connect real data and actions in upcoming milestones.</span></div></div><button className="btn btn-primary" onClick={onAdd}><Plus size={16}/> Add a lead instead</button></div>;
}

export default App;