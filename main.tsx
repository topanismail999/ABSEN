import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import * as XLSX from "xlsx";

/** 1. CONFIG **/
const SUPABASE_URL = "https://atenydidkknrojmmksdo.supabase.co"; 
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0ZW55ZGlka2tucm9qbW1rc2RvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI0NTI3MjUsImV4cCI6MjA4ODAyODcyNX0.mU_YCS4yt2sqXA_1SCCNQUmk0TlSHKd-gEuGn5Z6TSI";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/** 2. STYLED COMPONENTS **/
const Card = ({ children, className = "" }: any) => (
  <div className={`bg-white rounded-[2rem] shadow-xl border border-gray-100 hover:border-red-200 overflow-hidden transition-all duration-500 ${className}`}>{children}</div>
);

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{label}</label>
    <input {...props} className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-sm focus:bg-white focus:ring-4 focus:ring-red-500/10 focus:border-red-500/50 outline-none transition-all font-bold text-gray-800 placeholder-gray-400" />
  </div>
);

/** 3. APP UTAMA **/
function EmployeeSystem() {
  const [language, setLanguage] = useState(() => localStorage.getItem("app_lang") || "id");
  
  // --- AUTH STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem("is_auth") === "true");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState(false);

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormHidden, setIsFormHidden] = useState(false);

  const placements = ["GUDANG", "PRODUKSI", "KANTOR"];
  const positions = ["HRD", "Supervisor", "Admin", "Penjahit", "Picker", "Packing", "Helper"];

  const [form, setForm] = useState({
    name: "", age: "", position: "HRD", placement: "PRODUKSI", salary: "", salary_type: "Bulanan", shift: "Siang", join_date: new Date().toISOString().split('T')[0], is_active: true
  });

  const [filterShift, setFilterShift] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterPlace, setFilterPlace] = useState("Semua");
  const [filterPosition, setFilterPosition] = useState("Semua");
  const [filterLimit, setFilterLimit] = useState<number | "Semua">("Semua");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const text = {
    id: {
      welcome: "Selamat Datang,", loginSub: "Silahkan masuk untuk mengelola data",
      userLabel: "Nama Pengguna", passLabel: "Kata Sandi", authBtn: "Otorisasi Akses",
      title: "DATABASE KARYAWAN", sub: "Buymore Strategic Human Capital", add: "Registrasi Karyawan Baru", 
      name: "Nama Lengkap", age: "Usia", pos: "Posisi / Jabatan", place: "Penempatan",
      sal: "Nominal Gaji", salType: "Tipe Gaji", monthly: "Bulanan", daily: "Harian",
      shift: "Shift Kerja", join: "Tanggal Masuk", photo: "Foto Profil", camBtn: "Kamera",
      uploadBtn: "Berkas", snap: "Ambil Gambar", retry: "Ulangi", save: "Simpan ke Database", 
      active: "Aktif", resigned: "Resigned", all: "Semua", day: "Siang", night: "Malam", 
      status: "Status Kontrak", markResign: "Nonaktifkan", reactivate: "Re-Aktivasi", 
      confirm: "Ubah status karyawan ini?", confirmDel: "Hapus permanen dari database?", loading: "Sinkronisasi Data...", 
      search: "Cari ID atau Nama...", export: "Laporan Excel", bulk: "Upload Massal", delete: "Hapus", limit: "Tampilkan",
      template: "Template", logout: "Keluar",
      GUDANG: "GUDANG", PRODUKSI: "PRODUKSI", KANTOR: "KANTOR",
      HRD: "HRD", Supervisor: "Supervisor", Admin: "Admin", Penjahit: "Penjahit", Picker: "Picker", Packing: "Packing", Helper: "Helper"
    },
    cn: {
      welcome: "欢迎回来,", loginSub: "请登录以管理数据",
      userLabel: "用户名", passLabel: "密码", authBtn: "授权访问",
      title: "员工数据库", sub: "Buymore 人力资源管理", add: "添加新员工", 
      name: "姓名", age: "年龄", pos: "职位", place: "安置/部门",
      sal: "薪水金额", salType: "薪资类型", monthly: "月薪", daily: "日薪",
      shift: "班次", join: "入职日期", photo: "个人照片", camBtn: "摄像头",
      uploadBtn: "文件", snap: "拍照", retry: "重拍", save: "保存资料", 
      active: "在职", resigned: "离职", all: "全部", day: "白班", night: "夜班", 
      status: "状态", markResign: "标记离职", reactivate: "重新启用", 
      confirm: "你确定吗?", confirmDel: "永久删除此数据？", loading: "正在加载...", 
      search: "搜索员工...", export: "导出Excel", bulk: "批量上传", delete: "删除", limit: "显示",
      template: "模板", logout: "登出",
      GUDANG: "仓库", PRODUKSI: "生产", KANTOR: "办公室",
      HRD: "人事", Supervisor: "主管", Admin: "行政", Penjahit: "裁缝", Picker: "拣货员", Packing: "打包员", Helper: "助手"
    }
  };
  const t = text[language as keyof typeof text];

  /** LOGIKA LOGIN **/
  const handleLogin = () => {
    if (loginForm.password === "@BUYMORE123" && loginForm.username.trim() !== "") {
      setIsAuthenticated(true);
      localStorage.setItem("is_auth", "true");
      localStorage.setItem("active_user", loginForm.username);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("is_auth");
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY > 400) {
        if (!isFormHidden) setIsFormHidden(true);
      } else {
        if (isFormHidden) setIsFormHidden(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFormHidden]);

  const getTranslation = (key: string) => {
    if (!key) return "";
    const dictionary = t as any;
    const specialMapping: any = { "siang": "day", "malam": "night", "harian": "daily", "bulanan": "monthly" };
    const normalizedKey = key.toLowerCase();
    const mappedKey = specialMapping[normalizedKey];
    if (mappedKey && dictionary[mappedKey]) return dictionary[mappedKey];
    if (dictionary[key]) return dictionary[key];
    const foundKey = Object.keys(dictionary).find(k => k.toLowerCase() === normalizedKey);
    return foundKey ? dictionary[foundKey] : key;
  };

  const generateAutoID = (placementParam: string, dateParam: string, currentList: any[]) => {
    const prefix = placementParam.substring(0, 3).toUpperCase();
    const year = dateParam.split('-')[0].substring(2);
    const pattern = `${prefix}-${year}-`;
    const sameGroupIDs = currentList
      .filter(e => e.employee_id && e.employee_id.startsWith(pattern))
      .map(e => {
        const parts = e.employee_id.split('-');
        return parseInt(parts[2]) || 0;
      });
    const maxSequence = sameGroupIDs.length > 0 ? Math.max(...sameGroupIDs) : 0;
    const nextSequence = (maxSequence + 1).toString().padStart(3, '0');
    return `${pattern}${nextSequence}`;
  };

  useEffect(() => {
    if (isAuthenticated) fetchEmployees();
    localStorage.setItem("app_lang", language);
  }, [language, isAuthenticated]);

  const fetchEmployees = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("employees")
      .select("*")
      .order("is_active", { ascending: false })
      .order("created_at", { ascending: false });
    if (!error) setEmployees(data || []);
    setLoading(false);
  };

  const downloadTemplate = () => {
    const templateData = [{ name: "John Doe", age: 25, position: "Helper", placement: "PRODUKSI", salary: 3500000, salary_type: "Bulanan", shift: "Siang", join_date: "2026-01-01" }];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Template_Upload_Karyawan.xlsx");
  };

  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: "binary", cellDates: true });
      const data: any[] = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      if (data.length === 0) return alert("File Excel kosong!");
      setLoading(true);
      let tempEmployeeList = [...employees];
      const processedData = data.map((row) => {
        const joinDate = row.join_date instanceof Date ? row.join_date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
        const placement = row.placement || "PRODUKSI";
        const newID = generateAutoID(placement, joinDate, tempEmployeeList);
        const newEntry = { name: row.name, age: parseInt(row.age) || 0, position: row.position || "Helper", placement: placement, salary: parseInt(row.salary) || 0, salary_type: row.salary_type || "Bulanan", shift: row.shift || "Siang", join_date: joinDate, is_active: true, employee_id: newID };
        tempEmployeeList.push(newEntry);
        return newEntry;
      });
      const { error } = await supabase.from("employees").insert(processedData);
      if (error) alert("Gagal: " + error.message); else { alert("Berhasil!"); fetchEmployees(); }
      setLoading(false);
    };
    reader.readAsBinaryString(file);
    e.target.value = ""; 
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setCapturedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const updatePhoto = async (id: any, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        await supabase.from("employees").update({ photo_url: base64 }).eq("id", id);
        fetchEmployees();
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setShowCamera(true);
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert("Akses kamera ditolak"); setShowCamera(false); }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      canvas.width = 500; canvas.height = 500;
      if (context) {
        context.translate(500, 0); context.scale(-1, 1);
        context.drawImage(video, (video.videoWidth - video.videoHeight) / 2, 0, video.videoHeight, video.videoHeight, 0, 0, 500, 500);
      }
      setCapturedImage(canvas.toDataURL("image/webp", 0.8));
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setShowCamera(false);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.position) return alert("Isi data!");
    const autoID = generateAutoID(form.placement, form.join_date, employees);
    const { error } = await supabase.from("employees").insert([{ 
      ...form, 
      employee_id: autoID, 
      photo_url: capturedImage, 
      salary: parseInt(form.salary.toString()) || 0, 
      age: parseInt(form.age.toString()) || 0 
    }]);
    if (!error) { 
      setForm({ ...form, name: "", age: "", salary: "", salary_type: "Bulanan" }); 
      setCapturedImage(null); 
      fetchEmployees(); 
    } else {
      alert("Error saving: " + error.message);
    }
  };

  const toggleStatus = async (id: any, currentStatus: boolean) => {
    if(window.confirm(t.confirm)) { await supabase.from("employees").update({ is_active: !currentStatus }).eq("id", id); fetchEmployees(); }
  };

  const deleteEmployee = async (id: any) => {
    if(window.confirm(t.confirmDel)) { await supabase.from("employees").delete().eq("id", id); fetchEmployees(); }
  };

  const exportToExcel = () => {
    const header = ["ID", "Nama", "Posisi", "Penempatan", "Gaji", "Status"];
    const rows = filteredEmployees.map(emp => [emp.employee_id, emp.name, emp.position, emp.placement, emp.salary, emp.is_active ? "Aktif" : "Resign"]);
    let csvContent = "data:application/vnd.ms-excel;charset=utf-8,<table><tr>" + header.map(h => `<th>${h}</th>`).join("") + "</tr>";
    rows.forEach(row => { csvContent += "<tr>" + row.map(cell => `<td>${cell}</td>`).join("") + "</tr>"; });
    csvContent += "</table>";
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `HR_Export.xls`);
    link.click();
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || (emp.employee_id && emp.employee_id.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesShift = filterShift === "Semua" ? true : emp.shift?.toLowerCase() === filterShift.toLowerCase();
    const matchesStatus = filterStatus === "Semua" ? true : (filterStatus === "Aktif" ? emp.is_active : !emp.is_active);
    const matchesPlace = filterPlace === "Semua" ? true : emp.placement === filterPlace;
    const matchesPosition = filterPosition === "Semua" ? true : emp.position?.toLowerCase() === filterPosition.toLowerCase();
    return matchesSearch && matchesShift && matchesStatus && matchesPlace && matchesPosition;
  }).slice(0, filterLimit === "Semua" ? undefined : filterLimit);

  /** RENDER HALAMAN LOGIN **/
/** RENDER HALAMAN LOGIN (TEMA PUTIH MEWAH) **/
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden font-sans antialiased">
        {/* BACKGROUND ORNAMENT - Soft Accents */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-red-100/50 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-50/50 blur-[150px] rounded-full"></div>

        <div className="w-full max-w-md relative z-10">
          {/* Language Switcher */}
          <div className="flex justify-center gap-3 mb-8">
            <button onClick={() => setLanguage("id")} className={`px-4 py-1 rounded-full text-[10px] font-black tracking-widest transition-all ${language === 'id' ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-white text-gray-400 border border-gray-100'}`}>ID</button>
            <button onClick={() => setLanguage("cn")} className={`px-4 py-1 rounded-full text-[10px] font-black tracking-widest transition-all ${language === 'cn' ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-white text-gray-400 border border-gray-100'}`}>CN</button>
          </div>

          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-red-600 rounded-[2.5rem] flex items-center justify-center shadow-xl shadow-red-200 italic font-black text-white text-4xl mx-auto mb-6 border-4 border-white">B</div>
            <h1 className="text-2xl font-black text-gray-900 uppercase tracking-[0.3em]">BUYMORE</h1>
            <p className="text-[9px] font-bold text-red-600 tracking-[0.4em] uppercase mt-2">{t.sub}</p>
          </div>

          {/* Login Card - White Theme */}
          <div className="bg-white/70 backdrop-blur-2xl border border-white p-10 rounded-[3.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)]">
            <div className="mb-8">
              <h2 className="text-gray-900 text-lg font-black uppercase tracking-widest">{t.welcome}</h2>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">{t.loginSub}</p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">{t.userLabel}</label>
                <input 
                  type="text" 
                  placeholder="ID / USERNAME"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-gray-800 font-bold placeholder:text-gray-300 outline-none focus:bg-white focus:border-red-600 focus:ring-4 focus:ring-red-600/5 transition-all text-xs uppercase tracking-widest"
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">{t.passLabel}</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className={`w-full bg-gray-50 border rounded-2xl px-6 py-4 text-gray-800 font-bold placeholder:text-gray-300 outline-none transition-all text-xs tracking-widest ${loginError ? 'border-red-600 animate-pulse' : 'border-gray-100 focus:bg-white focus:border-red-600'}`}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>

              {loginError && (
                <div className="bg-red-50 py-2 rounded-xl border border-red-100">
                  <p className="text-[9px] text-center font-black text-red-500 uppercase tracking-widest">Akses Ditolak / Access Denied</p>
                </div>
              )}

              <button 
                onClick={handleLogin}
                className="w-full bg-gray-900 hover:bg-black text-white font-black py-5 rounded-2xl shadow-xl shadow-gray-200 text-[10px] uppercase tracking-[0.3em] transition-all active:scale-95 mt-4"
              >
                {t.authBtn}
              </button>
            </div>
          </div>
          
          <p className="text-center text-[8px] font-bold text-gray-400 uppercase tracking-[0.4em] mt-10">
            &copy; 2026 Buymore Strategic System
          </p>
        </div>
      </div>
    );
  }

  /** RENDER DASHBOARD UTAMA **/
  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20 font-sans text-gray-700 antialiased relative overflow-x-hidden">
      
      {/* BACKGROUND ORNAMENT */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-red-100/50 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-gray-200/50 blur-[100px] rounded-full"></div>
      </div>

      {selectedPhoto && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md p-6" onClick={() => setSelectedPhoto(null)}>
          <div className="relative max-w-lg w-full bg-white p-2 rounded-[2.5rem] shadow-2xl">
             <img src={selectedPhoto} className="w-full aspect-square object-cover rounded-[2.2rem]" />
             <button className="absolute -top-4 -right-4 bg-red-600 text-white w-12 h-12 rounded-full shadow-xl font-black">✕</button>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 min-h-[80px] flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200 italic font-black text-white text-xl md:text-2xl shrink-0">B</div>
            <div className="min-w-0">
              <h1 className="text-sm md:text-xl font-black text-gray-900 uppercase tracking-widest truncate">{t.title}</h1>
              <p className="text-[8px] md:text-[10px] font-bold text-red-600 tracking-[0.2em] md:tracking-[0.4em] uppercase">{t.sub}</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center md:justify-end gap-2 md:gap-4 w-full md:w-auto">
            <button onClick={downloadTemplate} className="bg-blue-50 text-blue-600 px-3 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest border border-blue-100 transition-all hover:bg-blue-100">📥 {t.template}</button>
            <input type="file" ref={bulkInputRef} onChange={handleBulkUpload} accept=".xlsx, .xls" className="hidden" />
            <button onClick={() => bulkInputRef.current?.click()} className="bg-emerald-600 text-white px-3 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-100">📂 {t.bulk}</button>
            <button onClick={exportToExcel} className="bg-gray-100 text-gray-800 px-3 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest">📊 {t.export}</button>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="bg-white text-gray-800 rounded-xl md:rounded-2xl px-2 md:px-5 py-2 md:py-3 text-[8px] md:text-[10px] font-black border border-gray-200 outline-none">
              <option value="id">ID</option>
              <option value="cn">CN</option>
            </select>
            <button onClick={handleLogout} className="bg-red-50 text-red-600 px-3 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest border border-red-100">🔒 {t.logout}</button>
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT */}
      <div className="max-w-7xl mx-auto px-8 mt-12 flex flex-col lg:flex-row gap-10 relative z-10 items-start">
        
        {/* KOLOM FORM */}
        <div 
          className={`transition-all duration-1000 ease-in-out transform origin-left shrink-0 
            ${isFormHidden 
              ? 'lg:w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-full overflow-hidden' 
              : 'lg:w-1/3 opacity-100'
            }`}
        >
          <Card className="p-8 border-t-4 border-t-red-600 sticky top-32">
            <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span> {t.add}
            </h2>
            <div className="space-y-6">
              <div className="bg-red-50 border border-red-100 p-5 rounded-[1.5rem]">
                <p className="text-[8px] font-black text-red-400 uppercase mb-1">Generated ID</p>
                <p className="text-2xl font-black text-red-600 font-mono tracking-tighter">{generateAutoID(form.placement, form.join_date, employees)}</p>
              </div>

              <div className="relative w-full aspect-square bg-gray-50 rounded-[2rem] overflow-hidden border-2 border-dashed border-gray-200 flex items-center justify-center">
                {capturedImage ? (
                  <div className="relative w-full h-full group">
                    <img src={capturedImage} className="w-full h-full object-cover" />
                    <button onClick={() => setCapturedImage(null)} className="absolute inset-0 bg-red-600/90 text-white opacity-0 group-hover:opacity-100 transition-opacity font-black text-[10px] uppercase">{t.retry}</button>
                  </div>
                ) : showCamera ? (
                  <div className="relative w-full h-full">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                    <button onClick={takePhoto} className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white px-8 py-3 rounded-full font-black text-[10px] uppercase shadow-2xl">{t.snap}</button>
                  </div>
                ) : (
                  <div className="flex gap-6">
                    <button onClick={startCamera} className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center text-2xl hover:bg-red-600 hover:text-white transition-all">📸</button>
                    <button onClick={() => fileInputRef.current?.click()} className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center text-2xl hover:bg-red-600 hover:text-white transition-all">📁</button>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                  </div>
                )}
              </div>

              <Input label={t.name} value={form.name} onChange={(e: any) => setForm({...form, name: e.target.value})} placeholder="e.g. Alexander Pierce" />
              
              <div className="grid grid-cols-2 gap-4">
                <Input label={t.age} type="number" value={form.age} onChange={(e: any) => setForm({...form, age: e.target.value})} />
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t.shift}</label>
                  <select value={form.shift} onChange={(e: any) => setForm({...form, shift: e.target.value})} className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-2xl px-5 py-4 text-xs font-bold outline-none">
                    <option value="Siang">{t.day}</option>
                    <option value="Malam">{t.night}</option>
                  </select>
                </div>
              </div>

              {/* KOLOM GAJI - IMPLEMENTASI BARU */}
              <div className="grid grid-cols-2 gap-4">
                <Input label={t.sal} type="number" value={form.salary} onChange={(e: any) => setForm({...form, salary: e.target.value})} placeholder="0" />
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t.salType}</label>
                  <select value={form.salary_type} onChange={(e: any) => setForm({...form, salary_type: e.target.value})} className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-2xl px-5 py-4 text-[10px] font-bold outline-none uppercase">
                    <option value="Bulanan">{t.monthly}</option>
                    <option value="Harian">{t.daily}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t.pos}</label>
                  <select value={form.position} onChange={(e: any) => setForm({...form, position: e.target.value})} className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-2xl px-5 py-4 text-[10px] font-bold outline-none uppercase">
                    {positions.map(pos => (<option key={pos} value={pos}>{getTranslation(pos)}</option>))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t.place}</label>
                  <select value={form.placement} onChange={(e: any) => setForm({...form, placement: e.target.value})} className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-2xl px-5 py-4 text-[10px] font-bold outline-none uppercase">
                    {placements.map(pl => (<option key={pl} value={pl}>{getTranslation(pl)}</option>))}
                  </select>
                </div>
              </div>

              <Input label={t.join} type="date" value={form.join_date} onChange={(e: any) => setForm({...form, join_date: e.target.value})} />
              <button onClick={handleSubmit} className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-5 rounded-2xl shadow-lg shadow-red-100 text-[11px] uppercase tracking-[0.2em] mt-4 transition-all active:scale-95">{t.save}</button>
            </div>
          </Card>
        </div>

        {/* KOLOM DAFTAR */}
        <div className={`flex-1 transition-all duration-500 ease-in-out space-y-8 min-h-screen ${isFormHidden ? 'w-full max-w-7xl mx-auto' : ''}`}>
          
          {/* SEARCH & FILTER */}
          <div className="flex flex-col gap-6">
            <div className="relative group">
              <input type="text" placeholder={t.search} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white border border-gray-200 rounded-[1.5rem] px-8 py-5 text-sm font-bold shadow-sm outline-none focus:border-red-500 transition-all text-gray-800" />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-xl opacity-20">🔍</div>
            </div>
            
            <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px] bg-white p-1.5 rounded-[1.5rem] border border-gray-100 flex shadow-sm">
                  {["Semua", "Siang", "Malam"].map(s => (
                    <button key={s} onClick={() => setFilterShift(s)} className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase transition-all ${filterShift === s ? 'bg-red-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>
                      {s === "Semua" ? t.all : (s === "Siang" ? t.day : t.night)}
                    </button>
                  ))}
                </div>
                <div className="flex-1 min-w-[200px] bg-white p-1.5 rounded-[1.5rem] border border-gray-100 flex shadow-sm">
                  {["Semua", "Aktif", "Resign"].map(st => (
                    <button key={st} onClick={() => setFilterStatus(st)} className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase transition-all ${filterStatus === st ? 'bg-gray-900 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>
                      {st === "Semua" ? t.all : (st === "Aktif" ? t.active : t.resigned)}
                    </button>
                  ))}
                </div>
            </div>

            <div className="bg-white p-1.5 rounded-[1.5rem] border border-gray-100 flex flex-wrap shadow-sm">
                {["Semua", ...positions].map(pos => (
                  <button key={pos} onClick={() => setFilterPosition(pos)} className={`flex-1 min-w-[80px] py-3 rounded-xl text-[8px] font-black uppercase transition-all ${filterPosition === pos ? 'bg-gray-800 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>
                      {pos === "Semua" ? t.all : getTranslation(pos)}
                  </button>
                ))}
            </div>
          </div>

          {/* LIST KARYAWAN */}
          <div className={`grid gap-6 transition-all duration-500 ${isFormHidden ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
            {loading ? (
              <div className="col-span-full py-32 text-center">
                  <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                  <p className="font-black text-gray-300 uppercase tracking-[0.5em] text-xs">{t.loading}</p>
              </div>
            ) : filteredEmployees.map((emp) => (
              <Card key={emp.id} className={`group relative p-7 transition-all duration-500 ${!emp.is_active && 'opacity-50 grayscale'}`}>
                <button onClick={() => deleteEmployee(emp.id)} className="absolute top-5 right-5 w-8 h-8 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center text-[10px] hover:bg-red-600 hover:text-white transition-all border border-gray-100">✕</button>
                <div className="flex gap-6">
                  <div className="relative w-24 h-24 shrink-0">
                    <div className="w-full h-full rounded-[2rem] bg-gray-50 overflow-hidden cursor-zoom-in border border-gray-100 group-hover:border-red-200 transition-all shadow-inner" onClick={() => emp.photo_url && setSelectedPhoto(emp.photo_url)}>
                      {emp.photo_url ? <img src={emp.photo_url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" /> : <div className="w-full h-full flex items-center justify-center text-3xl opacity-20">👤</div>}
                    </div>
                    <label className="absolute -bottom-1 -right-1 w-9 h-9 bg-red-600 text-white rounded-2xl shadow-lg border border-red-500 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform z-10">
                      <span className="text-xs">📷</span>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => updatePhoto(emp.id, e)} />
                    </label>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span>
                      <p className="text-[9px] font-black text-red-600 font-mono tracking-widest uppercase">{emp.employee_id || 'PENDING'}</p>
                    </div>
                    <h3 className="font-black text-gray-900 text-lg uppercase truncate leading-tight tracking-tight mb-2 group-hover:text-red-600 transition-colors">{emp.name}</h3>
                    <div className="flex flex-wrap gap-2">
                       <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[8px] font-black rounded-lg uppercase border border-gray-200">{getTranslation(emp.position)}</span>
                       <span className="px-3 py-1 bg-red-50 text-red-600 text-[8px] font-black rounded-lg uppercase border border-red-100">{getTranslation(emp.placement)}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase mb-1">{getTranslation(emp.shift)} • {getTranslation(emp.salary_type || 'Bulanan')}</p>
                    <p className="text-sm font-black text-gray-900 mb-1">IDR {emp.salary?.toLocaleString() || 0}</p>
                    <p className="text-[8px] font-black text-red-500 uppercase">{t.join}: {emp.join_date}</p>
                  </div>
                  <button onClick={() => toggleStatus(emp.id, emp.is_active)} className={`px-5 py-2.5 rounded-[1rem] font-black text-[9px] uppercase tracking-widest border transition-all ${emp.is_active ? 'border-red-100 text-red-600 hover:bg-red-600 hover:text-white' : 'border-emerald-100 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}>
                    {emp.is_active ? t.markResign : t.reactivate}
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <footer className="max-w-7xl mx-auto px-8 py-12 text-center relative z-10">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-8"></div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em]">
          &copy; 2026 • Created by <span className="text-black-800">Topan Ismail</span>
        </p>
      </footer>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(<EmployeeSystem />);
