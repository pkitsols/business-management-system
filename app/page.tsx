"use client";

import type { Dispatch, FormEvent, ReactNode, SetStateAction } from "react";
import { useEffect, useMemo, useState } from "react";

type Role = "admin" | "staff";
type PaymentType = "cash" | "credit" | "temporary";
type FuelType = "petrol" | "diesel";
type TabKey = "overview" | "feed" | "petrol" | "staff" | "reports" | "settings";

type UserSession = {
  name: string;
  email: string;
  role: Role;
};

type Partner = {
  id: string;
  name: string;
  amount: number;
  date: string;
  notes?: string;
};

type IngredientPurchase = {
  id: string;
  date: string;
  ingredient: string;
  quantity: number;
  unit: string;
  rate: number;
  supplier?: string;
  paymentType: "cash" | "credit";
};

type FeedProduction = {
  id: string;
  date: string;
  batchName: string;
  producedKg: number;
  notes?: string;
};

type FeedSale = {
  id: string;
  date: string;
  customerName: string;
  quantityKg: number;
  rate: number;
  paidAmount: number;
  paymentType: "cash" | "credit";
  phone?: string;
  address?: string;
  dueDate?: string;
};

type Expense = {
  id: string;
  date: string;
  title: string;
  category: string;
  amount: number;
  notes?: string;
};

type FuelPurchase = {
  id: string;
  date: string;
  fuelType: FuelType;
  liters: number;
  rate: number;
  supplier?: string;
  paymentType: "cash" | "credit";
};

type MachineReading = {
  id: string;
  date: string;
  machine: string;
  side: "left" | "right";
  fuelType: FuelType;
  firstReading: number;
  secondReading: number;
  saleRate: number;
  paymentType: PaymentType;
  customerName?: string;
  dueDate?: string;
};

type StaffMember = {
  id: string;
  name: string;
  role: string;
  phone?: string;
  monthlySalary: number;
  joiningDate: string;
  status: "active" | "inactive";
};

type AuditLog = {
  id: string;
  dateTime: string;
  user: string;
  area: string;
  action: string;
  detail: string;
};

type Settings = {
  openingFeedStockKg: number;
  openingPetrolLiters: number;
  openingDieselLiters: number;
  businessName: string;
};

const today = () => new Date().toISOString().slice(0, 10);
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const toNum = (value: string | number) => Number(value) || 0;
const fmt = (value: number) => new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 }).format(value || 0);
const money = (value: number) => `Rs ${fmt(value)}`;
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const defaultSettings: Settings = {
  businessName: "Feed Unit & Petrol Pump Demo",
  openingFeedStockKg: 0,
  openingPetrolLiters: 0,
  openingDieselLiters: 0,
};

const seedPartners: Partner[] = [
  { id: "p1", name: "Partner 1", amount: 500000, date: today(), notes: "Demo investment" },
  { id: "p2", name: "Partner 2", amount: 350000, date: today(), notes: "Demo investment" },
];

const seedStaff: StaffMember[] = [
  { id: "s1", name: "Manager", role: "Admin", phone: "0300-0000000", monthlySalary: 45000, joiningDate: today(), status: "active" },
  { id: "s2", name: "Pump Operator", role: "Staff", phone: "0311-0000000", monthlySalary: 30000, joiningDate: today(), status: "active" },
];

function useLocalStore<T>(key: string, initialValue: T) {
  const [mounted, setMounted] = useState(false);
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) setValue(JSON.parse(stored) as T);
    } catch {
      setValue(initialValue);
    } finally {
      setMounted(true);
    }
  }, [key]);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value, mounted]);

  return [value, setValue] as const;
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      {hint ? <span>{hint}</span> : null}
    </div>
  );
}

function Panel({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        {actions ? <div className="panel-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

function EmptyRow({ colSpan }: { colSpan: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="empty-row">No record added yet.</td>
    </tr>
  );
}

export default function DashboardApp() {
  const [session, setSession] = useLocalStore<UserSession | null>("fp-session", null);
  const [settings, setSettings] = useLocalStore<Settings>("fp-settings", defaultSettings);
  const [partners, setPartners] = useLocalStore<Partner[]>("fp-partners", seedPartners);
  const [ingredients, setIngredients] = useLocalStore<IngredientPurchase[]>("fp-ingredients", []);
  const [feedProduction, setFeedProduction] = useLocalStore<FeedProduction[]>("fp-feed-production", []);
  const [feedSales, setFeedSales] = useLocalStore<FeedSale[]>("fp-feed-sales", []);
  const [feedExpenses, setFeedExpenses] = useLocalStore<Expense[]>("fp-feed-expenses", []);
  const [fuelPurchases, setFuelPurchases] = useLocalStore<FuelPurchase[]>("fp-fuel-purchases", []);
  const [machineReadings, setMachineReadings] = useLocalStore<MachineReading[]>("fp-machine-readings", []);
  const [fuelExpenses, setFuelExpenses] = useLocalStore<Expense[]>("fp-fuel-expenses", []);
  const [staff, setStaff] = useLocalStore<StaffMember[]>("fp-staff", seedStaff);
  const [auditLogs, setAuditLogs] = useLocalStore<AuditLog[]>("fp-audit", []);

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [loginEmail, setLoginEmail] = useState("admin@demo.com");
  const [loginPassword, setLoginPassword] = useState("admin123");
  const [reportDate, setReportDate] = useState(today());

  const isAdmin = session?.role === "admin";

  const addAudit = (area: string, action: string, detail: string) => {
    setAuditLogs((prev) => [
      {
        id: uid(),
        dateTime: new Date().toLocaleString(),
        user: session?.name || "Demo User",
        area,
        action,
        detail,
      },
      ...prev,
    ].slice(0, 80));
  };

  const removeById = <T extends { id: string }>(items: T[], id: string) => items.filter((item) => item.id !== id);

  const totals = useMemo(() => {
    const feedInvestment = partners.reduce((sum, item) => sum + item.amount, 0);
    const ingredientCost = ingredients.reduce((sum, item) => sum + item.quantity * item.rate, 0);
    const producedKg = feedProduction.reduce((sum, item) => sum + item.producedKg, 0);
    const feedSoldKg = feedSales.reduce((sum, item) => sum + item.quantityKg, 0);
    const feedSaleAmount = feedSales.reduce((sum, item) => sum + item.quantityKg * item.rate, 0);
    const feedCash = feedSales.filter((item) => item.paymentType === "cash").reduce((sum, item) => sum + item.quantityKg * item.rate, 0);
    const feedCredit = feedSales.filter((item) => item.paymentType === "credit").reduce((sum, item) => sum + Math.max(item.quantityKg * item.rate - item.paidAmount, 0), 0);
    const feedExpenseAmount = feedExpenses.reduce((sum, item) => sum + item.amount, 0);
    const feedStock = settings.openingFeedStockKg + producedKg - feedSoldKg;

    const fuelPurchaseCost = fuelPurchases.reduce((sum, item) => sum + item.liters * item.rate, 0);
    const petrolPurchased = fuelPurchases.filter((item) => item.fuelType === "petrol").reduce((sum, item) => sum + item.liters, 0);
    const dieselPurchased = fuelPurchases.filter((item) => item.fuelType === "diesel").reduce((sum, item) => sum + item.liters, 0);
    const litersSold = (item: MachineReading) => Math.max(item.secondReading - item.firstReading, 0);
    const readingAmount = (item: MachineReading) => litersSold(item) * item.saleRate;
    const petrolSold = machineReadings.filter((item) => item.fuelType === "petrol").reduce((sum, item) => sum + litersSold(item), 0);
    const dieselSold = machineReadings.filter((item) => item.fuelType === "diesel").reduce((sum, item) => sum + litersSold(item), 0);
    const fuelSaleAmount = machineReadings.reduce((sum, item) => sum + readingAmount(item), 0);
    const fuelCash = machineReadings.filter((item) => item.paymentType === "cash").reduce((sum, item) => sum + readingAmount(item), 0);
    const fuelCredit = machineReadings.filter((item) => item.paymentType === "credit").reduce((sum, item) => sum + readingAmount(item), 0);
    const fuelTemporary = machineReadings.filter((item) => item.paymentType === "temporary").reduce((sum, item) => sum + readingAmount(item), 0);
    const fuelExpenseAmount = fuelExpenses.reduce((sum, item) => sum + item.amount, 0);
    const petrolStock = settings.openingPetrolLiters + petrolPurchased - petrolSold;
    const dieselStock = settings.openingDieselLiters + dieselPurchased - dieselSold;
    const activeStaffSalary = staff.filter((item) => item.status === "active").reduce((sum, item) => sum + item.monthlySalary, 0);
    const totalExpense = feedExpenseAmount + fuelExpenseAmount + activeStaffSalary;
    const estimateProfit = feedSaleAmount + fuelSaleAmount - ingredientCost - fuelPurchaseCost - feedExpenseAmount - fuelExpenseAmount - activeStaffSalary;

    return {
      feedInvestment,
      ingredientCost,
      producedKg,
      feedSoldKg,
      feedSaleAmount,
      feedCash,
      feedCredit,
      feedExpenseAmount,
      feedStock,
      fuelPurchaseCost,
      petrolPurchased,
      dieselPurchased,
      petrolSold,
      dieselSold,
      fuelSaleAmount,
      fuelCash,
      fuelCredit,
      fuelTemporary,
      fuelExpenseAmount,
      petrolStock,
      dieselStock,
      activeStaffSalary,
      totalExpense,
      estimateProfit,
    };
  }, [partners, ingredients, feedProduction, feedSales, feedExpenses, fuelPurchases, machineReadings, fuelExpenses, staff, settings]);

  const dailyTotals = useMemo(() => {
    const dayFeedSales = feedSales.filter((item) => item.date === reportDate);
    const dayFeedExpenses = feedExpenses.filter((item) => item.date === reportDate);
    const dayFuelPurchases = fuelPurchases.filter((item) => item.date === reportDate);
    const dayReadings = machineReadings.filter((item) => item.date === reportDate);
    const dayFuelExpenses = fuelExpenses.filter((item) => item.date === reportDate);
    const litersSold = (item: MachineReading) => Math.max(item.secondReading - item.firstReading, 0);
    const readingAmount = (item: MachineReading) => litersSold(item) * item.saleRate;
    return {
      feedSale: dayFeedSales.reduce((sum, item) => sum + item.quantityKg * item.rate, 0),
      feedCredit: dayFeedSales.filter((item) => item.paymentType === "credit").reduce((sum, item) => sum + Math.max(item.quantityKg * item.rate - item.paidAmount, 0), 0),
      feedExpense: dayFeedExpenses.reduce((sum, item) => sum + item.amount, 0),
      fuelPurchase: dayFuelPurchases.reduce((sum, item) => sum + item.liters * item.rate, 0),
      fuelSale: dayReadings.reduce((sum, item) => sum + readingAmount(item), 0),
      fuelCredit: dayReadings.filter((item) => item.paymentType === "credit").reduce((sum, item) => sum + readingAmount(item), 0),
      fuelTemporary: dayReadings.filter((item) => item.paymentType === "temporary").reduce((sum, item) => sum + readingAmount(item), 0),
      fuelExpense: dayFuelExpenses.reduce((sum, item) => sum + item.amount, 0),
      petrolLiters: dayReadings.filter((item) => item.fuelType === "petrol").reduce((sum, item) => sum + litersSold(item), 0),
      dieselLiters: dayReadings.filter((item) => item.fuelType === "diesel").reduce((sum, item) => sum + litersSold(item), 0),
    };
  }, [reportDate, feedSales, feedExpenses, fuelPurchases, machineReadings, fuelExpenses]);

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loginEmail === "admin@demo.com" && loginPassword === "admin123") {
      setSession({ name: "Admin Demo", email: loginEmail, role: "admin" });
      return;
    }
    if (loginEmail === "staff@demo.com" && loginPassword === "staff123") {
      setSession({ name: "Staff Demo", email: loginEmail, role: "staff" });
      return;
    }
    alert("Use admin@demo.com / admin123 or staff@demo.com / staff123");
  };

  if (!session) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="brand-mark">FP</div>
          <h1>Feed Unit & Petrol Pump Demo</h1>
          <p>Single dashboard demo with Feed Unit, Petrol Pump, Staff, Stock, Credit, Expenses and Reports.</p>
          <form onSubmit={handleLogin} className="login-form">
            <label>
              Email
              <input value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} />
            </label>
            <label>
              Password
              <input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} />
            </label>
            <button type="submit">Login to Demo</button>
          </form>
          <div className="demo-credentials">
            <strong>Demo Accounts</strong>
            <span>Admin: admin@demo.com / admin123</span>
            <span>Staff: staff@demo.com / staff123</span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar no-print">
        <div className="logo-wrap">
          <div className="brand-mark small">FP</div>
          <div>
            <strong>{settings.businessName}</strong>
            <span>{titleCase(session.role)} Panel</span>
          </div>
        </div>
        <nav>
          {[
            ["overview", "Dashboard"],
            ["feed", "Feed Unit"],
            ["petrol", "Petrol Pump"],
            ["staff", "Staff"],
            ["reports", "Reports / Print"],
            ["settings", "Settings"],
          ].map(([key, label]) => (
            <button key={key} className={activeTab === key ? "active" : ""} onClick={() => setActiveTab(key as TabKey)}>
              {label}
            </button>
          ))}
        </nav>
        <button className="logout" onClick={() => setSession(null)}>Logout</button>
      </aside>

      <section className="content-area">
        <header className="topbar no-print">
          <div>
            <p>Welcome, {session.name}</p>
            <h1>{activeTab === "overview" ? "Business Dashboard" : activeTab === "feed" ? "Feed Unit Management" : activeTab === "petrol" ? "Petrol Pump Management" : activeTab === "staff" ? "Staff Management" : activeTab === "reports" ? "Reports & Print" : "System Settings"}</h1>
          </div>
          <button onClick={() => window.print()} className="secondary-btn">Print Current Screen</button>
        </header>

        {activeTab === "overview" && (
          <Overview totals={totals} settings={settings} />
        )}

        {activeTab === "feed" && (
          <FeedUnit
            isAdmin={isAdmin}
            partners={partners}
            ingredients={ingredients}
            feedProduction={feedProduction}
            feedSales={feedSales}
            feedExpenses={feedExpenses}
            setPartners={setPartners}
            setIngredients={setIngredients}
            setFeedProduction={setFeedProduction}
            setFeedSales={setFeedSales}
            setFeedExpenses={setFeedExpenses}
            addAudit={addAudit}
            removeById={removeById}
          />
        )}

        {activeTab === "petrol" && (
          <PetrolPump
            isAdmin={isAdmin}
            fuelPurchases={fuelPurchases}
            machineReadings={machineReadings}
            fuelExpenses={fuelExpenses}
            setFuelPurchases={setFuelPurchases}
            setMachineReadings={setMachineReadings}
            setFuelExpenses={setFuelExpenses}
            addAudit={addAudit}
            removeById={removeById}
          />
        )}

        {activeTab === "staff" && (
          <StaffPanel
            isAdmin={isAdmin}
            staff={staff}
            setStaff={setStaff}
            addAudit={addAudit}
            removeById={removeById}
          />
        )}

        {activeTab === "reports" && (
          <ReportsPanel
            reportDate={reportDate}
            setReportDate={setReportDate}
            dailyTotals={dailyTotals}
            totals={totals}
            feedSales={feedSales}
            machineReadings={machineReadings}
            feedExpenses={feedExpenses}
            fuelExpenses={fuelExpenses}
            auditLogs={auditLogs}
          />
        )}

        {activeTab === "settings" && (
          <SettingsPanel
            isAdmin={isAdmin}
            settings={settings}
            setSettings={setSettings}
            addAudit={addAudit}
            auditLogs={auditLogs}
          />
        )}
      </section>
    </main>
  );
}

function Overview({ totals, settings }: { totals: ReturnType<typeof getTotalsShape>; settings: Settings }) {
  return (
    <div className="screen-stack">
      <div className="hero-panel">
        <div>
          <p>Complete demo overview</p>
          <h2>{settings.businessName}</h2>
          <span>Feed Unit + Petrol Pump, dono systems aik hi dashboard mein.</span>
        </div>
        <button onClick={() => window.print()} className="primary-btn no-print">Print Summary</button>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Investment" value={money(totals.feedInvestment)} hint="Partners investment" />
        <StatCard label="Feed Sale" value={money(totals.feedSaleAmount)} hint={`${fmt(totals.feedSoldKg)} kg sold`} />
        <StatCard label="Fuel Sale" value={money(totals.fuelSaleAmount)} hint={`Petrol ${fmt(totals.petrolSold)} L / Diesel ${fmt(totals.dieselSold)} L`} />
        <StatCard label="Credit Pending" value={money(totals.feedCredit + totals.fuelCredit + totals.fuelTemporary)} hint="Feed + Fuel credit" />
        <StatCard label="Petrol Stock" value={`${fmt(totals.petrolStock)} L`} hint="Opening + purchase - sold" />
        <StatCard label="Diesel Stock" value={`${fmt(totals.dieselStock)} L`} hint="Opening + purchase - sold" />
        <StatCard label="Feed Stock" value={`${fmt(totals.feedStock)} kg`} hint="Opening + production - sale" />
        <StatCard label="Estimated Profit" value={money(totals.estimateProfit)} hint="Demo estimate only" />
      </div>

      <div className="two-col">
        <Panel title="Feed Unit Summary">
          <div className="mini-list">
            <span><b>Ingredients Purchase:</b> {money(totals.ingredientCost)}</span>
            <span><b>Feed Produced:</b> {fmt(totals.producedKg)} kg</span>
            <span><b>Feed Sold:</b> {fmt(totals.feedSoldKg)} kg</span>
            <span><b>Feed Expenses:</b> {money(totals.feedExpenseAmount)}</span>
          </div>
        </Panel>
        <Panel title="Petrol Pump Summary">
          <div className="mini-list">
            <span><b>Fuel Purchase:</b> {money(totals.fuelPurchaseCost)}</span>
            <span><b>Cash Sale:</b> {money(totals.fuelCash)}</span>
            <span><b>Regular Credit:</b> {money(totals.fuelCredit)}</span>
            <span><b>Temporary Credit:</b> {money(totals.fuelTemporary)}</span>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function getTotalsShape() {
  return {
    feedInvestment: 0,
    ingredientCost: 0,
    producedKg: 0,
    feedSoldKg: 0,
    feedSaleAmount: 0,
    feedCash: 0,
    feedCredit: 0,
    feedExpenseAmount: 0,
    feedStock: 0,
    fuelPurchaseCost: 0,
    petrolPurchased: 0,
    dieselPurchased: 0,
    petrolSold: 0,
    dieselSold: 0,
    fuelSaleAmount: 0,
    fuelCash: 0,
    fuelCredit: 0,
    fuelTemporary: 0,
    fuelExpenseAmount: 0,
    petrolStock: 0,
    dieselStock: 0,
    activeStaffSalary: 0,
    totalExpense: 0,
    estimateProfit: 0,
  };
}

function FeedUnit({
  isAdmin,
  partners,
  ingredients,
  feedProduction,
  feedSales,
  feedExpenses,
  setPartners,
  setIngredients,
  setFeedProduction,
  setFeedSales,
  setFeedExpenses,
  addAudit,
  removeById,
}: {
  isAdmin: boolean;
  partners: Partner[];
  ingredients: IngredientPurchase[];
  feedProduction: FeedProduction[];
  feedSales: FeedSale[];
  feedExpenses: Expense[];
  setPartners: Dispatch<SetStateAction<Partner[]>>;
  setIngredients: Dispatch<SetStateAction<IngredientPurchase[]>>;
  setFeedProduction: Dispatch<SetStateAction<FeedProduction[]>>;
  setFeedSales: Dispatch<SetStateAction<FeedSale[]>>;
  setFeedExpenses: Dispatch<SetStateAction<Expense[]>>;
  addAudit: (area: string, action: string, detail: string) => void;
  removeById: <T extends { id: string }>(items: T[], id: string) => T[];
}) {
  const [partner, setPartner] = useState({ name: "", amount: "", date: today(), notes: "" });
  const [ingredient, setIngredient] = useState({ date: today(), ingredient: "", quantity: "", unit: "kg", rate: "", supplier: "", paymentType: "cash" as "cash" | "credit" });
  const [production, setProduction] = useState({ date: today(), batchName: "", producedKg: "", notes: "" });
  const [sale, setSale] = useState({ date: today(), customerName: "", quantityKg: "", rate: "", paidAmount: "", paymentType: "cash" as "cash" | "credit", phone: "", address: "", dueDate: "" });
  const [expense, setExpense] = useState({ date: today(), title: "", category: "General", amount: "", notes: "" });

  const addPartner = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: Partner = { id: uid(), name: partner.name || "Partner", amount: toNum(partner.amount), date: partner.date, notes: partner.notes };
    setPartners((prev) => [record, ...prev]);
    addAudit("Feed Unit", "Add partner investment", `${record.name}: ${money(record.amount)}`);
    setPartner({ name: "", amount: "", date: today(), notes: "" });
  };

  const addIngredient = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: IngredientPurchase = { id: uid(), date: ingredient.date, ingredient: ingredient.ingredient || "Ingredient", quantity: toNum(ingredient.quantity), unit: ingredient.unit, rate: toNum(ingredient.rate), supplier: ingredient.supplier, paymentType: ingredient.paymentType };
    setIngredients((prev) => [record, ...prev]);
    addAudit("Feed Unit", "Add ingredient purchase", `${record.ingredient}: ${fmt(record.quantity)} ${record.unit}`);
    setIngredient({ date: today(), ingredient: "", quantity: "", unit: "kg", rate: "", supplier: "", paymentType: "cash" });
  };

  const addProduction = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: FeedProduction = { id: uid(), date: production.date, batchName: production.batchName || "Feed Batch", producedKg: toNum(production.producedKg), notes: production.notes };
    setFeedProduction((prev) => [record, ...prev]);
    addAudit("Feed Unit", "Add feed production", `${record.batchName}: ${fmt(record.producedKg)} kg`);
    setProduction({ date: today(), batchName: "", producedKg: "", notes: "" });
  };

  const addSale = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: FeedSale = { id: uid(), date: sale.date, customerName: sale.customerName || "Walk-in Customer", quantityKg: toNum(sale.quantityKg), rate: toNum(sale.rate), paidAmount: toNum(sale.paidAmount), paymentType: sale.paymentType, phone: sale.phone, address: sale.address, dueDate: sale.dueDate };
    setFeedSales((prev) => [record, ...prev]);
    addAudit("Feed Unit", "Add feed sale", `${record.customerName}: ${money(record.quantityKg * record.rate)}`);
    setSale({ date: today(), customerName: "", quantityKg: "", rate: "", paidAmount: "", paymentType: "cash", phone: "", address: "", dueDate: "" });
  };

  const addExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: Expense = { id: uid(), date: expense.date, title: expense.title || "Expense", category: expense.category, amount: toNum(expense.amount), notes: expense.notes };
    setFeedExpenses((prev) => [record, ...prev]);
    addAudit("Feed Unit", "Add expense", `${record.title}: ${money(record.amount)}`);
    setExpense({ date: today(), title: "", category: "General", amount: "", notes: "" });
  };

  return (
    <div className="screen-stack">
      <div className="note-box">Feed Unit demo: partners investment, ingredients purchase, feed production, cash/credit sale, expenses and printable report records.</div>
      <div className="two-col">
        <Panel title="Partners / Investment">
          {isAdmin ? (
            <form className="form-grid" onSubmit={addPartner}>
              <input placeholder="Partner name" value={partner.name} onChange={(e) => setPartner({ ...partner, name: e.target.value })} />
              <input type="number" placeholder="Investment amount" value={partner.amount} onChange={(e) => setPartner({ ...partner, amount: e.target.value })} required />
              <input type="date" value={partner.date} onChange={(e) => setPartner({ ...partner, date: e.target.value })} />
              <input placeholder="Notes" value={partner.notes} onChange={(e) => setPartner({ ...partner, notes: e.target.value })} />
              <button>Add Investment</button>
            </form>
          ) : <p className="locked">Staff role: investment record admin only.</p>}
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Partner</th><th>Amount</th><th>Notes</th><th></th></tr></thead>
              <tbody>
                {partners.length === 0 ? <EmptyRow colSpan={5} /> : partners.map((item) => (
                  <tr key={item.id}><td>{item.date}</td><td>{item.name}</td><td>{money(item.amount)}</td><td>{item.notes}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setPartners(removeById(partners, item.id)); addAudit("Feed Unit", "Delete partner", item.name); }}>Delete</button>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Ingredients Purchase">
          <form className="form-grid" onSubmit={addIngredient}>
            <input type="date" value={ingredient.date} onChange={(e) => setIngredient({ ...ingredient, date: e.target.value })} />
            <input placeholder="Ingredient name" value={ingredient.ingredient} onChange={(e) => setIngredient({ ...ingredient, ingredient: e.target.value })} required />
            <input type="number" placeholder="Quantity" value={ingredient.quantity} onChange={(e) => setIngredient({ ...ingredient, quantity: e.target.value })} required />
            <input placeholder="Unit" value={ingredient.unit} onChange={(e) => setIngredient({ ...ingredient, unit: e.target.value })} />
            <input type="number" placeholder="Rate" value={ingredient.rate} onChange={(e) => setIngredient({ ...ingredient, rate: e.target.value })} required />
            <input placeholder="Supplier" value={ingredient.supplier} onChange={(e) => setIngredient({ ...ingredient, supplier: e.target.value })} />
            <select value={ingredient.paymentType} onChange={(e) => setIngredient({ ...ingredient, paymentType: e.target.value as "cash" | "credit" })}><option value="cash">Cash</option><option value="credit">Credit</option></select>
            <button>Add Purchase</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Item</th><th>Qty</th><th>Total</th><th>Type</th><th></th></tr></thead>
              <tbody>
                {ingredients.length === 0 ? <EmptyRow colSpan={6} /> : ingredients.map((item) => (
                  <tr key={item.id}><td>{item.date}</td><td>{item.ingredient}</td><td>{fmt(item.quantity)} {item.unit}</td><td>{money(item.quantity * item.rate)}</td><td>{titleCase(item.paymentType)}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setIngredients(removeById(ingredients, item.id)); addAudit("Feed Unit", "Delete ingredient", item.ingredient); }}>Delete</button>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="two-col">
        <Panel title="Feed Production / Stock In">
          <form className="form-grid" onSubmit={addProduction}>
            <input type="date" value={production.date} onChange={(e) => setProduction({ ...production, date: e.target.value })} />
            <input placeholder="Batch name" value={production.batchName} onChange={(e) => setProduction({ ...production, batchName: e.target.value })} />
            <input type="number" placeholder="Produced kg" value={production.producedKg} onChange={(e) => setProduction({ ...production, producedKg: e.target.value })} required />
            <input placeholder="Notes" value={production.notes} onChange={(e) => setProduction({ ...production, notes: e.target.value })} />
            <button>Add Production</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Batch</th><th>Produced</th><th>Notes</th><th></th></tr></thead>
              <tbody>
                {feedProduction.length === 0 ? <EmptyRow colSpan={5} /> : feedProduction.map((item) => (
                  <tr key={item.id}><td>{item.date}</td><td>{item.batchName}</td><td>{fmt(item.producedKg)} kg</td><td>{item.notes}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setFeedProduction(removeById(feedProduction, item.id)); addAudit("Feed Unit", "Delete production", item.batchName); }}>Delete</button>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Feed Sales / Credit Customers">
          <form className="form-grid" onSubmit={addSale}>
            <input type="date" value={sale.date} onChange={(e) => setSale({ ...sale, date: e.target.value })} />
            <input placeholder="Customer name" value={sale.customerName} onChange={(e) => setSale({ ...sale, customerName: e.target.value })} required />
            <input type="number" placeholder="Quantity kg" value={sale.quantityKg} onChange={(e) => setSale({ ...sale, quantityKg: e.target.value })} required />
            <input type="number" placeholder="Rate" value={sale.rate} onChange={(e) => setSale({ ...sale, rate: e.target.value })} required />
            <input type="number" placeholder="Paid amount" value={sale.paidAmount} onChange={(e) => setSale({ ...sale, paidAmount: e.target.value })} />
            <select value={sale.paymentType} onChange={(e) => setSale({ ...sale, paymentType: e.target.value as "cash" | "credit" })}><option value="cash">Cash Sale</option><option value="credit">Credit Sale</option></select>
            <input placeholder="Phone" value={sale.phone} onChange={(e) => setSale({ ...sale, phone: e.target.value })} />
            <input placeholder="Address / Village" value={sale.address} onChange={(e) => setSale({ ...sale, address: e.target.value })} />
            <input type="date" value={sale.dueDate} onChange={(e) => setSale({ ...sale, dueDate: e.target.value })} />
            <button>Add Feed Sale</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Customer</th><th>Qty</th><th>Total</th><th>Paid</th><th>Balance</th><th>Type</th><th></th></tr></thead>
              <tbody>
                {feedSales.length === 0 ? <EmptyRow colSpan={8} /> : feedSales.map((item) => {
                  const total = item.quantityKg * item.rate;
                  return <tr key={item.id}><td>{item.date}</td><td>{item.customerName}</td><td>{fmt(item.quantityKg)} kg</td><td>{money(total)}</td><td>{money(item.paidAmount)}</td><td>{money(Math.max(total - item.paidAmount, 0))}</td><td>{titleCase(item.paymentType)}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setFeedSales(removeById(feedSales, item.id)); addAudit("Feed Unit", "Delete feed sale", item.customerName); }}>Delete</button>}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Feed Unit Daily Expenses">
        <form className="form-grid wide" onSubmit={addExpense}>
          <input type="date" value={expense.date} onChange={(e) => setExpense({ ...expense, date: e.target.value })} />
          <input placeholder="Expense title" value={expense.title} onChange={(e) => setExpense({ ...expense, title: e.target.value })} required />
          <input placeholder="Category" value={expense.category} onChange={(e) => setExpense({ ...expense, category: e.target.value })} />
          <input type="number" placeholder="Amount" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} required />
          <input placeholder="Notes" value={expense.notes} onChange={(e) => setExpense({ ...expense, notes: e.target.value })} />
          <button>Add Expense</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Amount</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {feedExpenses.length === 0 ? <EmptyRow colSpan={6} /> : feedExpenses.map((item) => (
                <tr key={item.id}><td>{item.date}</td><td>{item.title}</td><td>{item.category}</td><td>{money(item.amount)}</td><td>{item.notes}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setFeedExpenses(removeById(feedExpenses, item.id)); addAudit("Feed Unit", "Delete expense", item.title); }}>Delete</button>}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function PetrolPump({
  isAdmin,
  fuelPurchases,
  machineReadings,
  fuelExpenses,
  setFuelPurchases,
  setMachineReadings,
  setFuelExpenses,
  addAudit,
  removeById,
}: {
  isAdmin: boolean;
  fuelPurchases: FuelPurchase[];
  machineReadings: MachineReading[];
  fuelExpenses: Expense[];
  setFuelPurchases: Dispatch<SetStateAction<FuelPurchase[]>>;
  setMachineReadings: Dispatch<SetStateAction<MachineReading[]>>;
  setFuelExpenses: Dispatch<SetStateAction<Expense[]>>;
  addAudit: (area: string, action: string, detail: string) => void;
  removeById: <T extends { id: string }>(items: T[], id: string) => T[];
}) {
  const [purchase, setPurchase] = useState({ date: today(), fuelType: "petrol" as FuelType, liters: "", rate: "", supplier: "", paymentType: "cash" as "cash" | "credit" });
  const [reading, setReading] = useState({ date: today(), machine: "Machine 1", side: "left" as "left" | "right", fuelType: "petrol" as FuelType, firstReading: "", secondReading: "", saleRate: "", paymentType: "cash" as PaymentType, customerName: "", dueDate: "" });
  const [expense, setExpense] = useState({ date: today(), title: "", category: "General", amount: "", notes: "" });

  const addPurchase = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: FuelPurchase = { id: uid(), date: purchase.date, fuelType: purchase.fuelType, liters: toNum(purchase.liters), rate: toNum(purchase.rate), supplier: purchase.supplier, paymentType: purchase.paymentType };
    setFuelPurchases((prev) => [record, ...prev]);
    addAudit("Petrol Pump", "Add fuel purchase", `${titleCase(record.fuelType)}: ${fmt(record.liters)} L`);
    setPurchase({ date: today(), fuelType: "petrol", liters: "", rate: "", supplier: "", paymentType: "cash" });
  };

  const addReading = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: MachineReading = { id: uid(), date: reading.date, machine: reading.machine || "Machine", side: reading.side, fuelType: reading.fuelType, firstReading: toNum(reading.firstReading), secondReading: toNum(reading.secondReading), saleRate: toNum(reading.saleRate), paymentType: reading.paymentType, customerName: reading.customerName, dueDate: reading.dueDate };
    if (record.secondReading < record.firstReading) {
      alert("Second reading first reading se kam nahi honi chahiye.");
      return;
    }
    setMachineReadings((prev) => [record, ...prev]);
    addAudit("Petrol Pump", "Add machine reading", `${record.machine} ${record.side}: ${fmt(record.secondReading - record.firstReading)} L`);
    setReading({ date: today(), machine: "Machine 1", side: "left", fuelType: "petrol", firstReading: "", secondReading: "", saleRate: "", paymentType: "cash", customerName: "", dueDate: "" });
  };

  const addExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: Expense = { id: uid(), date: expense.date, title: expense.title || "Expense", category: expense.category, amount: toNum(expense.amount), notes: expense.notes };
    setFuelExpenses((prev) => [record, ...prev]);
    addAudit("Petrol Pump", "Add expense", `${record.title}: ${money(record.amount)}`);
    setExpense({ date: today(), title: "", category: "General", amount: "", notes: "" });
  };

  return (
    <div className="screen-stack">
      <div className="note-box">Petrol Pump demo: petrol/diesel purchase, left/right machine reading, auto liters sold, cash/credit/temporary credit and stock calculations.</div>
      <div className="two-col">
        <Panel title="Petrol / Diesel Purchase">
          <form className="form-grid" onSubmit={addPurchase}>
            <input type="date" value={purchase.date} onChange={(e) => setPurchase({ ...purchase, date: e.target.value })} />
            <select value={purchase.fuelType} onChange={(e) => setPurchase({ ...purchase, fuelType: e.target.value as FuelType })}><option value="petrol">Petrol</option><option value="diesel">Diesel</option></select>
            <input type="number" placeholder="Liters" value={purchase.liters} onChange={(e) => setPurchase({ ...purchase, liters: e.target.value })} required />
            <input type="number" placeholder="Purchase rate" value={purchase.rate} onChange={(e) => setPurchase({ ...purchase, rate: e.target.value })} required />
            <input placeholder="Supplier" value={purchase.supplier} onChange={(e) => setPurchase({ ...purchase, supplier: e.target.value })} />
            <select value={purchase.paymentType} onChange={(e) => setPurchase({ ...purchase, paymentType: e.target.value as "cash" | "credit" })}><option value="cash">Cash</option><option value="credit">Credit</option></select>
            <button>Add Fuel Purchase</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Fuel</th><th>Liters</th><th>Total</th><th>Payment</th><th></th></tr></thead>
              <tbody>
                {fuelPurchases.length === 0 ? <EmptyRow colSpan={6} /> : fuelPurchases.map((item) => (
                  <tr key={item.id}><td>{item.date}</td><td>{titleCase(item.fuelType)}</td><td>{fmt(item.liters)} L</td><td>{money(item.liters * item.rate)}</td><td>{titleCase(item.paymentType)}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setFuelPurchases(removeById(fuelPurchases, item.id)); addAudit("Petrol Pump", "Delete fuel purchase", item.fuelType); }}>Delete</button>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Machine Reading / Daily Sale">
          <form className="form-grid" onSubmit={addReading}>
            <input type="date" value={reading.date} onChange={(e) => setReading({ ...reading, date: e.target.value })} />
            <input placeholder="Machine name" value={reading.machine} onChange={(e) => setReading({ ...reading, machine: e.target.value })} />
            <select value={reading.side} onChange={(e) => setReading({ ...reading, side: e.target.value as "left" | "right" })}><option value="left">Left Side</option><option value="right">Right Side</option></select>
            <select value={reading.fuelType} onChange={(e) => setReading({ ...reading, fuelType: e.target.value as FuelType })}><option value="petrol">Petrol</option><option value="diesel">Diesel</option></select>
            <input type="number" placeholder="First reading" value={reading.firstReading} onChange={(e) => setReading({ ...reading, firstReading: e.target.value })} required />
            <input type="number" placeholder="Second reading" value={reading.secondReading} onChange={(e) => setReading({ ...reading, secondReading: e.target.value })} required />
            <input type="number" placeholder="Sale rate" value={reading.saleRate} onChange={(e) => setReading({ ...reading, saleRate: e.target.value })} required />
            <select value={reading.paymentType} onChange={(e) => setReading({ ...reading, paymentType: e.target.value as PaymentType })}><option value="cash">Cash Sale</option><option value="credit">Regular Credit</option><option value="temporary">Temporary Credit</option></select>
            <input placeholder="Customer name if credit" value={reading.customerName} onChange={(e) => setReading({ ...reading, customerName: e.target.value })} />
            <input type="date" value={reading.dueDate} onChange={(e) => setReading({ ...reading, dueDate: e.target.value })} />
            <button>Add Reading</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Machine</th><th>Side</th><th>Fuel</th><th>Sold</th><th>Total</th><th>Type</th><th></th></tr></thead>
              <tbody>
                {machineReadings.length === 0 ? <EmptyRow colSpan={8} /> : machineReadings.map((item) => {
                  const sold = Math.max(item.secondReading - item.firstReading, 0);
                  return <tr key={item.id}><td>{item.date}</td><td>{item.machine}</td><td>{titleCase(item.side)}</td><td>{titleCase(item.fuelType)}</td><td>{fmt(sold)} L</td><td>{money(sold * item.saleRate)}</td><td>{item.paymentType === "temporary" ? "Temporary" : titleCase(item.paymentType)}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setMachineReadings(removeById(machineReadings, item.id)); addAudit("Petrol Pump", "Delete reading", item.machine); }}>Delete</button>}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Petrol Pump Daily Expenses">
        <form className="form-grid wide" onSubmit={addExpense}>
          <input type="date" value={expense.date} onChange={(e) => setExpense({ ...expense, date: e.target.value })} />
          <input placeholder="Expense title" value={expense.title} onChange={(e) => setExpense({ ...expense, title: e.target.value })} required />
          <input placeholder="Category" value={expense.category} onChange={(e) => setExpense({ ...expense, category: e.target.value })} />
          <input type="number" placeholder="Amount" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} required />
          <input placeholder="Notes" value={expense.notes} onChange={(e) => setExpense({ ...expense, notes: e.target.value })} />
          <button>Add Expense</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Amount</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {fuelExpenses.length === 0 ? <EmptyRow colSpan={6} /> : fuelExpenses.map((item) => (
                <tr key={item.id}><td>{item.date}</td><td>{item.title}</td><td>{item.category}</td><td>{money(item.amount)}</td><td>{item.notes}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setFuelExpenses(removeById(fuelExpenses, item.id)); addAudit("Petrol Pump", "Delete expense", item.title); }}>Delete</button>}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function StaffPanel({ isAdmin, staff, setStaff, addAudit, removeById }: { isAdmin: boolean; staff: StaffMember[]; setStaff: Dispatch<SetStateAction<StaffMember[]>>; addAudit: (area: string, action: string, detail: string) => void; removeById: <T extends { id: string }>(items: T[], id: string) => T[] }) {
  const [form, setForm] = useState({ name: "", role: "Staff", phone: "", monthlySalary: "", joiningDate: today(), status: "active" as "active" | "inactive" });

  const addStaff = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record: StaffMember = { id: uid(), name: form.name || "Staff Member", role: form.role, phone: form.phone, monthlySalary: toNum(form.monthlySalary), joiningDate: form.joiningDate, status: form.status };
    setStaff((prev) => [record, ...prev]);
    addAudit("Staff", "Add staff", `${record.name}: ${money(record.monthlySalary)}`);
    setForm({ name: "", role: "Staff", phone: "", monthlySalary: "", joiningDate: today(), status: "active" });
  };

  return (
    <div className="screen-stack">
      <Panel title="Staff & Monthly Salary">
        {isAdmin ? (
          <form className="form-grid wide" onSubmit={addStaff}>
            <input placeholder="Staff name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input type="number" placeholder="Monthly salary" value={form.monthlySalary} onChange={(e) => setForm({ ...form, monthlySalary: e.target.value })} required />
            <input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "inactive" })}><option value="active">Active</option><option value="inactive">Inactive</option></select>
            <button>Add Staff</button>
          </form>
        ) : <p className="locked">Staff management admin only.</p>}
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Salary</th><th>Joining</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {staff.length === 0 ? <EmptyRow colSpan={7} /> : staff.map((item) => (
                <tr key={item.id}><td>{item.name}</td><td>{item.role}</td><td>{item.phone}</td><td>{money(item.monthlySalary)}</td><td>{item.joiningDate}</td><td>{titleCase(item.status)}</td><td>{isAdmin && <button className="text-danger" onClick={() => { setStaff(removeById(staff, item.id)); addAudit("Staff", "Delete staff", item.name); }}>Delete</button>}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function ReportsPanel({ reportDate, setReportDate, dailyTotals, totals, feedSales, machineReadings, feedExpenses, fuelExpenses, auditLogs }: { reportDate: string; setReportDate: (date: string) => void; dailyTotals: { feedSale: number; feedCredit: number; feedExpense: number; fuelPurchase: number; fuelSale: number; fuelCredit: number; fuelTemporary: number; fuelExpense: number; petrolLiters: number; dieselLiters: number }; totals: ReturnType<typeof getTotalsShape>; feedSales: FeedSale[]; machineReadings: MachineReading[]; feedExpenses: Expense[]; fuelExpenses: Expense[]; auditLogs: AuditLog[] }) {
  const readingsForDate = machineReadings.filter((item) => item.date === reportDate);
  const feedSalesForDate = feedSales.filter((item) => item.date === reportDate);
  const feedExpensesForDate = feedExpenses.filter((item) => item.date === reportDate);
  const fuelExpensesForDate = fuelExpenses.filter((item) => item.date === reportDate);

  return (
    <div className="screen-stack print-area">
      <Panel title="Daily Report" actions={<input className="date-filter" type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} />}>
        <div className="stats-grid compact">
          <StatCard label="Feed Sale" value={money(dailyTotals.feedSale)} />
          <StatCard label="Feed Credit" value={money(dailyTotals.feedCredit)} />
          <StatCard label="Feed Expenses" value={money(dailyTotals.feedExpense)} />
          <StatCard label="Fuel Sale" value={money(dailyTotals.fuelSale)} />
          <StatCard label="Petrol Sold" value={`${fmt(dailyTotals.petrolLiters)} L`} />
          <StatCard label="Diesel Sold" value={`${fmt(dailyTotals.dieselLiters)} L`} />
          <StatCard label="Fuel Credit" value={money(dailyTotals.fuelCredit)} />
          <StatCard label="Temporary Credit" value={money(dailyTotals.fuelTemporary)} />
        </div>
      </Panel>

      <div className="two-col">
        <Panel title="Today Feed Sales">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer</th><th>Qty</th><th>Total</th><th>Type</th></tr></thead>
              <tbody>
                {feedSalesForDate.length === 0 ? <EmptyRow colSpan={4} /> : feedSalesForDate.map((item) => <tr key={item.id}><td>{item.customerName}</td><td>{fmt(item.quantityKg)} kg</td><td>{money(item.quantityKg * item.rate)}</td><td>{titleCase(item.paymentType)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Today Fuel Readings">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Machine</th><th>Fuel</th><th>Sold</th><th>Total</th><th>Type</th></tr></thead>
              <tbody>
                {readingsForDate.length === 0 ? <EmptyRow colSpan={5} /> : readingsForDate.map((item) => {
                  const sold = Math.max(item.secondReading - item.firstReading, 0);
                  return <tr key={item.id}><td>{item.machine} / {titleCase(item.side)}</td><td>{titleCase(item.fuelType)}</td><td>{fmt(sold)} L</td><td>{money(sold * item.saleRate)}</td><td>{item.paymentType === "temporary" ? "Temporary" : titleCase(item.paymentType)}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="two-col">
        <Panel title="Today Expenses">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Area</th><th>Title</th><th>Amount</th></tr></thead>
              <tbody>
                {feedExpensesForDate.length + fuelExpensesForDate.length === 0 ? <EmptyRow colSpan={3} /> : <>
                  {feedExpensesForDate.map((item) => <tr key={item.id}><td>Feed</td><td>{item.title}</td><td>{money(item.amount)}</td></tr>)}
                  {fuelExpensesForDate.map((item) => <tr key={item.id}><td>Petrol Pump</td><td>{item.title}</td><td>{money(item.amount)}</td></tr>)}
                </>}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Monthly / Overall Summary">
          <div className="mini-list">
            <span><b>Total Feed Sale:</b> {money(totals.feedSaleAmount)}</span>
            <span><b>Total Fuel Sale:</b> {money(totals.fuelSaleAmount)}</span>
            <span><b>Total Expenses + Salaries:</b> {money(totals.totalExpense)}</span>
            <span><b>Feed Stock:</b> {fmt(totals.feedStock)} kg</span>
            <span><b>Petrol Stock:</b> {fmt(totals.petrolStock)} L</span>
            <span><b>Diesel Stock:</b> {fmt(totals.dieselStock)} L</span>
            <span><b>Estimated Profit:</b> {money(totals.estimateProfit)}</span>
          </div>
        </Panel>
      </div>

      <Panel title="Recent Change Log / Admin Audit">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date Time</th><th>User</th><th>Area</th><th>Action</th><th>Detail</th></tr></thead>
            <tbody>
              {auditLogs.length === 0 ? <EmptyRow colSpan={5} /> : auditLogs.slice(0, 20).map((item) => <tr key={item.id}><td>{item.dateTime}</td><td>{item.user}</td><td>{item.area}</td><td>{item.action}</td><td>{item.detail}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function SettingsPanel({ isAdmin, settings, setSettings, addAudit, auditLogs }: { isAdmin: boolean; settings: Settings; setSettings: Dispatch<SetStateAction<Settings>>; addAudit: (area: string, action: string, detail: string) => void; auditLogs: AuditLog[] }) {
  const [form, setForm] = useState({
    businessName: settings.businessName,
    openingFeedStockKg: String(settings.openingFeedStockKg),
    openingPetrolLiters: String(settings.openingPetrolLiters),
    openingDieselLiters: String(settings.openingDieselLiters),
  });

  const saveSettings = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) return;
    const next: Settings = { businessName: form.businessName || "Business Demo", openingFeedStockKg: toNum(form.openingFeedStockKg), openingPetrolLiters: toNum(form.openingPetrolLiters), openingDieselLiters: toNum(form.openingDieselLiters) };
    setSettings(next);
    addAudit("Settings", "Update opening stock", "Business settings updated");
  };

  const resetDemo = () => {
    if (!isAdmin) return;
    if (!confirm("Demo data reset karna hai?")) return;
    ["fp-settings", "fp-partners", "fp-ingredients", "fp-feed-production", "fp-feed-sales", "fp-feed-expenses", "fp-fuel-purchases", "fp-machine-readings", "fp-fuel-expenses", "fp-staff", "fp-audit"].forEach((key) => window.localStorage.removeItem(key));
    window.location.reload();
  };

  return (
    <div className="screen-stack">
      <Panel title="Opening Stock & Business Settings">
        {isAdmin ? (
          <form className="form-grid wide" onSubmit={saveSettings}>
            <input placeholder="Business name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
            <input type="number" placeholder="Opening feed stock kg" value={form.openingFeedStockKg} onChange={(e) => setForm({ ...form, openingFeedStockKg: e.target.value })} />
            <input type="number" placeholder="Opening petrol liters" value={form.openingPetrolLiters} onChange={(e) => setForm({ ...form, openingPetrolLiters: e.target.value })} />
            <input type="number" placeholder="Opening diesel liters" value={form.openingDieselLiters} onChange={(e) => setForm({ ...form, openingDieselLiters: e.target.value })} />
            <button>Save Settings</button>
            <button type="button" className="danger-btn" onClick={resetDemo}>Reset Demo Data</button>
          </form>
        ) : <p className="locked">Settings admin only.</p>}
        <div className="note-box small-note">Current demo uses browser localStorage. Final client version should use Supabase/PostgreSQL database, proper login, server-side permissions and PDF/Excel export.</div>
      </Panel>

      <Panel title="Access Rules Included in Demo">
        <div className="mini-list">
          <span><b>Admin:</b> add/delete records, manage settings, staff and reports.</span>
          <span><b>Staff:</b> can add daily operational entries, but delete/admin settings are locked.</span>
          <span><b>Audit Log:</b> every add/delete action is saved in recent change log.</span>
        </div>
      </Panel>

      <Panel title="Recent Audit Logs">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date Time</th><th>User</th><th>Area</th><th>Action</th><th>Detail</th></tr></thead>
            <tbody>
              {auditLogs.length === 0 ? <EmptyRow colSpan={5} /> : auditLogs.slice(0, 30).map((item) => <tr key={item.id}><td>{item.dateTime}</td><td>{item.user}</td><td>{item.area}</td><td>{item.action}</td><td>{item.detail}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
