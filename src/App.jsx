import { useState, useMemo, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Factory, Package, Droplets, ClipboardList, BarChart3, AlertTriangle, Plus, Edit3, Search, Bell, Users, Settings, TrendingUp, TrendingDown, Minus, Clock, Scale, FileText, Calendar, Wrench, Layers, CheckCircle, XCircle, ChevronRight, Activity, Gauge, Timer, Weight, Trash2, Printer, Check } from "lucide-react";

// ─── COLOR & STYLE UTILS ───
const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"];

const StatusBadge = ({ status, size = "sm" }) => {
  const styles = {
    aktif: "bg-emerald-100 text-emerald-800 border-emerald-200",
    pasif: "bg-gray-100 text-gray-500 border-gray-200",
    beklemede: "bg-amber-100 text-amber-800 border-amber-200",
    kritik: "bg-red-100 text-red-800 border-red-200",
    tamamlandi: "bg-blue-100 text-blue-800 border-blue-200",
    devamediyor: "bg-cyan-100 text-cyan-800 border-cyan-200",
    onaylandi: "bg-emerald-100 text-emerald-800 border-emerald-200",
    onaybekliyor: "bg-amber-100 text-amber-800 border-amber-200",
    uyari: "bg-amber-100 text-amber-800 border-amber-200",
    hata: "bg-red-100 text-red-800 border-red-200",
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles.pasif}`}>{status.toUpperCase()}</span>;
};

const StatCard = ({ icon: Icon, label, value, unit, trend, trendValue, color = "blue", sub }) => {
  const cMap = { blue: "from-blue-500 to-blue-600", green: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-600", red: "from-red-500 to-red-600", purple: "from-purple-500 to-purple-600", cyan: "from-cyan-500 to-cyan-600" };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className={`p-2 rounded-lg bg-gradient-to-br ${cMap[color]} text-white`}><Icon size={18} /></div>
        {trend && <div className={`flex items-center gap-1 text-xs font-medium ${trend === "up" ? "text-emerald-600" : trend === "down" ? "text-red-600" : "text-gray-500"}`}>
          {trend === "up" ? <TrendingUp size={12} /> : trend === "down" ? <TrendingDown size={12} /> : <Minus size={12} />}{trendValue}
        </div>}
      </div>
      <div className="text-xl font-bold text-gray-900">{value} <span className="text-xs font-normal text-gray-500">{unit}</span></div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
};

const SectionHeader = ({ icon: Icon, title, subtitle, action }) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2.5">
      <div className="p-1.5 bg-gray-100 rounded-lg"><Icon size={18} className="text-gray-700" /></div>
      <div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>
);

// ─── MODAL & FORM UTILS ───
const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XCircle size={20} /></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};
const FF = ({ label, children }) => (<div className="space-y-1"><label className="text-xs font-semibold text-gray-600">{label}</label>{children}</div>);
const ic = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const BtnSave = ({ onClick, label = "Kaydet" }) => <button onClick={onClick} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 mt-3">{label}</button>;
const DelBtn = ({ onClick }) => <button onClick={onClick} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={13} /></button>;

// ─── TOAST & NAV CONTEXT (app-level) ───
let _setToastGlobal = null;
const showToast = (msg) => _setToastGlobal && _setToastGlobal({ msg, ts: Date.now() });
let _setPageGlobal = null;
const goToPage = (pageId) => _setPageGlobal && _setPageGlobal(pageId);

// ─── SAMPLE DATA ───
const HAMMADDE_DATA = [
  { id: 1, ad: "NATPET", birimFiyat: 1.05, planlama: 471065, kalan: 472000, tedarikci: "Natpet" },
  { id: 2, ad: "EPP", birimFiyat: 1.12, planlama: 9364, kalan: 11500, tedarikci: "Fason" },
  { id: 3, ad: "BASELL", birimFiyat: 1.18, planlama: 0, kalan: 0, tedarikci: "Basell" },
  { id: 4, ad: "ADVANCED", birimFiyat: 1.22, planlama: 0, kalan: 0, tedarikci: "Advanced" },
  { id: 5, ad: "SİBEX", birimFiyat: 1.08, planlama: 0, kalan: 0, tedarikci: "Sibex" },
  { id: 6, ad: "H 253 RUS", birimFiyat: 0.95, planlama: 0, kalan: 0, tedarikci: "H 253" },
];

const SIPARIS_DATA = [
  { id: 1, dtex: "2500X3 FRZ", grandKodu: "CPC214-02X K.GRI", lot: 6210, boyaKodu: "-", boyaYuzde: 1.7, boyaMiktar: 172, kalanTonaj: 935, siparisTonaj: 10118, uretilenTonaj: 9183, puntali: 8791, bukumlu: 392, depoHazir: 0 },
  { id: 2, dtex: "1600 HS", grandKodu: "4208-16 CEVİZ", lot: 5887, boyaKodu: "CLARIANT 82332872", boyaYuzde: 2, boyaMiktar: 108, kalanTonaj: 696, siparisTonaj: 5400, uretilenTonaj: 4704, puntali: 2328, bukumlu: 1236, depoHazir: 1140 },
  { id: 3, dtex: "2500X3 FRZ", grandKodu: "6029-02X A.YESİL", lot: 6212, boyaKodu: "BN8581181", boyaYuzde: 2, boyaMiktar: 114.8, kalanTonaj: 1440, siparisTonaj: 5740, uretilenTonaj: 4300, puntali: 4300, bukumlu: 0, depoHazir: 0 },
  { id: 4, dtex: "2500X3 FRZ", grandKodu: "1317-02X BEJ", lot: 6217, boyaKodu: "CLARIANT 12333631", boyaYuzde: 2, boyaMiktar: 85, kalanTonaj: 10, siparisTonaj: 4250, uretilenTonaj: 4240, puntali: 4240, bukumlu: 0, depoHazir: 0 },
  { id: 5, dtex: "2500X3 FRZ", grandKodu: "1320-02X KREM", lot: 6203, boyaKodu: "CLARIANT 12333541", boyaYuzde: 2.2, boyaMiktar: 102.8, kalanTonaj: 93, siparisTonaj: 4673, uretilenTonaj: 4580, puntali: 0, bukumlu: 742, depoHazir: 3838 },
  { id: 6, dtex: "2500X3 FRZ", grandKodu: "CPC221-02X LACİVERT", lot: 6211, boyaKodu: "-", boyaYuzde: 2.33, boyaMiktar: 158.4, kalanTonaj: 210, siparisTonaj: 6798, uretilenTonaj: 6588, puntali: 0, bukumlu: 3624, depoHazir: 2964 },
];

const BOYA_STOK_DATA = [
  { id: 1, kod: "7612-02X", renk: "BORDO", dtex: "2500X3", boyaMik: 113, dozaj: 3.5, fiyat: 9.05, odenen: 1022.65, gereken: 3229, uretilen: 3206, fire: 23, tedarikci: "AVIENT" },
  { id: 2, kod: "2849-02X", renk: "BEJ", dtex: "2500X3", boyaMik: 46.5, dozaj: 2, fiyat: 4.4, odenen: 204.6, gereken: 2325, uretilen: 2340, fire: -15, tedarikci: "MEGA" },
  { id: 3, kod: "1320-02X", renk: "KREM", dtex: "2500X3", boyaMik: 102.8, dozaj: 2.2, fiyat: 3, odenen: 308.4, gereken: 4673, uretilen: 4580, fire: 93, tedarikci: "AVIENT" },
  { id: 4, kod: "CPC102-02X", renk: "A GRİ", dtex: "2500X3", boyaMik: 23, dozaj: 2, fiyat: 3.4, odenen: 78.2, gereken: 1150, uretilen: 1105, fire: 45, tedarikci: "AVIENT" },
  { id: 5, kod: "CPC221-02X", renk: "LACİVERT", dtex: "2500X3", boyaMik: 23, dozaj: 2, fiyat: 4.7, odenen: 108.1, gereken: 1150, uretilen: 1166, fire: -16, tedarikci: "AVIENT" },
];

const AYLIK_RAPOR_DATA = [
  { urunTipi: "4700-PUN", renkDegisimi: 24, boyaKg: 4434, neumagUretim: 215442, sevkTonaj: 214491, toplamFire: 8046, fireOrani: 3.73, toplamTelef: 4955, ikinciKalite: 3091, boyaOdenen: 21899, tonBasiMaliyet: 101.65 },
  { urunTipi: "1900-HS", renkDegisimi: 11, boyaKg: 1558, neumagUretim: 76106, sevkTonaj: 81155, toplamFire: 2260, fireOrani: 2.97, toplamTelef: 1160, ikinciKalite: 1100, boyaOdenen: 7268, tonBasiMaliyet: 95.50 },
  { urunTipi: "1500-HS", renkDegisimi: 11, boyaKg: 1101, neumagUretim: 51313, sevkTonaj: 74892, toplamFire: 2140, fireOrani: 4.17, toplamTelef: 1050, ikinciKalite: 1090, boyaOdenen: 5108, tonBasiMaliyet: 99.55 },
  { urunTipi: "2500-FRZ", renkDegisimi: 4, boyaKg: 582, neumagUretim: 34363, sevkTonaj: 13663, toplamFire: 800, fireOrani: 2.33, toplamTelef: 410, ikinciKalite: 390, boyaOdenen: 3142, tonBasiMaliyet: 91.44 },
  { urunTipi: "2000-FZ", renkDegisimi: 12, boyaKg: 1385, neumagUretim: 81166, sevkTonaj: 80495, toplamFire: 2390, fireOrani: 2.94, toplamTelef: 1190, ikinciKalite: 1200, boyaOdenen: 6222, tonBasiMaliyet: 76.66 },
  { urunTipi: "2500X3-FRZ", renkDegisimi: 4, boyaKg: 310, neumagUretim: 15490, sevkTonaj: 0, toplamFire: 550, fireOrani: 3.55, toplamTelef: 150, ikinciKalite: 400, boyaOdenen: 1253, tonBasiMaliyet: 80.89 },
  { urunTipi: "1600-HS", renkDegisimi: 1, boyaKg: 69, neumagUretim: 3450, sevkTonaj: 0, toplamFire: 150, fireOrani: 4.35, toplamTelef: 35, ikinciKalite: 115, boyaOdenen: 342, tonBasiMaliyet: 99.13 },
  { urunTipi: "2000-PUN", renkDegisimi: 2, boyaKg: 160, neumagUretim: 6674, sevkTonaj: 6185, toplamFire: 424, fireOrani: 6.35, toplamTelef: 150, ikinciKalite: 274, boyaOdenen: 1165, tonBasiMaliyet: 174.56 },
];

const NEUMAG_EXTRUDERS = [
  { id: "E1", dtex: "180 TR", hammadde: "EPP/BASELL", renk: "4208-16 CEVİZ", durum: "aktif" },
  { id: "E2", dtex: "300 TR", hammadde: "EPP/BASELL", renk: "6029-02X A.YESİL", durum: "aktif" },
  { id: "E3", dtex: "-", hammadde: "-", renk: "-", durum: "pasif" },
  { id: "E4", dtex: "-", hammadde: "-", renk: "-", durum: "pasif" },
  { id: "E5-E6-E7", dtex: "300 TR", hammadde: "NATPET", renk: "CPC214-02X K.GRI", durum: "aktif" },
];

const PLANLAMA_DATA = [
  { tarih: "2026-04-01", gun: "Carsamba", slots: [
    { slot: "07:00-13:00", ex1: { renk: "4208-16 CEVİZ", dtex: "180", tip: "DÖN" }, ex2: { renk: "6029-02X A.YESİL", dtex: "5.7", tip: "" }, n3: { renk: "CPC214-02X K.GRI", dtex: "10 TON", tip: "2500X3" } },
    { slot: "13:00-19:00", ex1: { renk: "4208-16 CEVİZ", dtex: "180", tip: "DÖN" }, ex2: { renk: "6029-02X A.YESİL", dtex: "5.7", tip: "" }, n3: { renk: "CPC214-02X K.GRI", dtex: "10 TON", tip: "2500X3" } },
    { slot: "19:00-01:00", ex1: { renk: "4208-16 CEVİZ", dtex: "180", tip: "DÖN" }, ex2: { renk: "6029-02X A.YESİL", dtex: "5.7", tip: "" }, n3: { renk: "CPC214-02X K.GRI", dtex: "10 TON", tip: "2500X3" } },
    { slot: "01:00-07:00", ex1: { renk: "4208-16 CEVİZ", dtex: "180", tip: "DÖN" }, ex2: { renk: "6029-02X A.YESİL", dtex: "5.7", tip: "" }, n3: { renk: "CPC214-02X K.GRI", dtex: "10 TON", tip: "2500X3" } },
  ]},
  { tarih: "2026-04-02", gun: "Persembe", slots: [
    { slot: "07:00-13:00", ex1: { renk: "4208-16 CEVİZ", dtex: "", tip: "" }, ex2: { renk: "1317-02X KREM", dtex: "4", tip: "" }, n3: { renk: "CPC214-02X K.GRI", dtex: "", tip: "" } },
    { slot: "13:00-19:00", ex1: { renk: "", dtex: "", tip: "" }, ex2: { renk: "1317-02X KREM", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
    { slot: "19:00-01:00", ex1: { renk: "", dtex: "", tip: "" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
    { slot: "01:00-07:00", ex1: { renk: "", dtex: "", tip: "" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
  ]},
  { tarih: "2026-04-03", gun: "Cuma", slots: [
    { slot: "07:00-13:00", ex1: { renk: "3216-19 HARDAL", dtex: "8.5", tip: "1900 HS" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
    { slot: "13:00-19:00", ex1: { renk: "3216-19 HARDAL", dtex: "", tip: "" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
    { slot: "19:00-01:00", ex1: { renk: "", dtex: "", tip: "" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
    { slot: "01:00-07:00", ex1: { renk: "", dtex: "", tip: "" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } },
  ]},
];

const IS_EMIRLERI = [
  { id: "IE-2026-0412", tarih: "2026-04-01", extrNo: "N3 E0", renkKodu: "2422-07", renk: "A.GRI", dtex: "1700X2 FRZ", tip: "FRZ", hammadde: "NATPET", boyaKodu: "CLARIANT 72332859", boyaLotu: "8078032", boyaMiktar: 206.1, boyaYuzde: 2.00, yagYuzde: 1.50, spinpack: "180 TRILOBAL", bukim: "145-S", bukumDevir: 4500, sipNo: 5955, sipTonaj: 10305, musteri: "GRAND", durum: "onaylandi" },
  { id: "IE-2026-0413", tarih: "2026-04-01", extrNo: "N1 E1", renkKodu: "2306-51", renk: "GRI", dtex: "2500", tip: "FRZ", hammadde: "EPP/GLOBAL", boyaKodu: "C920252", boyaLotu: "6216", boyaMiktar: 67, boyaYuzde: 1.9, yagYuzde: 1.50, spinpack: "160 TRILOBAL", bukim: "145-S", bukumDevir: 4500, sipNo: 5960, sipTonaj: 7510, musteri: "GRAND", durum: "onaybekliyor" },
  { id: "IE-2026-0414", tarih: "2026-04-01", extrNo: "N1 E1", renkKodu: "2406-02X", renk: "A.GRI", dtex: "2500X3", tip: "FRZ", hammadde: "EPP/GLOBAL", boyaKodu: "S-97380", boyaLotu: "6205", boyaMiktar: 4.5, boyaYuzde: 2.0, yagYuzde: 1.50, spinpack: "200 TRILOBAL", bukim: "145-S", bukumDevir: 4500, sipNo: 5961, sipTonaj: 2276, musteri: "GRAND", durum: "onaylandi" },
];

// Bobin Takip modülü patron talebiyle kaldırıldı

const MAKINE_DURUS = [
  { id: 1, tarih: "2026-04-01", makine: "N1 EXT1", baslangic: "08:30", bitis: "09:15", sure: 45, neden: "Spinpack degisimi", planlanan: true },
  { id: 2, tarih: "2026-04-01", makine: "N3 E0", baslangic: "14:00", bitis: "14:30", sure: 30, neden: "Renk degisimi", planlanan: true },
  { id: 3, tarih: "2026-04-02", makine: "N1 EXT2", baslangic: "03:45", bitis: "05:10", sure: 85, neden: "Iplik kopma - extruder ariza", planlanan: false },
  { id: 4, tarih: "2026-04-02", makine: "N3 E0", baslangic: "11:00", bitis: "11:15", sure: 15, neden: "Godet temizlik", planlanan: true },
  { id: 5, tarih: "2026-04-03", makine: "N1 EXT1", baslangic: "06:00", bitis: "06:45", sure: 45, neden: "Vardiya degisimi + temizlik", planlanan: true },
];

const VARDIYA_URETIM = [
  { id: 1, tarih: "2026-04-01", vardiya: "A", bolum: "NEUMAG", grandKodu: "2306-51 GRI", dtex: 2500, flament: 160, tip: "FRZ", lot: 6216, hammaddeKg: 7510, brutKg: 5810, netKg: 5610, paletkgKarton: 200, bobinSayisi: 0, telef: 15, ikinciKal: 0 },
  { id: 2, tarih: "2026-04-01", vardiya: "A", bolum: "NEUMAG", grandKodu: "2406-02X A.GRI", dtex: 2500, flament: 200, tip: "FRZ", lot: 6205, hammaddeKg: 2276, brutKg: 2278, netKg: 2228, paletkgKarton: 50, bobinSayisi: 0, telef: 0, ikinciKal: 0 },
  { id: 3, tarih: "2026-04-01", vardiya: "A", bolum: "BUKÜM", grandKodu: "1320-02X KREM", dtex: 2500, flament: 0, tip: "FRZ", lot: 6205, hammaddeKg: 0, brutKg: 862, netKg: 850, paletkgKarton: 12, bobinSayisi: 176, telef: 12, ikinciKal: 0 },
  { id: 4, tarih: "2026-04-01", vardiya: "A", bolum: "HEAT-SET", grandKodu: "7046-16 BORDO", dtex: 1600, flament: 0, tip: "HS", lot: 80612, hammaddeKg: 0, brutKg: 1725, netKg: 1700, paletkgKarton: 25, bobinSayisi: 864, telef: 8, ikinciKal: 0 },
];

// ─── BIRIM MALIYET HESAPLAMA (Gerçek Ürün Bazlı) ───
const URUN_MALIYET_DB = [
  { id: 1, grandKodu: "CPC214-02X K.GRI", dtex: "2500X3 FRZ", hammaddeTip: "NATPET", hammaddeOran: 98, boyaKodu: "Blend renk", boyaOran: 2, boyaFiyat: 8.50, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 10118, uretilenNet: 9183, fireKg: 935 },
  { id: 2, grandKodu: "4208-16 CEVİZ", dtex: "1600 HS", hammaddeTip: "EPP/BASELL", hammaddeOran: 98, boyaKodu: "CLARIANT 82332872", boyaOran: 2, boyaFiyat: 4.96, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 5400, uretilenNet: 4704, fireKg: 696 },
  { id: 3, grandKodu: "6029-02X A.YESİL", dtex: "2500X3 FRZ", hammaddeTip: "EPP", hammaddeOran: 98, boyaKodu: "BN8581181", boyaOran: 2, boyaFiyat: 5.40, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 5740, uretilenNet: 4300, fireKg: 1440 },
  { id: 4, grandKodu: "1320-02X KREM", dtex: "2500X3 FRZ", hammaddeTip: "NATPET", hammaddeOran: 97.8, boyaKodu: "CLARIANT 12333541", boyaOran: 2.2, boyaFiyat: 3.00, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 4673, uretilenNet: 4580, fireKg: 93 },
  { id: 5, grandKodu: "CPC221-02X LACİVERT", dtex: "2500X3 FRZ", hammaddeTip: "NATPET", hammaddeOran: 97.67, boyaKodu: "Blend lacivert", boyaOran: 2.33, boyaFiyat: 9.50, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 6798, uretilenNet: 6588, fireKg: 210 },
  { id: 6, grandKodu: "7612-02X BORDO", dtex: "2500X3 FRZ", hammaddeTip: "NATPET", hammaddeOran: 96.5, boyaKodu: "AVIENT bordo", boyaOran: 3.5, boyaFiyat: 9.05, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 3229, uretilenNet: 3206, fireKg: 23 },
  { id: 7, grandKodu: "2849-02X BEJ", dtex: "2500X3 FRZ", hammaddeTip: "EPP", hammaddeOran: 98, boyaKodu: "MEGA bej", boyaOran: 2, boyaFiyat: 4.40, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 2325, uretilenNet: 2340, fireKg: -15 },
  { id: 8, grandKodu: "9002-02X SİYAH", dtex: "2500X3 FRZ", hammaddeTip: "NATPET", hammaddeOran: 97.5, boyaKodu: "KRITILEN 4410", boyaOran: 2.5, boyaFiyat: 12.00, yagTip: "HIGEN", yagOran: 1.5, yagFiyat: 2.80, siparisTonaj: 4000, uretilenNet: 3850, fireKg: 150 },
];

const BirimMaliyetPage = () => {
  const [eurTry, setEurTry] = useState(38.50);
  const [usdTry, setUsdTry] = useState(36.20);
  const [eurUsd, setEurUsd] = useState(1.06);
  const [tab, setTab] = useState("aylik"); // aylik | teklif | urun

  // ─── AYLIK MALİYET GİRİŞLERİ ───
  const [aylikAy, setAylikAy] = useState("2026-04");
  const [hmData, setHmData] = useState([
    { id: 1, ad: "NATPET", kg: 472000, fiyatUsd: 1.05 },
    { id: 2, ad: "EPP", kg: 11500, fiyatUsd: 1.12 },
    { id: 3, ad: "BASELL", kg: 5000, fiyatUsd: 1.18 },
  ]);
  const [byData, setByData] = useState([
    { id: 1, kod: "CLARIANT 82332872", renk: "CEVİZ", kg: 108, fiyatEur: 4.96 },
    { id: 2, kod: "BN8581181", renk: "A.YESİL", kg: 114.8, fiyatEur: 5.40 },
    { id: 3, kod: "CLARIANT 12333541", renk: "KREM", kg: 102.8, fiyatEur: 3.00 },
    { id: 4, kod: "AVIENT bordo", renk: "BORDO", kg: 113, fiyatEur: 9.05 },
    { id: 5, kod: "KRITILEN 4410", renk: "SİYAH", kg: 85, fiyatEur: 12.00 },
  ]);
  const [yagData, setYagData] = useState([
    { id: 1, ad: "HIGEN Spin Finish", kg: 7200, fiyatEur: 2.80 },
  ]);
  const [genelGiderler, setGenelGiderler] = useState({
    iscilikTry: 850000, elektrikTry: 420000, suTry: 18000, dogalgazTry: 195000, bakim: 65000, diger: 30000
  });
  const [aylikUretimKg, setAylikUretimKg] = useState(488000);

  // Modal states
  const [hmShow, setHmShow] = useState(false);
  const [hmForm, setHmForm] = useState({ ad: "", kg: 0, fiyatUsd: 1.0 });
  const [byShow, setByShow] = useState(false);
  const [byForm, setByForm] = useState({ kod: "", renk: "", kg: 0, fiyatEur: 0 });
  const [ygShow, setYgShow] = useState(false);
  const [ygForm, setYgForm] = useState({ ad: "", kg: 0, fiyatEur: 0 });

  const hmEkle = () => { setHmData([...hmData, { ...hmForm, id: Date.now(), kg: parseFloat(hmForm.kg)||0, fiyatUsd: parseFloat(hmForm.fiyatUsd)||0 }]); setHmShow(false); showToast("Hammadde eklendi"); setHmForm({ ad: "", kg: 0, fiyatUsd: 1.0 }); };
  const byEkle = () => { setByData([...byData, { ...byForm, id: Date.now(), kg: parseFloat(byForm.kg)||0, fiyatEur: parseFloat(byForm.fiyatEur)||0 }]); setByShow(false); showToast("Boya eklendi"); setByForm({ kod: "", renk: "", kg: 0, fiyatEur: 0 }); };
  const ygEkle = () => { setYagData([...yagData, { ...ygForm, id: Date.now(), kg: parseFloat(ygForm.kg)||0, fiyatEur: parseFloat(ygForm.fiyatEur)||0 }]); setYgShow(false); showToast("Yag eklendi"); setYgForm({ ad: "", kg: 0, fiyatEur: 0 }); };

  // Hesaplamalar
  const topHmUsd = hmData.reduce((s, h) => s + h.kg * h.fiyatUsd, 0);
  const topHmKg = hmData.reduce((s, h) => s + h.kg, 0);
  const topByEur = byData.reduce((s, b) => s + b.kg * b.fiyatEur, 0);
  const topByKg = byData.reduce((s, b) => s + b.kg, 0);
  const topYgEur = yagData.reduce((s, y) => s + y.kg * y.fiyatEur, 0);
  const topYgKg = yagData.reduce((s, y) => s + y.kg, 0);
  const topByUsd = topByEur * eurUsd;
  const topYgUsd = topYgEur * eurUsd;
  const genelTopTry = Object.values(genelGiderler).reduce((s, v) => s + v, 0);
  const genelTopUsd = usdTry > 0 ? genelTopTry / usdTry : 0;
  const topMaliyetUsd = topHmUsd + topByUsd + topYgUsd + genelTopUsd;
  const birimMaliyetUsd = aylikUretimKg > 0 ? topMaliyetUsd / aylikUretimKg : 0;
  const birimMaliyetTry = birimMaliyetUsd * usdTry;

  // ─── TEKLİF HESAPLAYICI ───
  const [teklifTonaj, setTeklifTonaj] = useState(5000);
  const [teklifDtex, setTeklifDtex] = useState("2500X3 FRZ");
  const [teklifBoyaOran, setTeklifBoyaOran] = useState(2.0);
  const [teklifBoyaFiyat, setTeklifBoyaFiyat] = useState(5.0);
  const [teklifYagOran, setTeklifYagOran] = useState(1.5);
  const [teklifFireOran, setTeklifFireOran] = useState(3.5);
  const [teklifHmFiyat, setTeklifHmFiyat] = useState(1.05);

  const tekBrutKg = teklifTonaj / (1 - teklifFireOran / 100);
  const tekHmKg = tekBrutKg * (100 - teklifBoyaOran) / 100;
  const tekByKg = tekBrutKg * teklifBoyaOran / 100;
  const tekYgKg = tekBrutKg * teklifYagOran / 100;
  const tekFireKg = tekBrutKg - teklifTonaj;
  const tekHmUsd = tekHmKg * teklifHmFiyat;
  const tekByEur = tekByKg * teklifBoyaFiyat;
  const tekByUsd = tekByEur * eurUsd;
  const tekYgUsd = tekYgKg * 2.80 * eurUsd;
  const tekGenelUsd = teklifTonaj > 0 ? genelTopUsd * (teklifTonaj / aylikUretimKg) : 0;
  const tekTopUsd = tekHmUsd + tekByUsd + tekYgUsd + tekGenelUsd;
  const tekBirimUsd = teklifTonaj > 0 ? tekTopUsd / teklifTonaj : 0;

  const maliyetPasta = [
    { name: "Hammadde", value: topHmUsd, color: "#f59e0b" },
    { name: "Boya", value: topByUsd, color: "#8b5cf6" },
    { name: "Yag", value: topYgUsd, color: "#06b6d4" },
    { name: "Iscilik", value: genelGiderler.iscilikTry / usdTry, color: "#10b981" },
    { name: "Elektrik", value: genelGiderler.elektrikTry / usdTry, color: "#ef4444" },
    { name: "Dogalgaz", value: genelGiderler.dogalgazTry / usdTry, color: "#ec4899" },
    { name: "Diger", value: (genelGiderler.suTry + genelGiderler.bakim + genelGiderler.diger) / usdTry, color: "#6b7280" },
  ];

  return (
    <div className="space-y-5">
      {/* Tab Secimi */}
      <div className="flex gap-2">
        {[
          { id: "aylik", label: "Aylik Maliyet Hesabi", icon: Calendar },
          { id: "teklif", label: "Yeni Is Teklif Hesaplayici", icon: FileText },
          { id: "urun", label: "Urun Bazli Maliyet", icon: Scale },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t.id ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {/* Doviz Kurlari */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <SectionHeader icon={Settings} title="Doviz Kurlari" subtitle="Tum hesaplamalarda kullanilir" />
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "EUR/USD", value: eurUsd, set: setEurUsd, step: 0.01 },
            { label: "EUR/TRY", value: eurTry, set: setEurTry, step: 0.10 },
            { label: "USD/TRY", value: usdTry, set: setUsdTry, step: 0.10 },
          ].map((item, i) => (
            <div key={i} className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">{item.label}</label>
              <input type="number" step={item.step} value={item.value} onChange={e => item.set(parseFloat(e.target.value) || 0)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono text-right focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
          ))}
        </div>
      </div>

      {/* ═══ AYLIK MALİYET TAB ═══ */}
      {tab === "aylik" && (<>
        {/* Ay Secimi ve Uretim */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={Calendar} title="Aylik Maliyet Ozeti" subtitle={`${aylikAy} donemi icin toplam fabrika maliyeti`} />
          <div className="grid grid-cols-2 gap-4 mb-4">
            <FF label="Donem (Ay)"><input type="month" value={aylikAy} onChange={e => setAylikAy(e.target.value)} className={ic} /></FF>
            <FF label="Aylik Toplam Uretim (kg)"><input type="number" value={aylikUretimKg} onChange={e => setAylikUretimKg(parseFloat(e.target.value)||0)} className={ic} /></FF>
          </div>
          {/* Ozet Kartlar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard icon={Package} label="Hammadde" value={`$${(topHmUsd/1000).toFixed(0)}K`} unit="" color="amber" sub={`${topHmKg.toLocaleString()} kg`} />
            <StatCard icon={Droplets} label="Boya" value={`€${(topByEur/1000).toFixed(0)}K`} unit="" color="purple" sub={`${topByKg.toFixed(0)} kg`} />
            <StatCard icon={Layers} label="Yag" value={`€${(topYgEur/1000).toFixed(0)}K`} unit="" color="cyan" sub={`${topYgKg.toFixed(0)} kg`} />
            <StatCard icon={Users} label="Genel Gider" value={`₺${(genelTopTry/1000).toFixed(0)}K`} unit="" color="green" sub="iscilik+enerji+diger" />
          </div>
        </div>

        {/* Hammadde Tablosu */}
        <Modal open={hmShow} onClose={() => setHmShow(false)} title="Hammadde Ekle">
          <div className="space-y-3">
            <FF label="Hammadde Adi"><input value={hmForm.ad} onChange={e => setHmForm({...hmForm, ad: e.target.value})} className={ic} placeholder="ör: NATPET" /></FF>
            <div className="grid grid-cols-2 gap-3">
              <FF label="Miktar (kg)"><input type="number" value={hmForm.kg} onChange={e => setHmForm({...hmForm, kg: e.target.value})} className={ic} /></FF>
              <FF label="Fiyat ($/kg)"><input type="number" step="0.01" value={hmForm.fiyatUsd} onChange={e => setHmForm({...hmForm, fiyatUsd: e.target.value})} className={ic} /></FF>
            </div>
            <BtnSave onClick={hmEkle} />
          </div>
        </Modal>
        <Modal open={byShow} onClose={() => setByShow(false)} title="Boya Ekle">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <FF label="Boya Kodu"><input value={byForm.kod} onChange={e => setByForm({...byForm, kod: e.target.value})} className={ic} /></FF>
              <FF label="Renk"><input value={byForm.renk} onChange={e => setByForm({...byForm, renk: e.target.value})} className={ic} /></FF>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FF label="Miktar (kg)"><input type="number" value={byForm.kg} onChange={e => setByForm({...byForm, kg: e.target.value})} className={ic} /></FF>
              <FF label="Fiyat (€/kg)"><input type="number" step="0.01" value={byForm.fiyatEur} onChange={e => setByForm({...byForm, fiyatEur: e.target.value})} className={ic} /></FF>
            </div>
            <BtnSave onClick={byEkle} />
          </div>
        </Modal>
        <Modal open={ygShow} onClose={() => setYgShow(false)} title="Yag Ekle">
          <div className="space-y-3">
            <FF label="Yag Adi"><input value={ygForm.ad} onChange={e => setYgForm({...ygForm, ad: e.target.value})} className={ic} /></FF>
            <div className="grid grid-cols-2 gap-3">
              <FF label="Miktar (kg)"><input type="number" value={ygForm.kg} onChange={e => setYgForm({...ygForm, kg: e.target.value})} className={ic} /></FF>
              <FF label="Fiyat (€/kg)"><input type="number" step="0.01" value={ygForm.fiyatEur} onChange={e => setYgForm({...ygForm, fiyatEur: e.target.value})} className={ic} /></FF>
            </div>
            <BtnSave onClick={ygEkle} />
          </div>
        </Modal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Hammadde */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <SectionHeader icon={Package} title="Hammadde" subtitle="Aylik alim"
              action={<button onClick={() => setHmShow(true)} className="flex items-center gap-1 bg-amber-500 text-white px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-amber-600"><Plus size={13} /> Ekle</button>} />
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50 border-b"><th className="text-left p-1.5 font-semibold text-gray-600">Ad</th><th className="text-right p-1.5 font-semibold text-gray-600">kg</th><th className="text-right p-1.5 font-semibold text-gray-600">$/kg</th><th className="text-right p-1.5 font-semibold text-gray-600">Toplam</th><th className="w-6"></th></tr></thead>
              <tbody>{hmData.map(h => (
                <tr key={h.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-1.5 font-medium">{h.ad}</td>
                  <td className="p-1.5 text-right font-mono">{h.kg.toLocaleString()}</td>
                  <td className="p-1.5 text-right font-mono">${h.fiyatUsd.toFixed(2)}</td>
                  <td className="p-1.5 text-right font-mono font-semibold">${(h.kg*h.fiyatUsd).toLocaleString(undefined,{maximumFractionDigits:0})}</td>
                  <td className="p-1.5"><DelBtn onClick={() => { setHmData(hmData.filter(x=>x.id!==h.id)); showToast("Silindi"); }} /></td>
                </tr>
              ))}</tbody>
              <tfoot><tr className="bg-amber-50 font-bold border-t-2"><td className="p-1.5">TOPLAM</td><td className="p-1.5 text-right font-mono">{topHmKg.toLocaleString()}</td><td></td><td className="p-1.5 text-right font-mono">${topHmUsd.toLocaleString(undefined,{maximumFractionDigits:0})}</td><td></td></tr></tfoot>
            </table>
          </div>
          {/* Boya */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <SectionHeader icon={Droplets} title="Boya" subtitle="Aylik alim"
              action={<button onClick={() => setByShow(true)} className="flex items-center gap-1 bg-purple-500 text-white px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-purple-600"><Plus size={13} /> Ekle</button>} />
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50 border-b"><th className="text-left p-1.5 font-semibold text-gray-600">Kod/Renk</th><th className="text-right p-1.5 font-semibold text-gray-600">kg</th><th className="text-right p-1.5 font-semibold text-gray-600">€/kg</th><th className="text-right p-1.5 font-semibold text-gray-600">Toplam</th><th className="w-6"></th></tr></thead>
              <tbody>{byData.map(b => (
                <tr key={b.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-1.5 font-medium">{b.renk || b.kod}</td>
                  <td className="p-1.5 text-right font-mono">{b.kg.toLocaleString()}</td>
                  <td className="p-1.5 text-right font-mono">€{b.fiyatEur.toFixed(2)}</td>
                  <td className="p-1.5 text-right font-mono font-semibold">€{(b.kg*b.fiyatEur).toLocaleString(undefined,{maximumFractionDigits:0})}</td>
                  <td className="p-1.5"><DelBtn onClick={() => { setByData(byData.filter(x=>x.id!==b.id)); showToast("Silindi"); }} /></td>
                </tr>
              ))}</tbody>
              <tfoot><tr className="bg-purple-50 font-bold border-t-2"><td className="p-1.5">TOPLAM</td><td className="p-1.5 text-right font-mono">{topByKg.toFixed(0)}</td><td></td><td className="p-1.5 text-right font-mono">€{topByEur.toLocaleString(undefined,{maximumFractionDigits:0})}</td><td></td></tr></tfoot>
            </table>
          </div>
          {/* Yag */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <SectionHeader icon={Layers} title="Yag (Spin Finish)" subtitle="Aylik alim"
              action={<button onClick={() => setYgShow(true)} className="flex items-center gap-1 bg-cyan-500 text-white px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-cyan-600"><Plus size={13} /> Ekle</button>} />
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50 border-b"><th className="text-left p-1.5 font-semibold text-gray-600">Ad</th><th className="text-right p-1.5 font-semibold text-gray-600">kg</th><th className="text-right p-1.5 font-semibold text-gray-600">€/kg</th><th className="text-right p-1.5 font-semibold text-gray-600">Toplam</th><th className="w-6"></th></tr></thead>
              <tbody>{yagData.map(y => (
                <tr key={y.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-1.5 font-medium">{y.ad}</td>
                  <td className="p-1.5 text-right font-mono">{y.kg.toLocaleString()}</td>
                  <td className="p-1.5 text-right font-mono">€{y.fiyatEur.toFixed(2)}</td>
                  <td className="p-1.5 text-right font-mono font-semibold">€{(y.kg*y.fiyatEur).toLocaleString(undefined,{maximumFractionDigits:0})}</td>
                  <td className="p-1.5"><DelBtn onClick={() => { setYagData(yagData.filter(x=>x.id!==y.id)); showToast("Silindi"); }} /></td>
                </tr>
              ))}</tbody>
              <tfoot><tr className="bg-cyan-50 font-bold border-t-2"><td className="p-1.5">TOPLAM</td><td className="p-1.5 text-right font-mono">{topYgKg.toFixed(0)}</td><td></td><td className="p-1.5 text-right font-mono">€{topYgEur.toLocaleString(undefined,{maximumFractionDigits:0})}</td><td></td></tr></tfoot>
            </table>
          </div>
        </div>

        {/* Genel Giderler */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={Users} title="Genel Giderler (Aylik)" subtitle="Iscilik, enerji ve diger sabit giderler — TL olarak giriniz" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Iscilik (₺)", key: "iscilikTry" },
              { label: "Elektrik (₺)", key: "elektrikTry" },
              { label: "Su (₺)", key: "suTry" },
              { label: "Dogalgaz (₺)", key: "dogalgazTry" },
              { label: "Bakim/Onarim (₺)", key: "bakim" },
              { label: "Diger (₺)", key: "diger" },
            ].map(g => (
              <div key={g.key} className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">{g.label}</label>
                <input type="number" step="1000" value={genelGiderler[g.key]} onChange={e => setGenelGiderler({...genelGiderler, [g.key]: parseFloat(e.target.value)||0})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono text-right focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
            ))}
          </div>
          <div className="mt-3 p-3 bg-gray-50 rounded-lg flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Genel Gider Toplam</span>
            <div className="text-right">
              <span className="font-mono font-bold text-lg">₺{genelTopTry.toLocaleString()}</span>
              <span className="text-xs text-gray-500 ml-2">(${genelTopUsd.toLocaleString(undefined,{maximumFractionDigits:0})})</span>
            </div>
          </div>
        </div>

        {/* TOPLAM MALİYET SONUCU */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-5 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold">Aylik Toplam Fabrika Maliyeti</h3>
              <p className="text-blue-200 text-xs">{aylikAy} donemi — {aylikUretimKg.toLocaleString()} kg uretim</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold font-mono">${topMaliyetUsd.toLocaleString(undefined,{maximumFractionDigits:0})}</div>
              <div className="text-blue-200 text-sm font-mono">₺{(topMaliyetUsd * usdTry).toLocaleString(undefined,{maximumFractionDigits:0})}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white/15 rounded-lg p-3 text-center">
              <div className="text-xs text-blue-200">Birim Maliyet (USD)</div>
              <div className="text-xl font-bold font-mono">${birimMaliyetUsd.toFixed(3)}/kg</div>
            </div>
            <div className="bg-white/15 rounded-lg p-3 text-center">
              <div className="text-xs text-blue-200">Birim Maliyet (TRY)</div>
              <div className="text-xl font-bold font-mono">₺{birimMaliyetTry.toFixed(2)}/kg</div>
            </div>
            <div className="bg-white/15 rounded-lg p-3 text-center">
              <div className="text-xs text-blue-200">Ton Basi Maliyet</div>
              <div className="text-xl font-bold font-mono">${(birimMaliyetUsd*1000).toFixed(0)}/ton</div>
            </div>
            <div className="bg-white/15 rounded-lg p-3 text-center">
              <div className="text-xs text-blue-200">Malzeme / Genel</div>
              <div className="text-xl font-bold font-mono">{genelTopUsd > 0 ? ((topHmUsd+topByUsd+topYgUsd)/genelTopUsd).toFixed(1) : "-"}x</div>
            </div>
          </div>
        </div>

        {/* Maliyet Dagilimi Grafik */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={BarChart3} title="Maliyet Dagilimi" subtitle="Kalem bazli paylari" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={maliyetPasta} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({name,percent}) => `${name} %${(percent*100).toFixed(0)}`} labelLine={true} style={{fontSize:11}}>
                  {maliyetPasta.map((d,i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toLocaleString(undefined,{maximumFractionDigits:0})}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {maliyetPasta.map((m,i) => (
                <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: m.color}}></div>
                    <span className="text-xs font-medium">{m.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs font-bold">${m.value.toLocaleString(undefined,{maximumFractionDigits:0})}</span>
                    <span className="text-xs text-gray-500 ml-2">%{topMaliyetUsd > 0 ? (m.value/topMaliyetUsd*100).toFixed(1) : 0}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </>)}

      {/* ═══ TEKLİF HESAPLAYICI TAB ═══ */}
      {tab === "teklif" && (<>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <SectionHeader icon={FileText} title="Yeni Is Teklif Hesaplayici" subtitle="Siparis geldiginde ne kadar malzeme gerekecek ve maliyeti ne olacak" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <FF label="Siparis Tonaji (kg)"><input type="number" value={teklifTonaj} onChange={e => setTeklifTonaj(parseFloat(e.target.value)||0)} className={ic} /></FF>
            <FF label="Urun Tipi / DTEX"><input value={teklifDtex} onChange={e => setTeklifDtex(e.target.value)} className={ic} /></FF>
            <FF label="Boya Orani (%)"><input type="number" step="0.1" value={teklifBoyaOran} onChange={e => setTeklifBoyaOran(parseFloat(e.target.value)||0)} className={ic} /></FF>
            <FF label="Boya Fiyati (€/kg)"><input type="number" step="0.1" value={teklifBoyaFiyat} onChange={e => setTeklifBoyaFiyat(parseFloat(e.target.value)||0)} className={ic} /></FF>
            <FF label="Yag Orani (%)"><input type="number" step="0.1" value={teklifYagOran} onChange={e => setTeklifYagOran(parseFloat(e.target.value)||0)} className={ic} /></FF>
            <FF label="Tahmini Fire (%)"><input type="number" step="0.5" value={teklifFireOran} onChange={e => setTeklifFireOran(parseFloat(e.target.value)||0)} className={ic} /></FF>
            <FF label="Hammadde Fiyati ($/kg)"><input type="number" step="0.01" value={teklifHmFiyat} onChange={e => setTeklifHmFiyat(parseFloat(e.target.value)||0)} className={ic} /></FF>
          </div>
        </div>

        {/* Teklif Sonuc */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-bold text-gray-900 mb-3">Malzeme Ihtiyaci</h3>
            <div className="space-y-2">
              {[
                { label: "Net Siparis", value: `${teklifTonaj.toLocaleString()} kg`, color: "bg-blue-50 text-blue-700" },
                { label: "Brut Uretim (fire dahil)", value: `${tekBrutKg.toFixed(0).toLocaleString()} kg`, color: "bg-gray-50 text-gray-700" },
                { label: "Hammadde Gerekli", value: `${tekHmKg.toFixed(0)} kg`, color: "bg-amber-50 text-amber-700", icon: Package },
                { label: "Boya Gerekli", value: `${tekByKg.toFixed(1)} kg`, color: "bg-purple-50 text-purple-700", icon: Droplets },
                { label: "Yag Gerekli", value: `${tekYgKg.toFixed(1)} kg`, color: "bg-cyan-50 text-cyan-700", icon: Layers },
                { label: "Tahmini Fire", value: `${tekFireKg.toFixed(0)} kg (%${teklifFireOran})`, color: "bg-red-50 text-red-700" },
              ].map((r,i) => (
                <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg text-xs font-medium ${r.color}`}>
                  <div className="flex items-center gap-2">{r.icon && <r.icon size={14} />}<span>{r.label}</span></div>
                  <span className="font-mono font-bold">{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-bold text-gray-900 mb-3">Maliyet Tahmini</h3>
            <div className="space-y-2">
              {[
                { label: "Hammadde Maliyeti", value: `$${tekHmUsd.toLocaleString(undefined,{maximumFractionDigits:0})}`, sub: `${tekHmKg.toFixed(0)} kg x $${teklifHmFiyat}/kg` },
                { label: "Boya Maliyeti", value: `€${tekByEur.toLocaleString(undefined,{maximumFractionDigits:0})} ($${tekByUsd.toFixed(0)})`, sub: `${tekByKg.toFixed(1)} kg x €${teklifBoyaFiyat}/kg` },
                { label: "Yag Maliyeti", value: `$${tekYgUsd.toFixed(0)}`, sub: `${tekYgKg.toFixed(1)} kg x €2.80/kg` },
                { label: "Genel Gider Payi", value: `$${tekGenelUsd.toFixed(0)}`, sub: `uretim oranina gore` },
              ].map((r,i) => (
                <div key={i} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                  <div><div className="text-xs font-medium text-gray-900">{r.label}</div><div className="text-xs text-gray-500">{r.sub}</div></div>
                  <span className="font-mono font-bold text-sm">{r.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-emerald-100">Toplam Tahmini Maliyet</div>
                  <div className="text-2xl font-bold font-mono">${tekTopUsd.toLocaleString(undefined,{maximumFractionDigits:0})}</div>
                  <div className="text-xs text-emerald-200">₺{(tekTopUsd*usdTry).toLocaleString(undefined,{maximumFractionDigits:0})}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-emerald-100">Birim Maliyet</div>
                  <div className="text-xl font-bold font-mono">${tekBirimUsd.toFixed(3)}/kg</div>
                  <div className="text-xs text-emerald-200">₺{(tekBirimUsd*usdTry).toFixed(2)}/kg</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>)}

      {/* ═══ URUN BAZLI TAB ═══ */}
      {tab === "urun" && (<>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={Scale} title="Urun Bazli Maliyet" subtitle="Her urunun kendi boya fiyatiyla hesaplanan birim maliyeti" />
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left p-2 font-semibold text-gray-600">Grand Kodu</th>
                <th className="text-center p-2 font-semibold text-gray-600">DTEX</th>
                <th className="text-left p-2 font-semibold text-gray-600">Hammadde</th>
                <th className="text-right p-2 font-semibold text-gray-600">Boya €/kg</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-blue-50">Uretim kg</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-red-50">Fire kg</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-emerald-100 font-bold">Birim $/kg</th>
              </tr></thead>
              <tbody>{URUN_MALIYET_DB.map(u => {
                const net = u.uretilenNet; const brut = net + Math.max(0, u.fireKg);
                const hmU = brut*(u.hammaddeOran/100)*1.05; const byU = brut*(u.boyaOran/100)*u.boyaFiyat*eurUsd; const ygU = brut*(u.yagOran/100)*2.80*eurUsd;
                const tot = hmU+byU+ygU; const bir = net>0?tot/net:0;
                return (
                  <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-2 font-medium">{u.grandKodu}</td>
                    <td className="p-2 text-center text-gray-600">{u.dtex}</td>
                    <td className="p-2 text-gray-600">{u.hammaddeTip}</td>
                    <td className="p-2 text-right font-mono text-purple-700">€{u.boyaFiyat.toFixed(2)}</td>
                    <td className="p-2 text-right font-mono bg-blue-50">{net.toLocaleString()}</td>
                    <td className="p-2 text-right font-mono bg-red-50">{Math.max(0,u.fireKg).toLocaleString()}</td>
                    <td className="p-2 text-right font-mono bg-emerald-100 font-bold text-emerald-800">${bir.toFixed(4)}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>

        {/* Boya Fiyat Karsilastirma */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={BarChart3} title="Boya Fiyat Karsilastirmasi" subtitle="Her rengin boya fiyati" />
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={URUN_MALIYET_DB} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="grandKodu" tick={{ fontSize: 9 }} angle={-20} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `€${v}`} />
              <Tooltip formatter={(v) => [`€${Number(v).toFixed(2)}/kg`]} />
              <Bar dataKey="boyaFiyat" name="Boya Fiyat" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </>)}
    </div>
  );
};

// ─── PLANLAMA PAGE ───
const GUNLER = ["Pazar","Pazartesi","Sali","Carsamba","Persembe","Cuma","Cumartesi"];
const SLOT_SECENEKLERI = ["07:00-13:00","13:00-19:00","19:00-01:00","01:00-07:00"];
const emptySlot = () => ({ ex1: { renk: "", dtex: "", tip: "" }, ex2: { renk: "", dtex: "", tip: "" }, n3: { renk: "", dtex: "", tip: "" } });

const PlanlamaPage = () => {
  const [planlar, setPlanlar] = useState(PLANLAMA_DATA);
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ tarih: "2026-04-04", slot: "07:00-13:00", ex1: "", ex2: "", n3: "" });

  const ekle = () => {
    const gun = GUNLER[new Date(f.tarih).getDay()];
    const slotObj = { slot: f.slot, ex1: { renk: f.ex1, dtex: "", tip: "" }, ex2: { renk: f.ex2, dtex: "", tip: "" }, n3: { renk: f.n3, dtex: "", tip: "" } };
    const existing = planlar.find(p => p.tarih === f.tarih);
    if (existing) {
      setPlanlar(planlar.map(p => p.tarih === f.tarih ? { ...p, slots: [...p.slots.filter(s => s.slot !== f.slot), slotObj].sort((a,b) => SLOT_SECENEKLERI.indexOf(a.slot) - SLOT_SECENEKLERI.indexOf(b.slot)) } : p));
    } else {
      const newDay = { tarih: f.tarih, gun, slots: [slotObj] };
      SLOT_SECENEKLERI.filter(s => s !== f.slot).forEach(s => newDay.slots.push({ ...emptySlot(), slot: s }));
      newDay.slots.sort((a,b) => SLOT_SECENEKLERI.indexOf(a.slot) - SLOT_SECENEKLERI.indexOf(b.slot));
      setPlanlar([...planlar, newDay]);
    }
    setShow(false); showToast("Plan eklendi");
  };

  const silGun = (tarih) => { setPlanlar(planlar.filter(p => p.tarih !== tarih)); showToast("Gun plani silindi"); };

  return (
    <div className="space-y-5">
      <Modal open={show} onClose={() => setShow(false)} title="Yeni Plan Ekle">
        <div className="space-y-3">
          <FF label="Tarih"><input type="date" value={f.tarih} onChange={e => setF({...f, tarih: e.target.value})} className={ic} /></FF>
          <FF label="Slot"><select value={f.slot} onChange={e => setF({...f, slot: e.target.value})} className={ic}>{SLOT_SECENEKLERI.map(s => <option key={s} value={s}>{s}</option>)}</select></FF>
          <FF label="N1 EX1 Renk"><input value={f.ex1} onChange={e => setF({...f, ex1: e.target.value})} className={ic} placeholder="ör: 4208-16 CEVİZ" /></FF>
          <FF label="N1 EX2 Renk"><input value={f.ex2} onChange={e => setF({...f, ex2: e.target.value})} className={ic} placeholder="ör: 6029-02X A.YESİL" /></FF>
          <FF label="TC N3 Renk"><input value={f.n3} onChange={e => setF({...f, n3: e.target.value})} className={ic} placeholder="ör: CPC214-02X K.GRI" /></FF>
          <BtnSave onClick={ekle} />
        </div>
      </Modal>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={Calendar} title="Uretim Planlama (24 Saat / 4 Slot)" subtitle="6 saatlik slotlarda extruder bazli planlama"
          action={<button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Plan Ekle</button>} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left p-2 font-semibold text-gray-600 w-24">Tarih</th>
                <th className="text-left p-2 font-semibold text-gray-600 w-20">Gun</th>
                <th className="text-center p-2 font-semibold text-gray-600 w-20">Slot</th>
                <th className="text-center p-2 font-semibold text-gray-600 bg-blue-50">N1 EX1</th>
                <th className="text-center p-2 font-semibold text-gray-600 bg-emerald-50">N1 EX2</th>
                <th className="text-center p-2 font-semibold text-gray-600 bg-purple-50">TC N3 EX0</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {planlar.map((day, di) =>
                day.slots.map((slot, si) => (
                  <tr key={`${di}-${si}`} className={`border-b border-gray-100 ${si === 0 ? "border-t-2 border-gray-300" : ""}`}>
                    {si === 0 && <td rowSpan={day.slots.length} className="p-2 font-medium text-gray-900 align-top border-r border-gray-200">{day.tarih.split("-").reverse().join(".")}</td>}
                    {si === 0 && <td rowSpan={day.slots.length} className="p-2 text-gray-600 align-top border-r border-gray-200">{day.gun}</td>}
                    <td className="p-2 text-center font-mono text-gray-500 border-r border-gray-200">{slot.slot}</td>
                    <td className={`p-2 text-center bg-blue-50 ${slot.ex1.renk ? "" : "opacity-30"}`}>
                      {slot.ex1.renk ? <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-xs font-medium">{slot.ex1.renk}</span> : "-"}
                    </td>
                    <td className={`p-2 text-center bg-emerald-50 ${slot.ex2.renk ? "" : "opacity-30"}`}>
                      {slot.ex2.renk ? <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-xs font-medium">{slot.ex2.renk}</span> : "-"}
                    </td>
                    <td className={`p-2 text-center bg-purple-50 ${slot.n3.renk ? "" : "opacity-30"}`}>
                      {slot.n3.renk ? <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded text-xs font-medium">{slot.n3.renk}</span> : "-"}
                    </td>
                    {si === 0 && <td rowSpan={day.slots.length} className="p-1 align-top"><DelBtn onClick={() => silGun(day.tarih)} /></td>}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── İŞ EMRİ PAGE ───
const IsEmriPage = () => {
  const [data, setData] = useState(IS_EMIRLERI);
  const [selected, setSelected] = useState(null);
  const [show, setShow] = useState(false);
  const [nf, setNf] = useState({ extrNo: "N1 E1", renkKodu: "", renk: "", dtex: "2500", tip: "FRZ", hammadde: "NATPET", boyaKodu: "", boyaYuzde: 2, yagYuzde: 1.5, sipTonaj: 5000, musteri: "GRAND" });

  const ekle = () => {
    const yeni = { ...nf, id: `IE-2026-${String(data.length + 415).padStart(4,"0")}`, tarih: new Date().toISOString().split("T")[0], boyaMiktar: 0, boyaLotu: "-", spinpack: "160 TRILOBAL", bukim: "145-S", bukumDevir: 4500, sipNo: 5960 + data.length, durum: "onaybekliyor", boyaYuzde: parseFloat(nf.boyaYuzde), yagYuzde: parseFloat(nf.yagYuzde), sipTonaj: parseFloat(nf.sipTonaj) };
    setData([...data, yeni]); setShow(false); showToast("Is emri olusturuldu");
  };
  const onayla = (id) => { setData(data.map(ie => ie.id === id ? { ...ie, durum: "onaylandi" } : ie)); showToast("Is emri onaylandi — ERP'ye aktarildi"); };
  const sil = (id) => { setData(data.filter(ie => ie.id !== id)); showToast("Is emri silindi"); };

  return (
    <div className="space-y-5">
      <Modal open={show} onClose={() => setShow(false)} title="Yeni Is Emri">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FF label="Extruder No"><select value={nf.extrNo} onChange={e => setNf({...nf, extrNo: e.target.value})} className={ic}>{["N1 E1","N1 E2","N3 E0","N2 E3","N2 E4"].map(o => <option key={o}>{o}</option>)}</select></FF>
            <FF label="Tip"><select value={nf.tip} onChange={e => setNf({...nf, tip: e.target.value})} className={ic}>{["FRZ","HS","PUN"].map(o => <option key={o}>{o}</option>)}</select></FF>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FF label="Renk Kodu"><input value={nf.renkKodu} onChange={e => setNf({...nf, renkKodu: e.target.value})} className={ic} placeholder="2306-51" /></FF>
            <FF label="Renk"><input value={nf.renk} onChange={e => setNf({...nf, renk: e.target.value})} className={ic} placeholder="GRI" /></FF>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FF label="DTEX"><input value={nf.dtex} onChange={e => setNf({...nf, dtex: e.target.value})} className={ic} /></FF>
            <FF label="Hammadde"><select value={nf.hammadde} onChange={e => setNf({...nf, hammadde: e.target.value})} className={ic}>{["NATPET","EPP","BASELL","ADVANCED","SİBEX","EPP/GLOBAL"].map(o => <option key={o}>{o}</option>)}</select></FF>
          </div>
          <FF label="Boya Kodu"><input value={nf.boyaKodu} onChange={e => setNf({...nf, boyaKodu: e.target.value})} className={ic} placeholder="CLARIANT 72332859" /></FF>
          <div className="grid grid-cols-3 gap-3">
            <FF label="Boya %"><input type="number" step="0.1" value={nf.boyaYuzde} onChange={e => setNf({...nf, boyaYuzde: e.target.value})} className={ic} /></FF>
            <FF label="Yag %"><input type="number" step="0.1" value={nf.yagYuzde} onChange={e => setNf({...nf, yagYuzde: e.target.value})} className={ic} /></FF>
            <FF label="Siparis (kg)"><input type="number" value={nf.sipTonaj} onChange={e => setNf({...nf, sipTonaj: e.target.value})} className={ic} /></FF>
          </div>
          <FF label="Musteri"><input value={nf.musteri} onChange={e => setNf({...nf, musteri: e.target.value})} className={ic} /></FF>
          <BtnSave onClick={ekle} label="Is Emri Olustur" />
        </div>
      </Modal>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={FileText} title="Is Emirleri" subtitle="Dijital is emri olustur, onayla ve ERP'ye aktar"
          action={<button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Yeni Is Emri</button>} />
        <div className="space-y-3">
          {data.map(ie => (
            <div key={ie.id} className={`border rounded-lg p-4 cursor-pointer transition-all ${selected === ie.id ? "border-blue-500 bg-blue-50 shadow-sm" : "border-gray-200 hover:border-gray-300"}`}
              onClick={() => setSelected(selected === ie.id ? null : ie.id)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-sm text-gray-900">{ie.id}</span>
                  <StatusBadge status={ie.durum} />
                </div>
                <span className="text-xs text-gray-500">{ie.tarih}</span>
              </div>
              <div className="grid grid-cols-4 gap-4 text-xs">
                <div><span className="text-gray-500">Extruder:</span> <span className="font-medium">{ie.extrNo}</span></div>
                <div><span className="text-gray-500">Renk:</span> <span className="font-medium">{ie.renkKodu} {ie.renk}</span></div>
                <div><span className="text-gray-500">DTEX:</span> <span className="font-medium">{ie.dtex}</span></div>
                <div><span className="text-gray-500">Hammadde:</span> <span className="font-medium">{ie.hammadde}</span></div>
              </div>
              {selected === ie.id && (
                <div className="mt-3 pt-3 border-t border-gray-200 grid grid-cols-2 gap-4">
                  <div className="space-y-2 text-xs">
                    <h4 className="font-bold text-gray-700">Urun Bilgileri</h4>
                    <div className="grid grid-cols-2 gap-1">
                      <span className="text-gray-500">Boya Kodu:</span><span className="font-mono">{ie.boyaKodu}</span>
                      <span className="text-gray-500">Boya Lotu:</span><span className="font-mono">{ie.boyaLotu}</span>
                      <span className="text-gray-500">Boya Miktari:</span><span className="font-mono">{ie.boyaMiktar} kg</span>
                      <span className="text-gray-500">Boya %:</span><span className="font-mono">{ie.boyaYuzde}%</span>
                      <span className="text-gray-500">Yag %:</span><span className="font-mono">{ie.yagYuzde}%</span>
                      <span className="text-gray-500">Hammadde %:</span><span className="font-mono">{(100 - ie.boyaYuzde - ie.yagYuzde).toFixed(1)}%</span>
                    </div>
                    <div className={`mt-1 p-1.5 rounded text-xs font-medium ${(100 - ie.boyaYuzde - ie.yagYuzde + ie.boyaYuzde + ie.yagYuzde) === 100 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                      Toplam: %{(100 - ie.boyaYuzde - ie.yagYuzde + ie.boyaYuzde + ie.yagYuzde).toFixed(1)} <CheckCircle size={12} className="inline ml-1" />
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <h4 className="font-bold text-gray-700">Makine Ayarlari</h4>
                    <div className="grid grid-cols-2 gap-1">
                      <span className="text-gray-500">Spinpack:</span><span className="font-mono">{ie.spinpack}</span>
                      <span className="text-gray-500">Bukim:</span><span className="font-mono">{ie.bukim}</span>
                      <span className="text-gray-500">Bukim Devir:</span><span className="font-mono">{ie.bukumDevir}</span>
                      <span className="text-gray-500">Siparis No:</span><span className="font-mono">{ie.sipNo}</span>
                      <span className="text-gray-500">Siparis Tonaj:</span><span className="font-mono">{ie.sipTonaj.toLocaleString()} kg</span>
                      <span className="text-gray-500">Musteri:</span><span className="font-mono">{ie.musteri}</span>
                    </div>
                    <div className="flex gap-2 mt-2">
                      {ie.durum === "onaybekliyor" && <button onClick={e => { e.stopPropagation(); onayla(ie.id); }} className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-emerald-700"><Check size={12} /> Onayla & ERP'ye Aktar</button>}
                      <button onClick={e => { e.stopPropagation(); showToast("Yazdirma islemi baslatildi — " + ie.id); }} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-200"><Printer size={12} /> Yazdir</button>
                      <button onClick={e => { e.stopPropagation(); sil(ie.id); }} className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1.5 rounded text-xs font-medium hover:bg-red-100"><Trash2 size={12} /> Sil</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Bobin Takip Page kaldırıldı (patron talebi)

// ─── ORTALAMA DTEX HESAPLAMA PAGE ───
const OrtDtexPage = () => {
  // Müdür, makine devir/pozisyon durumuna göre hesaplama DTEX'ini belirler
  // Örnek: Tricolor 3 poz 2900 devir = 4700 dtex ürün, ama 2 poz 2900 devir = 3000 dtex ile hesaplanır
  // g/m = dtex / 10000 (ör: 3000 dtex → 0.30 g/m)
  const [dtexGirisleri, setDtexGirisleri] = useState([
    { id: 1, urunTipi: "4700-PUN", nominalDtex: 4700, mudurDtex: 3000, pozisyon: 3, devir: 2900, makine: "N3 Tricolor", uretimKg: 215442, aciklama: "3 poz 2900 dev → 4700, ama 2 poz hesap icin 3000" },
    { id: 2, urunTipi: "2000-FZ", nominalDtex: 2000, mudurDtex: 2000, pozisyon: 2, devir: 2900, makine: "N1/N2 Mono", uretimKg: 81166, aciklama: "" },
    { id: 3, urunTipi: "1900-HS", nominalDtex: 1900, mudurDtex: 1900, pozisyon: 2, devir: 2900, makine: "N1/N2 Mono", uretimKg: 76106, aciklama: "" },
    { id: 4, urunTipi: "1500-HS", nominalDtex: 1500, mudurDtex: 1500, pozisyon: 2, devir: 2900, makine: "N1/N2 Mono", uretimKg: 51313, aciklama: "" },
    { id: 5, urunTipi: "2500-FRZ", nominalDtex: 2500, mudurDtex: 2500, pozisyon: 2, devir: 2900, makine: "N1/N2 Mono", uretimKg: 34363, aciklama: "" },
    { id: 6, urunTipi: "2500X3-FRZ", nominalDtex: 2500, mudurDtex: 2500, pozisyon: 3, devir: 2900, makine: "N3 Tricolor", uretimKg: 15490, aciklama: "" },
    { id: 7, urunTipi: "2000-PUN", nominalDtex: 2000, mudurDtex: 2000, pozisyon: 2, devir: 2900, makine: "N1/N2 Mono", uretimKg: 6674, aciklama: "" },
    { id: 8, urunTipi: "1600-HS", nominalDtex: 1600, mudurDtex: 1600, pozisyon: 2, devir: 2900, makine: "N1/N2 Mono", uretimKg: 3450, aciklama: "" },
  ]);

  const updateField = (id, field, val) => {
    setDtexGirisleri(prev => prev.map(d => d.id === id ? { ...d, [field]: field === "aciklama" || field === "makine" ? val : (parseFloat(val) || 0) } : d));
  };

  // Ağırlıklı ortalama: Σ(hesapDtex × üretimKg) / Σ(üretimKg)
  const toplamAgirlik = dtexGirisleri.reduce((s, d) => s + d.uretimKg, 0);
  const agirlikliToplam = dtexGirisleri.reduce((s, d) => s + (d.mudurDtex * d.uretimKg), 0);
  const ortDtex = toplamAgirlik > 0 ? Math.round(agirlikliToplam / toplamAgirlik) : 0;

  return (
    <div className="space-y-5">
      {/* Sonuç kartları */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-indigo-900 mb-1">Subat 2026 — Aylik Ortalama DTEX</h3>
            <p className="text-xs text-indigo-600">Mudur hesaplama DTEX'i × uretim agirligi ile agirlıklı ortalama</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-indigo-800">{ortDtex}</div>
            <div className="text-xs text-indigo-500">Ort. NEUMAG DTEX</div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 text-center">
          <div className="bg-white/60 rounded-lg p-2">
            <div className="text-lg font-bold text-gray-800">{(toplamAgirlik / 1000).toFixed(0)}</div>
            <div className="text-xs text-gray-500">Toplam Uretim (ton)</div>
          </div>
          <div className="bg-white/60 rounded-lg p-2">
            <div className="text-lg font-bold text-gray-800">{dtexGirisleri.length}</div>
            <div className="text-xs text-gray-500">Urun Cesidi</div>
          </div>
          <div className="bg-white/60 rounded-lg p-2">
            <div className="text-lg font-bold text-indigo-700">{(ortDtex / 10000).toFixed(2)}</div>
            <div className="text-xs text-gray-500">Ort g/m (dtex÷10000)</div>
          </div>
          <div className="bg-white/60 rounded-lg p-2">
            <div className="text-lg font-bold text-gray-800">{(agirlikliToplam / 1e9).toFixed(2)}B</div>
            <div className="text-xs text-gray-500">DTEX × KG Toplam</div>
          </div>
        </div>
      </div>

      {/* Ana hesaplama tablosu */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={Gauge} title="Urun Bazli DTEX Hesaplama" subtitle="Mudur, makine hizi ve pozisyon sayisina gore hesaplama DTEX'ini belirler" />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left p-2 font-semibold text-gray-600">Urun</th>
                <th className="text-center p-2 font-semibold text-gray-600">Nominal DTEX</th>
                <th className="text-center p-2 font-semibold text-gray-600">Makine</th>
                <th className="text-center p-2 font-semibold text-gray-600">Poz</th>
                <th className="text-center p-2 font-semibold text-gray-600">Devir</th>
                <th className="text-center p-2 font-semibold text-gray-600 bg-indigo-50">Hesaplama DTEX</th>
                <th className="text-center p-2 font-semibold text-gray-600 bg-cyan-50">g/m</th>
                <th className="text-right p-2 font-semibold text-gray-600">Uretim (kg)</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-blue-50">DTEX × KG</th>
              </tr>
            </thead>
            <tbody>
              {dtexGirisleri.map(d => {
                const carpim = d.mudurDtex * d.uretimKg;
                const gramMetre = (d.mudurDtex / 10000).toFixed(2);
                const farkVar = d.nominalDtex !== d.mudurDtex;
                return (
                  <tr key={d.id} className={`border-b border-gray-100 hover:bg-gray-50 ${farkVar ? "bg-amber-50/30" : ""}`}>
                    <td className="p-2 font-semibold text-gray-900">{d.urunTipi}</td>
                    <td className="p-2 text-center font-mono text-gray-500">{d.nominalDtex}</td>
                    <td className="p-2 text-center text-gray-600">{d.makine}</td>
                    <td className="p-2 text-center">
                      <input type="number" value={d.pozisyon} onChange={e => updateField(d.id, "pozisyon", e.target.value)}
                        className="w-12 text-center border border-gray-200 rounded px-1 py-0.5 font-mono bg-white focus:ring-1 focus:ring-indigo-300 focus:outline-none" />
                    </td>
                    <td className="p-2 text-center">
                      <input type="number" value={d.devir} onChange={e => updateField(d.id, "devir", e.target.value)}
                        className="w-16 text-center border border-gray-200 rounded px-1 py-0.5 font-mono bg-white focus:ring-1 focus:ring-indigo-300 focus:outline-none" />
                    </td>
                    <td className="p-2 bg-indigo-50">
                      <input type="number" value={d.mudurDtex} onChange={e => updateField(d.id, "mudurDtex", e.target.value)}
                        className="w-20 text-center border border-indigo-300 rounded px-2 py-1 font-mono font-bold text-indigo-800 bg-white focus:ring-2 focus:ring-indigo-400 focus:outline-none" />
                    </td>
                    <td className="p-2 text-center font-mono font-bold bg-cyan-50 text-cyan-800">{gramMetre}</td>
                    <td className="p-2 text-right font-mono">{d.uretimKg.toLocaleString()}</td>
                    <td className="p-2 text-right font-mono bg-blue-50 font-bold">{carpim.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
                <td className="p-2" colSpan={5}>AGIRLIKLI ORTALAMA</td>
                <td className="p-2 text-center bg-indigo-100 text-indigo-900 font-mono text-base">{ortDtex}</td>
                <td className="p-2 text-center bg-cyan-100 text-cyan-900 font-mono">{(ortDtex / 10000).toFixed(2)}</td>
                <td className="p-2 text-right font-mono">{toplamAgirlik.toLocaleString()}</td>
                <td className="p-2 text-right font-mono bg-blue-100">{agirlikliToplam.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Hesaplama açıklaması */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-xs text-indigo-700">
            <strong>Hesaplama Yontemi:</strong>
            <div className="mt-1 space-y-1">
              <div>1. Her urun icin mudur, makine konfigurasyon DTEX'ini girer</div>
              <div>2. Hesaplama DTEX × o urunun uretim kg'i carpilir</div>
              <div>3. Tum urunlerin carpimi toplanir</div>
              <div>4. Toplam uretim kg'a bolunur = <strong>Agirlıklı Ortalama DTEX</strong></div>
            </div>
          </div>
          <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-3 text-xs text-cyan-700">
            <strong>g/m = DTEX ÷ 10.000</strong>
            <div className="mt-1 space-y-1">
              <div>4700 dtex → 0.47 g/m (3 poz, tricolor tam kapasite)</div>
              <div>3000 dtex → 0.30 g/m (2 poz hesap, ayni devir)</div>
              <div>2500 dtex → 0.25 g/m</div>
              <div>1500 dtex → 0.15 g/m</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grafik: Nominal vs Hesaplama DTEX */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <SectionHeader icon={BarChart3} title="Nominal vs Hesaplama DTEX" subtitle="Mudur girdisi ile nominal urun DTEX karsilastirmasi" />
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={dtexGirisleri.map(d => ({ name: d.urunTipi, nominal: d.nominalDtex, hesaplama: d.mudurDtex, uretimTon: Math.round(d.uretimKg / 1000) }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 9 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="nominal" name="Nominal DTEX" fill="#c7d2fe" radius={[3, 3, 0, 0]} />
            <Bar dataKey="hesaplama" name="Hesaplama DTEX" fill="#6366f1" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ─── MAKİNE DURUŞ PAGE ───
const MakineDurusPage = () => {
  const [data, setData] = useState(MAKINE_DURUS);
  const [show, setShow] = useState(false);
  const [nf, setNf] = useState({ tarih: "2026-04-03", makine: "N1 EXT1", baslangic: "08:00", bitis: "08:30", neden: "", planlanan: true });
  const toplamSure = data.reduce((s, d) => s + d.sure, 0);
  const planliSure = data.filter(d => d.planlanan).reduce((s, d) => s + d.sure, 0);
  const plansizSure = toplamSure - planliSure;

  const hesaplaSure = (b, e) => {
    const [bh, bm] = b.split(":").map(Number); const [eh, em] = e.split(":").map(Number);
    let dk = (eh * 60 + em) - (bh * 60 + bm); if (dk < 0) dk += 1440; return dk;
  };
  const ekle = () => {
    const sure = hesaplaSure(nf.baslangic, nf.bitis);
    setData([...data, { ...nf, id: data.length + 10, sure, planlanan: nf.planlanan }]);
    setShow(false); showToast("Durus kaydedildi");
  };
  const sil = (id) => { setData(data.filter(d => d.id !== id)); showToast("Durus silindi"); };

  return (
    <div className="space-y-5">
      <Modal open={show} onClose={() => setShow(false)} title="Durus Kaydet">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FF label="Tarih"><input type="date" value={nf.tarih} onChange={e => setNf({...nf, tarih: e.target.value})} className={ic} /></FF>
            <FF label="Makine"><select value={nf.makine} onChange={e => setNf({...nf, makine: e.target.value})} className={ic}>{["N1 EXT1","N1 EXT2","N3 E0","BUKÜM","HEAT-SET"].map(o => <option key={o}>{o}</option>)}</select></FF>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FF label="Baslangic"><input type="time" value={nf.baslangic} onChange={e => setNf({...nf, baslangic: e.target.value})} className={ic} /></FF>
            <FF label="Bitis"><input type="time" value={nf.bitis} onChange={e => setNf({...nf, bitis: e.target.value})} className={ic} /></FF>
          </div>
          <div className="text-xs text-gray-500">Hesaplanan sure: <strong>{hesaplaSure(nf.baslangic, nf.bitis)} dk</strong></div>
          <FF label="Neden"><input value={nf.neden} onChange={e => setNf({...nf, neden: e.target.value})} className={ic} placeholder="ör: Spinpack degisimi" /></FF>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={nf.planlanan} onChange={e => setNf({...nf, planlanan: e.target.checked})} id="planli" className="rounded" />
            <label htmlFor="planli" className="text-sm text-gray-700">Planli durus</label>
          </div>
          <BtnSave onClick={ekle} label="Durus Kaydet" />
        </div>
      </Modal>
      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={Timer} label="Toplam Durus Suresi" value={toplamSure} unit="dk" color="red" />
        <StatCard icon={Clock} label="Planli Durus" value={planliSure} unit="dk" color="amber" sub={`${data.filter(d => d.planlanan).length} adet`} />
        <StatCard icon={AlertTriangle} label="Plansiz Durus" value={plansizSure} unit="dk" color="red" sub={`${data.filter(d => !d.planlanan).length} adet`} />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={Wrench} title="Makine Durus Kayitlari" subtitle="Planli ve plansiz duruslarin dijital takibi"
          action={<button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Durus Kaydet</button>} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left p-2 font-semibold text-gray-600">Tarih</th>
                <th className="text-left p-2 font-semibold text-gray-600">Makine</th>
                <th className="text-center p-2 font-semibold text-gray-600">Baslangic</th>
                <th className="text-center p-2 font-semibold text-gray-600">Bitis</th>
                <th className="text-right p-2 font-semibold text-gray-600">Sure (dk)</th>
                <th className="text-left p-2 font-semibold text-gray-600">Neden</th>
                <th className="text-center p-2 font-semibold text-gray-600">Tip</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.id} className={`border-b border-gray-100 hover:bg-gray-50 ${!row.planlanan ? "bg-red-50" : ""}`}>
                  <td className="p-2 text-gray-600">{row.tarih}</td>
                  <td className="p-2 font-medium text-gray-900">{row.makine}</td>
                  <td className="p-2 text-center font-mono">{row.baslangic}</td>
                  <td className="p-2 text-center font-mono">{row.bitis}</td>
                  <td className="p-2 text-right font-mono font-bold">{row.sure}</td>
                  <td className="p-2 text-gray-700">{row.neden}</td>
                  <td className="p-2 text-center"><StatusBadge status={row.planlanan ? "beklemede" : "kritik"} /></td>
                  <td className="p-1"><DelBtn onClick={() => sil(row.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── VARDİYA ÜRETİM PAGE ───
const VardiyaPage = () => {
  const [data, setData] = useState(VARDIYA_URETIM);
  const [show, setShow] = useState(false);
  const [nf, setNf] = useState({ vardiya: "A", bolum: "NEUMAG", grandKodu: "", dtex: 2500, lot: 6220, brutKg: 0, daraKg: 0, telef: 0, ikinciKal: 0 });

  const ekle = () => {
    const brut = parseFloat(nf.brutKg) || 0; const dara = parseFloat(nf.daraKg) || 0;
    const yeni = { id: data.length + 10, tarih: new Date().toISOString().split("T")[0], vardiya: nf.vardiya, bolum: nf.bolum, grandKodu: nf.grandKodu, dtex: parseFloat(nf.dtex), flament: 0, tip: "-", lot: parseInt(nf.lot), hammaddeKg: 0, brutKg: brut, netKg: brut - dara, paletkgKarton: dara, bobinSayisi: 0, telef: parseFloat(nf.telef) || 0, ikinciKal: parseFloat(nf.ikinciKal) || 0 };
    setData([...data, yeni]); setShow(false); showToast("Vardiya girisi kaydedildi");
  };
  const sil = (id) => { setData(data.filter(d => d.id !== id)); showToast("Kayit silindi"); };

  return (
    <div className="space-y-5">
      <Modal open={show} onClose={() => setShow(false)} title="Vardiya Uretim Girisi">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FF label="Vardiya"><select value={nf.vardiya} onChange={e => setNf({...nf, vardiya: e.target.value})} className={ic}>{["A","B","C","D"].map(o => <option key={o}>{o}</option>)}</select></FF>
            <FF label="Bolum"><select value={nf.bolum} onChange={e => setNf({...nf, bolum: e.target.value})} className={ic}>{["NEUMAG","BUKÜM","HEAT-SET"].map(o => <option key={o}>{o}</option>)}</select></FF>
          </div>
          <FF label="Grand Kodu"><input value={nf.grandKodu} onChange={e => setNf({...nf, grandKodu: e.target.value})} className={ic} placeholder="2306-51 GRI" /></FF>
          <div className="grid grid-cols-2 gap-3">
            <FF label="DTEX"><input type="number" value={nf.dtex} onChange={e => setNf({...nf, dtex: e.target.value})} className={ic} /></FF>
            <FF label="Lot"><input type="number" value={nf.lot} onChange={e => setNf({...nf, lot: e.target.value})} className={ic} /></FF>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FF label="Brut KG"><input type="number" value={nf.brutKg} onChange={e => setNf({...nf, brutKg: e.target.value})} className={ic} /></FF>
            <FF label="Dara KG (palet+karton)"><input type="number" value={nf.daraKg} onChange={e => setNf({...nf, daraKg: e.target.value})} className={ic} /></FF>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded p-2 text-xs text-emerald-700">NET = {(parseFloat(nf.brutKg) || 0) - (parseFloat(nf.daraKg) || 0)} kg (otomatik)</div>
          <div className="grid grid-cols-2 gap-3">
            <FF label="Telef (kg)"><input type="number" value={nf.telef} onChange={e => setNf({...nf, telef: e.target.value})} className={ic} /></FF>
            <FF label="2. Kalite (kg)"><input type="number" value={nf.ikinciKal} onChange={e => setNf({...nf, ikinciKal: e.target.value})} className={ic} /></FF>
          </div>
          <BtnSave onClick={ekle} label="Kaydet" />
        </div>
      </Modal>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={Clock} title="Vardiya Uretim Girisi" subtitle="NEUMAG + BUKÜM + HEAT-SET bolumlerinde brut/net ayrimi"
          action={<button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Vardiya Girisi</button>} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left p-2 font-semibold text-gray-600">Bolum</th>
                <th className="text-left p-2 font-semibold text-gray-600">Grand Kodu</th>
                <th className="text-center p-2 font-semibold text-gray-600">DTEX</th>
                <th className="text-center p-2 font-semibold text-gray-600">Lot</th>
                <th className="text-right p-2 font-semibold text-gray-600">Brut (kg)</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-amber-50">Dara (kg)</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-emerald-50">NET (kg)</th>
                <th className="text-right p-2 font-semibold text-gray-600 bg-red-50">Telef (kg)</th>
                <th className="text-right p-2 font-semibold text-gray-600">2. Kal</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-2"><span className={`px-2 py-0.5 rounded text-xs font-semibold ${row.bolum === "NEUMAG" ? "bg-blue-100 text-blue-700" : row.bolum === "BUKÜM" ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"}`}>{row.bolum}</span></td>
                  <td className="p-2 font-medium text-gray-900">{row.grandKodu}</td>
                  <td className="p-2 text-center">{row.dtex}</td>
                  <td className="p-2 text-center font-mono">{row.lot}</td>
                  <td className="p-2 text-right font-mono">{row.brutKg.toLocaleString()}</td>
                  <td className="p-2 text-right font-mono bg-amber-50 text-amber-700">{row.paletkgKarton}</td>
                  <td className="p-2 text-right font-mono font-bold bg-emerald-50 text-emerald-800">{row.netKg.toLocaleString()}</td>
                  <td className="p-2 text-right font-mono bg-red-50 text-red-700 font-semibold">{row.telef}</td>
                  <td className="p-2 text-right font-mono">{row.ikinciKal || "-"}</td>
                  <td className="p-1"><DelBtn onClick={() => sil(row.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
          <strong>Otomatik Hesaplama:</strong> NET = BRUT - DARA (palet + karton + strec film). Sistem otomatik olarak brut tartidan dara farkini cikarir.
        </div>
      </div>
    </div>
  );
};

// ─── DASHBOARD ───
const DashboardPage = () => {
  const toplamUretim = AYLIK_RAPOR_DATA.reduce((s, d) => s + d.neumagUretim, 0);
  const toplamFire = AYLIK_RAPOR_DATA.reduce((s, d) => s + d.toplamFire, 0);
  const ortFire = ((toplamFire / toplamUretim) * 100).toFixed(2);
  const toplamSiparis = SIPARIS_DATA.reduce((s, d) => s + d.siparisTonaj, 0);

  const uretimChart = AYLIK_RAPOR_DATA.map(d => ({
    name: d.urunTipi, uretim: Math.round(d.neumagUretim / 1000), sevk: Math.round(d.sevkTonaj / 1000), fire: d.fireOrani,
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard icon={Factory} label="Neumag Uretim" value={Math.round(toplamUretim / 1000)} unit="ton" color="blue" trend="up" trendValue="+3.2%" />
        <StatCard icon={Package} label="Toplam Siparis" value={Math.round(toplamSiparis / 1000)} unit="ton" color="green" />
        <StatCard icon={AlertTriangle} label="Ort. Fire" value={ortFire} unit="%" color={parseFloat(ortFire) > 3 ? "red" : "amber"} />
        <StatCard icon={Wrench} label="Plansiz Durus" value={MAKINE_DURUS.filter(d => !d.planlanan).reduce((s, d) => s + d.sure, 0)} unit="dk" color="red" />
        <StatCard icon={FileText} label="Onay Bekleyen" value={IS_EMIRLERI.filter(ie => ie.durum === "onaybekliyor").length} unit="is emri" color="amber" />
        <StatCard icon={Users} label="Aktif Extruder" value={`${NEUMAG_EXTRUDERS.filter(e => e.durum === "aktif").length}/${NEUMAG_EXTRUDERS.length}`} unit="" color="green" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <SectionHeader icon={Factory} title="NEUMAG Extruder Durumu" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {NEUMAG_EXTRUDERS.map(ext => (
            <div key={ext.id} className={`p-3 rounded-lg border-2 ${ext.durum === "aktif" ? "border-emerald-300 bg-emerald-50" : "border-gray-200 bg-gray-50"}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-sm text-gray-900">{ext.id}</span>
                <StatusBadge status={ext.durum} />
              </div>
              {ext.durum === "aktif" && (
                <div className="space-y-0.5 text-xs text-gray-600">
                  <div><span className="font-medium">DTEX:</span> {ext.dtex}</div>
                  <div><span className="font-medium">Hammadde:</span> {ext.hammadde}</div>
                  <div className="truncate"><span className="font-medium">Renk:</span> {ext.renk}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={BarChart3} title="Uretim vs Sevk (ton)" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={uretimChart} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} />
              <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="uretim" name="Uretim" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="sevk" name="Sevk" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <SectionHeader icon={AlertTriangle} title="Fire Orani Karsilastirma (%)" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={uretimChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} tickFormatter={v => `%${v}`} />
              <Tooltip formatter={(v) => `%${v.toFixed(2)}`} />
              <Bar dataKey="fire" name="Fire %" fill="#ef4444" radius={[3, 3, 0, 0]}>
                {uretimChart.map((d, i) => <Cell key={i} fill={d.fire > 4 ? "#ef4444" : d.fire > 3 ? "#f59e0b" : "#10b981"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <SectionHeader icon={Bell} title="Uyarilar" />
        <div className="space-y-2">
          {[
            { type: "error", msg: "2000-PUN fire orani %6.35 — hedef %4 ustunde!", hedef: "rapor" },
            { type: "error", msg: "Plansiz makine durusu: N1 EXT2 — 85 dk (iplik kopma)", hedef: "durus" },
            { type: "warning", msg: "1 adet is emri onay bekliyor — IE-2026-0413", hedef: "isemri" },
            { type: "warning", msg: "EPP stoku 11.5 ton — planlama icin kontrol edin", hedef: "hammadde" },
            { type: "info", msg: "CPC214-02X K.GRI siparisi %90.7 tamamlandi", hedef: "siparis" },
            { type: "success", msg: "NATPET stok seviyesi yeterli — 472 ton mevcut", hedef: "hammadde" },
          ].map((a, i) => (
            <button key={i} onClick={() => { goToPage(a.hedef); showToast(`${a.hedef.charAt(0).toUpperCase() + a.hedef.slice(1)} sayfasina yonlendirildi`); }}
              className={`w-full text-left flex items-start gap-2 p-2.5 rounded-lg text-xs cursor-pointer transition-all hover:scale-[1.01] hover:shadow-sm ${
              a.type === "error" ? "bg-red-50 border border-red-200 text-red-700 hover:bg-red-100" :
              a.type === "warning" ? "bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100" :
              a.type === "success" ? "bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100" :
              "bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100"
            }`}>
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              <div className="flex-1">{a.msg}</div>
              <ChevronRight size={14} className="shrink-0 mt-0.5 opacity-50" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Hammadde, Siparis, Boya, Rapor pages (compact) ───
const HammaddePage = () => {
  const [data, setData] = useState(HAMMADDE_DATA);
  const [show, setShow] = useState(false);
  const [nf, setNf] = useState({ ad: "", birimFiyat: 1.0, planlama: 0, kalan: 0, tedarikci: "" });
  const ekle = () => { setData([...data, { ...nf, id: data.length + 10, birimFiyat: parseFloat(nf.birimFiyat), planlama: parseFloat(nf.planlama), kalan: parseFloat(nf.kalan) }]); setShow(false); showToast("Hammadde eklendi"); };
  const sil = (id) => { setData(data.filter(d => d.id !== id)); showToast("Hammadde silindi"); };
  return (
    <>
    <Modal open={show} onClose={() => setShow(false)} title="Hammadde Ekle">
      <div className="space-y-3">
        <FF label="Hammadde Adi"><input value={nf.ad} onChange={e => setNf({...nf, ad: e.target.value})} className={ic} placeholder="ör: NATPET" /></FF>
        <div className="grid grid-cols-2 gap-3">
          <FF label="Birim Fiyat ($)"><input type="number" step="0.01" value={nf.birimFiyat} onChange={e => setNf({...nf, birimFiyat: e.target.value})} className={ic} /></FF>
          <FF label="Tedarikci"><input value={nf.tedarikci} onChange={e => setNf({...nf, tedarikci: e.target.value})} className={ic} /></FF>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FF label="Planlama (kg)"><input type="number" value={nf.planlama} onChange={e => setNf({...nf, planlama: e.target.value})} className={ic} /></FF>
          <FF label="Kalan (kg)"><input type="number" value={nf.kalan} onChange={e => setNf({...nf, kalan: e.target.value})} className={ic} /></FF>
        </div>
        <BtnSave onClick={ekle} />
      </div>
    </Modal>
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <SectionHeader icon={Package} title="Hammadde Stok & Maliyet" subtitle="Stok durumu + birim fiyat takibi" action={<button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Ekle</button>} />
      <table className="w-full text-xs">
        <thead><tr className="bg-gray-50 border-b border-gray-200">
          <th className="text-left p-2 font-semibold text-gray-600">Hammadde</th>
          <th className="text-left p-2 font-semibold text-gray-600">Tedarikci</th>
          <th className="text-right p-2 font-semibold text-gray-600">Birim Fiyat</th>
          <th className="text-right p-2 font-semibold text-gray-600">Planlama (kg)</th>
          <th className="text-right p-2 font-semibold text-gray-600">Kalan (kg)</th>
          <th className="text-center p-2 font-semibold text-gray-600">Durum</th>
          <th className="w-8"></th>
        </tr></thead>
        <tbody>{data.map(r => {
          const d = r.kalan === 0 ? "stok yok" : r.kalan > r.planlama * 0.8 ? "yeterli" : "azaliyor";
          return <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="p-2 font-medium">{r.ad}</td><td className="p-2 text-gray-600">{r.tedarikci}</td>
            <td className="p-2 text-right font-mono">${r.birimFiyat}</td>
            <td className="p-2 text-right font-mono">{r.planlama.toLocaleString()}</td>
            <td className="p-2 text-right font-mono font-bold">{r.kalan.toLocaleString()}</td>
            <td className="p-2 text-center"><StatusBadge status={d === "yeterli" ? "aktif" : d === "azaliyor" ? "beklemede" : "pasif"} /></td>
            <td className="p-1"><DelBtn onClick={() => sil(r.id)} /></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    </>
  );
};

const SiparisPage = () => {
  const [data, setData] = useState(SIPARIS_DATA);
  const [f, setF] = useState("");
  const [show, setShow] = useState(false);
  const [nf, setNf] = useState({ dtex: "", grandKodu: "", lot: 6220, boyaKodu: "", boyaYuzde: 2, boyaMiktar: 0, siparisTonaj: 5000 });
  const filtered = data.filter(s => s.grandKodu.toLowerCase().includes(f.toLowerCase()) || s.dtex.toLowerCase().includes(f.toLowerCase()));
  const ekle = () => { setData([...data, { ...nf, id: data.length + 10, kalanTonaj: 0, uretilenTonaj: 0, puntali: 0, bukumlu: 0, depoHazir: 0, lot: parseInt(nf.lot), boyaYuzde: parseFloat(nf.boyaYuzde), boyaMiktar: parseFloat(nf.boyaMiktar), siparisTonaj: parseFloat(nf.siparisTonaj) }]); setShow(false); showToast("Siparis eklendi"); };
  const sil = (id) => { setData(data.filter(d => d.id !== id)); showToast("Siparis silindi"); };
  return (
    <>
    <Modal open={show} onClose={() => setShow(false)} title="Siparis Ekle">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FF label="DTEX"><input value={nf.dtex} onChange={e => setNf({...nf, dtex: e.target.value})} className={ic} placeholder="2500X3 FRZ" /></FF>
          <FF label="Grand Kodu"><input value={nf.grandKodu} onChange={e => setNf({...nf, grandKodu: e.target.value})} className={ic} placeholder="CPC214-02X K.GRI" /></FF>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FF label="Lot"><input type="number" value={nf.lot} onChange={e => setNf({...nf, lot: e.target.value})} className={ic} /></FF>
          <FF label="Boya Kodu"><input value={nf.boyaKodu} onChange={e => setNf({...nf, boyaKodu: e.target.value})} className={ic} /></FF>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FF label="Boya %"><input type="number" step="0.1" value={nf.boyaYuzde} onChange={e => setNf({...nf, boyaYuzde: e.target.value})} className={ic} /></FF>
          <FF label="Boya Miktar (kg)"><input type="number" value={nf.boyaMiktar} onChange={e => setNf({...nf, boyaMiktar: e.target.value})} className={ic} /></FF>
          <FF label="Siparis Tonaj"><input type="number" value={nf.siparisTonaj} onChange={e => setNf({...nf, siparisTonaj: e.target.value})} className={ic} /></FF>
        </div>
        <BtnSave onClick={ekle} />
      </div>
    </Modal>
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <SectionHeader icon={ClipboardList} title="Siparis & Uretim Takip" subtitle="Ilerleme + puntali/bukumlu/depo"
        action={<div className="flex items-center gap-2">
          <div className="relative"><Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Ara..." value={f} onChange={e => setF(e.target.value)} className="pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 w-44" /></div>
          <button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Ekle</button>
        </div>} />
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead><tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left p-2 font-semibold text-gray-600">DTEX</th><th className="text-left p-2 font-semibold text-gray-600">Grand Kodu</th>
            <th className="text-right p-2 font-semibold text-gray-600">Siparis</th><th className="text-right p-2 font-semibold text-gray-600">Uretilen</th>
            <th className="text-center p-2 font-semibold text-gray-600 w-32">Ilerleme</th>
            <th className="text-right p-2 font-semibold text-gray-600">Puntali</th><th className="text-right p-2 font-semibold text-gray-600">Bukumlu</th><th className="text-right p-2 font-semibold text-gray-600">Depo</th>
            <th className="w-8"></th>
          </tr></thead>
          <tbody>{filtered.map(r => {
            const p = r.siparisTonaj > 0 ? Math.min(100, (r.uretilenTonaj / r.siparisTonaj) * 100) : 0;
            return <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-2 font-medium">{r.dtex}</td>
              <td className="p-2"><span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-medium">{r.grandKodu}</span></td>
              <td className="p-2 text-right font-mono">{r.siparisTonaj.toLocaleString()}</td>
              <td className="p-2 text-right font-mono font-bold">{r.uretilenTonaj.toLocaleString()}</td>
              <td className="p-2"><div className="flex items-center gap-1.5"><div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"><div className={`h-full rounded-full ${p >= 90 ? "bg-emerald-500" : p >= 50 ? "bg-blue-500" : "bg-amber-500"}`} style={{ width: `${p}%` }} /></div><span className="text-xs font-medium w-8 text-right">{p.toFixed(0)}%</span></div></td>
              <td className="p-2 text-right font-mono">{r.puntali.toLocaleString()}</td>
              <td className="p-2 text-right font-mono">{r.bukumlu.toLocaleString()}</td>
              <td className="p-2 text-right font-mono">{r.depoHazir.toLocaleString()}</td>
              <td className="p-1"><DelBtn onClick={() => sil(r.id)} /></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </div>
    </>
  );
};

const BoyaPage = () => {
  const [data, setData] = useState(BOYA_STOK_DATA);
  const [show, setShow] = useState(false);
  const [nf, setNf] = useState({ kod: "", renk: "", dtex: "2500X3", boyaMik: 0, dozaj: 2, fiyat: 0, tedarikci: "" });
  const ekle = () => {
    const bm = parseFloat(nf.boyaMik) || 0; const fy = parseFloat(nf.fiyat) || 0; const dz = parseFloat(nf.dozaj) || 2;
    setData([...data, { ...nf, id: data.length + 10, boyaMik: bm, dozaj: dz, fiyat: fy, odenen: bm * fy, gereken: dz > 0 ? Math.round(bm / (dz / 100)) : 0, uretilen: 0, fire: 0 }]);
    setShow(false); showToast("Boya eklendi");
  };
  const sil = (id) => { setData(data.filter(d => d.id !== id)); showToast("Boya silindi"); };
  return (
    <>
    <Modal open={show} onClose={() => setShow(false)} title="Boya Ekle">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FF label="Kod"><input value={nf.kod} onChange={e => setNf({...nf, kod: e.target.value})} className={ic} placeholder="7612-02X" /></FF>
          <FF label="Renk"><input value={nf.renk} onChange={e => setNf({...nf, renk: e.target.value})} className={ic} placeholder="BORDO" /></FF>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FF label="DTEX"><input value={nf.dtex} onChange={e => setNf({...nf, dtex: e.target.value})} className={ic} /></FF>
          <FF label="Boya Miktar (kg)"><input type="number" value={nf.boyaMik} onChange={e => setNf({...nf, boyaMik: e.target.value})} className={ic} /></FF>
          <FF label="Dozaj"><input type="number" step="0.1" value={nf.dozaj} onChange={e => setNf({...nf, dozaj: e.target.value})} className={ic} /></FF>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FF label="Fiyat (EUR)"><input type="number" step="0.01" value={nf.fiyat} onChange={e => setNf({...nf, fiyat: e.target.value})} className={ic} /></FF>
          <FF label="Tedarikci"><input value={nf.tedarikci} onChange={e => setNf({...nf, tedarikci: e.target.value})} className={ic} placeholder="AVIENT" /></FF>
        </div>
        <BtnSave onClick={ekle} />
      </div>
    </Modal>
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <SectionHeader icon={Droplets} title="Boya Stok & Maliyet" subtitle="Renk bazli maliyet + fire"
        action={<button onClick={() => setShow(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"><Plus size={14} /> Ekle</button>} />
      <table className="w-full text-xs">
        <thead><tr className="bg-gray-50 border-b border-gray-200">
          <th className="text-left p-2 font-semibold text-gray-600">Kod</th><th className="text-left p-2 font-semibold text-gray-600">Renk</th>
          <th className="text-right p-2 font-semibold text-gray-600">Boya (kg)</th><th className="text-center p-2 font-semibold text-gray-600">Dozaj</th>
          <th className="text-right p-2 font-semibold text-gray-600">Fiyat (EUR)</th><th className="text-right p-2 font-semibold text-gray-600">Odenen</th>
          <th className="text-right p-2 font-semibold text-gray-600">Gereken</th><th className="text-right p-2 font-semibold text-gray-600">Uretilen</th>
          <th className="text-right p-2 font-semibold text-gray-600">Fire</th><th className="text-left p-2 font-semibold text-gray-600">Tedarikci</th>
          <th className="w-8"></th>
        </tr></thead>
        <tbody>{data.map(r => (
          <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="p-2 font-medium">{r.kod}</td>
            <td className="p-2"><span className="bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-medium">{r.renk}</span></td>
            <td className="p-2 text-right font-mono">{r.boyaMik}</td><td className="p-2 text-center">{r.dozaj}</td>
            <td className="p-2 text-right font-mono">{r.fiyat > 0 ? `€${r.fiyat}` : "-"}</td>
            <td className="p-2 text-right font-mono">{r.odenen > 0 ? `€${r.odenen.toFixed(0)}` : "-"}</td>
            <td className="p-2 text-right font-mono">{r.gereken.toLocaleString()}</td>
            <td className="p-2 text-right font-mono">{r.uretilen.toLocaleString()}</td>
            <td className={`p-2 text-right font-mono font-bold ${r.fire > 0 ? "text-red-600" : "text-emerald-600"}`}>{r.fire > 0 ? `+${r.fire}` : r.fire}</td>
            <td className="p-2 text-gray-600">{r.tedarikci}</td>
            <td className="p-1"><DelBtn onClick={() => sil(r.id)} /></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
    </>
  );
};

const MAKINE_VERIMLILIK = [
  { makine: "N1 EXT1", calismaSaat: 620, durusSaat: 52, planliDurus: 38, plansizDurus: 14, uretimKg: 89200, fireKg: 2800, ikinciKal: 1400, renkDegisimi: 18, oee: 0 },
  { makine: "N1 EXT2", calismaSaat: 595, durusSaat: 77, planliDurus: 42, plansizDurus: 35, uretimKg: 82400, fireKg: 3100, ikinciKal: 1650, renkDegisimi: 22, oee: 0 },
  { makine: "N3 E0 (Tricolor)", calismaSaat: 650, durusSaat: 22, planliDurus: 18, plansizDurus: 4, uretimKg: 215442, fireKg: 8046, ikinciKal: 3091, renkDegisimi: 24, oee: 0 },
  { makine: "BUKÜM (7 makine)", calismaSaat: 4200, durusSaat: 168, planliDurus: 140, plansizDurus: 28, uretimKg: 168000, fireKg: 3200, ikinciKal: 2400, renkDegisimi: 0, oee: 0 },
  { makine: "HEAT-SET (Superba)", calismaSaat: 630, durusSaat: 42, planliDurus: 35, plansizDurus: 7, uretimKg: 145000, fireKg: 2100, ikinciKal: 1800, renkDegisimi: 0, oee: 0 },
];
MAKINE_VERIMLILIK.forEach(m => {
  const toplamSaat = m.calismaSaat + m.durusSaat;
  const kullanilabilirlik = toplamSaat > 0 ? m.calismaSaat / toplamSaat : 0;
  const kalite = m.uretimKg > 0 ? (m.uretimKg - m.fireKg - m.ikinciKal) / m.uretimKg : 0;
  m.oee = Math.round(kullanilabilirlik * kalite * 100);
});

const RaporPage = () => {
  const t = AYLIK_RAPOR_DATA.reduce((a, d) => ({ nU: a.nU + d.neumagUretim, sT: a.sT + d.sevkTonaj, tF: a.tF + d.toplamFire, bO: a.bO + d.boyaOdenen, iK: a.iK + d.ikinciKalite, tT: a.tT + d.toplamTelef, rD: a.rD + d.renkDegisimi }), { nU: 0, sT: 0, tF: 0, bO: 0, iK: 0, tT: 0, rD: 0 });
  const toplamDurus = MAKINE_VERIMLILIK.reduce((s, m) => s + m.durusSaat, 0);
  const plansizDurus = MAKINE_VERIMLILIK.reduce((s, m) => s + m.plansizDurus, 0);

  return (
    <div className="space-y-5">
      {/* YÖNETICI ÖZET */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
        <h3 className="font-bold text-blue-900 text-sm mb-3">Subat 2026 — Yonetici Ozeti</h3>
        <div className="mb-2 text-xs text-blue-700">Toplam 69 renk degisimi (21 Tricolor, 48 Mono) | Mono makinede 1 extruder 17 gun extra calisti</div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3">
          <StatCard icon={Factory} label="Neumag Uretim" value={Math.round(t.nU / 1000)} unit="ton" color="blue" />
          <StatCard icon={Package} label="Sevk" value={Math.round(t.sT / 1000)} unit="ton" color="green" />
          <StatCard icon={AlertTriangle} label="Fire" value={t.tF.toLocaleString()} unit="kg" color="red" sub={`%${((t.tF / t.nU) * 100).toFixed(2)}`} />
          <StatCard icon={Layers} label="2. Kalite" value={t.iK.toLocaleString()} unit="kg" color="amber" sub={`%${((t.iK / t.nU) * 100).toFixed(2)}`} />
          <StatCard icon={Droplets} label="Boya Maliyet" value={`€${Math.round(t.bO / 1000)}K`} unit="" color="purple" />
          <StatCard icon={Activity} label="Renk Degisimi" value={t.rD} unit="adet" color="cyan" />
          <StatCard icon={Wrench} label="Durus" value={toplamDurus} unit="saat" color="red" sub={`${plansizDurus}s plansiz`} />
          <StatCard icon={Gauge} label="Ort OEE" value={Math.round(MAKINE_VERIMLILIK.reduce((s, m) => s + m.oee, 0) / MAKINE_VERIMLILIK.length)} unit="%" color="green" />
          <StatCard icon={Activity} label="Ort DTEX" value="2275" unit="" color="blue" sub="Agirlıklı ort." />
        </div>
      </div>

      {/* URUN BAZLI RAPOR */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={BarChart3} title="Urun Bazli Uretim Detayi" subtitle="Her urun tipi icin uretim, fire, maliyet" />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left p-2 font-semibold text-gray-600">Urun</th>
              <th className="text-center p-2 font-semibold text-gray-600">R.Deg</th>
              <th className="text-right p-2 font-semibold text-gray-600">Boya (kg)</th>
              <th className="text-right p-2 font-semibold text-gray-600">Boya (EUR)</th>
              <th className="text-right p-2 font-semibold text-gray-600">Ton Basi €</th>
              <th className="text-right p-2 font-semibold text-gray-600 bg-blue-50">Neumag Uretim</th>
              <th className="text-right p-2 font-semibold text-gray-600 bg-emerald-50">Sevk</th>
              <th className="text-right p-2 font-semibold text-gray-600 bg-red-50">Fire (kg)</th>
              <th className="text-right p-2 font-semibold text-gray-600 bg-red-50">Fire%</th>
              <th className="text-right p-2 font-semibold text-gray-600">Telef</th>
              <th className="text-right p-2 font-semibold text-gray-600">2.Kal</th>
            </tr></thead>
            <tbody>{AYLIK_RAPOR_DATA.map((r, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-2 font-semibold">{r.urunTipi}</td>
                <td className="p-2 text-center">{r.renkDegisimi}</td>
                <td className="p-2 text-right font-mono">{r.boyaKg.toLocaleString()}</td>
                <td className="p-2 text-right font-mono">€{r.boyaOdenen.toLocaleString()}</td>
                <td className="p-2 text-right font-mono">€{r.tonBasiMaliyet.toFixed(0)}</td>
                <td className="p-2 text-right font-mono bg-blue-50 font-bold">{r.neumagUretim.toLocaleString()}</td>
                <td className="p-2 text-right font-mono bg-emerald-50">{r.sevkTonaj.toLocaleString()}</td>
                <td className="p-2 text-right font-mono bg-red-50">{r.toplamFire.toLocaleString()}</td>
                <td className={`p-2 text-right font-bold bg-red-50 ${r.fireOrani > 4 ? "text-red-600" : r.fireOrani > 3 ? "text-amber-600" : ""}`}>%{r.fireOrani.toFixed(2)}</td>
                <td className="p-2 text-right font-mono">{r.toplamTelef.toLocaleString()}</td>
                <td className="p-2 text-right font-mono">{r.ikinciKalite.toLocaleString()}</td>
              </tr>
            ))}</tbody>
            <tfoot><tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
              <td className="p-2">TOPLAM</td><td className="p-2 text-center">{t.rD}</td>
              <td className="p-2 text-right font-mono">{AYLIK_RAPOR_DATA.reduce((s, d) => s + d.boyaKg, 0).toLocaleString()}</td>
              <td className="p-2 text-right font-mono">€{t.bO.toLocaleString()}</td><td className="p-2">-</td>
              <td className="p-2 text-right font-mono bg-blue-50">{t.nU.toLocaleString()}</td>
              <td className="p-2 text-right font-mono bg-emerald-50">{t.sT.toLocaleString()}</td>
              <td className="p-2 text-right font-mono bg-red-50">{t.tF.toLocaleString()}</td>
              <td className="p-2 text-right font-bold bg-red-50">%{((t.tF / t.nU) * 100).toFixed(2)}</td>
              <td className="p-2 text-right font-mono">{t.tT.toLocaleString()}</td>
              <td className="p-2 text-right font-mono">{t.iK.toLocaleString()}</td>
            </tr></tfoot>
          </table>
        </div>
      </div>

      {/* MAKİNE BAZLI VERİMLİLİK */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={Gauge} title="Makine Bazli Verimlilik (OEE)" subtitle="Kullanilabilirlik x Kalite = OEE" />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left p-2 font-semibold text-gray-600">Makine</th>
              <th className="text-right p-2 font-semibold text-gray-600">Calisma (s)</th>
              <th className="text-right p-2 font-semibold text-gray-600">Durus (s)</th>
              <th className="text-right p-2 font-semibold text-gray-600 bg-red-50">Plansiz (s)</th>
              <th className="text-right p-2 font-semibold text-gray-600">Uretim (kg)</th>
              <th className="text-right p-2 font-semibold text-gray-600">Fire (kg)</th>
              <th className="text-right p-2 font-semibold text-gray-600">2. Kal</th>
              <th className="text-right p-2 font-semibold text-gray-600">R. Degisim</th>
              <th className="text-center p-2 font-semibold text-gray-600 bg-emerald-50 w-32">OEE</th>
            </tr></thead>
            <tbody>{MAKINE_VERIMLILIK.map((m, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-2 font-semibold text-gray-900">{m.makine}</td>
                <td className="p-2 text-right font-mono">{m.calismaSaat}</td>
                <td className="p-2 text-right font-mono">{m.durusSaat}</td>
                <td className={`p-2 text-right font-mono bg-red-50 font-semibold ${m.plansizDurus > 20 ? "text-red-600" : ""}`}>{m.plansizDurus}</td>
                <td className="p-2 text-right font-mono">{m.uretimKg.toLocaleString()}</td>
                <td className="p-2 text-right font-mono">{m.fireKg.toLocaleString()}</td>
                <td className="p-2 text-right font-mono">{m.ikinciKal.toLocaleString()}</td>
                <td className="p-2 text-right">{m.renkDegisimi || "-"}</td>
                <td className="p-2 bg-emerald-50">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${m.oee >= 85 ? "bg-emerald-500" : m.oee >= 70 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${m.oee}%` }} />
                    </div>
                    <span className={`font-bold font-mono w-10 text-right ${m.oee >= 85 ? "text-emerald-700" : m.oee >= 70 ? "text-amber-700" : "text-red-700"}`}>%{m.oee}</span>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 justify-center">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span> %85+ (Dunya sinifi)</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500 inline-block"></span> %70-85 (Iyi)</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500 inline-block"></span> %70 alti (Iyilestirme gerekli)</span>
        </div>
      </div>

      {/* MALİYET KIRILIM */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader icon={Scale} title="Aylik Maliyet Kirilimi" subtitle="Hammadde + Boya + Yag toplam maliyet dagilimi" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left p-2 font-semibold text-gray-600">Maliyet Kalemi</th>
                <th className="text-right p-2 font-semibold text-gray-600">Miktar (kg)</th>
                <th className="text-right p-2 font-semibold text-gray-600">Birim Fiyat</th>
                <th className="text-right p-2 font-semibold text-gray-600">Toplam</th>
                <th className="text-right p-2 font-semibold text-gray-600">Pay %</th>
              </tr></thead>
              <tbody>
                {[
                  { ad: "Hammadde (PP)", kg: Math.round(t.nU * 0.98), fiyat: "$1.05/kg", toplam: Math.round(t.nU * 0.98 * 1.05), color: "bg-amber-50" },
                  { ad: "Boya (Masterbatch)", kg: AYLIK_RAPOR_DATA.reduce((s, d) => s + d.boyaKg, 0), fiyat: "€ort/kg", toplam: t.bO, color: "bg-purple-50" },
                  { ad: "Yag (Spin Finish)", kg: Math.round(t.nU * 0.015), fiyat: "€2.80/kg", toplam: Math.round(t.nU * 0.015 * 2.80), color: "bg-cyan-50" },
                  { ad: "— Yag Kaybi (~%70)", kg: Math.round(t.nU * 0.015 * 0.70), fiyat: "-", toplam: Math.round(t.nU * 0.015 * 0.70 * 2.80), color: "bg-red-50" },
                  { ad: "Fire Maliyeti (kayip malzeme)", kg: t.tF, fiyat: "-", toplam: Math.round(t.tF * 1.10), color: "bg-red-50" },
                ].map((r, i) => {
                  const genelTop = Math.round(t.nU * 0.98 * 1.05) + t.bO + Math.round(t.nU * 0.015 * 2.80);
                  return (
                    <tr key={i} className={`border-b border-gray-100 ${r.color}`}>
                      <td className="p-2 font-medium">{r.ad}</td>
                      <td className="p-2 text-right font-mono">{r.kg.toLocaleString()}</td>
                      <td className="p-2 text-right font-mono text-gray-500">{r.fiyat}</td>
                      <td className="p-2 text-right font-mono font-bold">{r.ad.includes("€") || r.ad.includes("Boya") ? "€" : "$"}{r.toplam.toLocaleString()}</td>
                      <td className="p-2 text-right font-mono text-gray-500">{genelTop > 0 ? `%${(r.toplam / genelTop * 100).toFixed(1)}` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={[
                  { name: "Hammadde", value: Math.round(t.nU * 0.98 * 1.05) },
                  { name: "Boya", value: t.bO },
                  { name: "Yag", value: Math.round(t.nU * 0.015 * 2.80) },
                  { name: "Fire kaybi", value: Math.round(t.tF * 1.10) },
                ]} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} %${(percent * 100).toFixed(0)}`}>
                  {[0,1,2,3].map(i => <Cell key={i} fill={["#3b82f6", "#8b5cf6", "#06b6d4", "#ef4444"][i]} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Fire Grafik */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <SectionHeader icon={AlertTriangle} title="Urun Bazli Fire Karsilastirmasi" />
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={AYLIK_RAPOR_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="urunTipi" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} tickFormatter={v => `%${v}`} />
            <Tooltip formatter={(v) => `%${v.toFixed(2)}`} />
            <Bar dataKey="fireOrani" name="Fire %" radius={[3, 3, 0, 0]}>
              {AYLIK_RAPOR_DATA.map((d, i) => <Cell key={i} fill={d.fireOrani > 4 ? "#ef4444" : d.fireOrani > 3 ? "#f59e0b" : "#10b981"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ─── MAIN APP ───
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "planlama", label: "Planlama (24s)", icon: Calendar },
  { id: "isemri", label: "Is Emirleri", icon: FileText },
  { id: "vardiya", label: "Vardiya Uretim", icon: Clock },
  { id: "dtex", label: "Ort. DTEX", icon: Gauge },
  { id: "durus", label: "Makine Durus", icon: Wrench },
  { id: "hammadde", label: "Hammadde", icon: Package },
  { id: "siparis", label: "Siparis Takip", icon: ClipboardList },
  { id: "boya", label: "Boya Takip", icon: Droplets },
  { id: "maliyet", label: "Birim Maliyet", icon: Scale },
  { id: "rapor", label: "Aylik Rapor", icon: BarChart3 },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [sb, setSb] = useState(true);
  const [toast, setToast] = useState(null);
  const [bildirimOpen, setBildirimOpen] = useState(false);
  _setToastGlobal = setToast;
  _setPageGlobal = setPage;
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); } }, [toast]);

  const BILDIRIMLER = [
    { type: "error", msg: "2000-PUN fire orani %6.35 — hedef %4 ustunde!", hedef: "rapor" },
    { type: "error", msg: "Plansiz makine durusu: N1 EXT2 — 85 dk (iplik kopma)", hedef: "durus" },
    { type: "warning", msg: "1 adet is emri onay bekliyor — IE-2026-0413", hedef: "isemri" },
    { type: "warning", msg: "EPP stoku 11.5 ton — planlama icin kontrol edin", hedef: "hammadde" },
    { type: "info", msg: "CPC214-02X K.GRI siparisi %90.7 tamamlandi", hedef: "siparis" },
    { type: "success", msg: "NATPET stok seviyesi yeterli — 472 ton mevcut", hedef: "hammadde" },
  ];

  const pages = { dashboard: DashboardPage, planlama: PlanlamaPage, isemri: IsEmriPage, vardiya: VardiyaPage, dtex: OrtDtexPage, durus: MakineDurusPage, hammadde: HammaddePage, siparis: SiparisPage, boya: BoyaPage, maliyet: BirimMaliyetPage, rapor: RaporPage };
  const Page = pages[page] || DashboardPage;

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] animate-pulse">
          <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2">
            <CheckCircle size={16} /> {toast.msg}
          </div>
        </div>
      )}
      <aside className={`${sb ? "w-52" : "w-14"} bg-white border-r border-gray-200 flex flex-col transition-all duration-200 shrink-0`}>
        <div className="p-3 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0">Gi</div>
            {sb && <div><div className="font-bold text-sm leading-tight">Grand Iplik</div><div className="text-xs text-gray-500">Uretim Takip v2</div></div>}
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                page === item.id ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"
              }`}>
              <item.icon size={16} className="shrink-0" />
              {sb && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-2 border-t border-gray-200">
          <button onClick={() => setSb(!sb)} className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-100">
            <Settings size={16} className="shrink-0" />{sb && <span>Ayarlar</span>}
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-bold">{NAV_ITEMS.find(n => n.id === page)?.label}</h1>
            <p className="text-xs text-gray-500">Grand BCF Iplik Fabrikasi</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">{new Date().toLocaleDateString("tr-TR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
            <div className="relative">
              <button onClick={() => setBildirimOpen(!bildirimOpen)} className="relative p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <Bell size={18} className="text-gray-500" />
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center" style={{fontSize:9}}>{BILDIRIMLER.filter(b => b.type === "error" || b.type === "warning").length}</span>
              </button>
              {bildirimOpen && (
                <div className="absolute right-0 top-10 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
                  <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-gray-900">Bildirimler</h3>
                    <button onClick={() => setBildirimOpen(false)} className="text-gray-400 hover:text-gray-600"><XCircle size={16} /></button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {BILDIRIMLER.map((b, i) => (
                      <button key={i} onClick={() => { setPage(b.hedef); setBildirimOpen(false); showToast(`${NAV_ITEMS.find(n => n.id === b.hedef)?.label} sayfasina yonlendirildi`); }}
                        className={`w-full text-left flex items-start gap-2 p-3 text-xs border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                          b.type === "error" ? "text-red-700" : b.type === "warning" ? "text-amber-700" : b.type === "success" ? "text-emerald-700" : "text-blue-700"
                        }`}>
                        <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                        <div>
                          <div>{b.msg}</div>
                          <div className="text-gray-400 mt-0.5">{NAV_ITEMS.find(n => n.id === b.hedef)?.label} →</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">OC</div>
              <div className="text-xs"><div className="font-semibold text-gray-700">Orhan Cengiz</div><div className="text-gray-400">Fabrika Muduru</div></div>
            </div>
          </div>
        </header>
        <div className="p-5"><Page /></div>
      </main>
    </div>
  );
}
