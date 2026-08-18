import { useState, useEffect, useMemo } from "react";

const PRODUCT_KEY = "shipment1-products";
const SALES_KEY = "shipment1-sales";
const META_KEY = "shipment1-meta";

const DEFAULT_PRODUCTS = [
  { id: "p1", brand: "Force Factor", name: "ProbioSlim", cost: 171.29, sell: 250, stock: 2, initial: 2 },
  { id: "p2", brand: "Pink", name: "Biotin Beauty Gummies", cost: 179.61, sell: 260, stock: 2, initial: 2 },
  { id: "p3", brand: "EVLution Nutrition", name: "Women's Multivitamin", cost: 301.72, sell: 440, stock: 2, initial: 2 },
  { id: "p4", brand: "Rule 1", name: "Creatine, Fruit Punch", cost: 199.30, sell: 290, stock: 2, initial: 2 },
  { id: "p5", brand: "NutraBio", name: "Magnesium Complex", cost: 302.60, sell: 440, stock: 2, initial: 2 },
  { id: "p6", brand: "NutraBio", name: "Creatine Monohydrate", cost: 194.41, sell: 280, stock: 2, initial: 2 },
];

const DEFAULT_META = { shipmentCost: 2697.80, extraCustoms: 0 };

function fmt(n) {
  return (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const css = `
  .sm-app{ font-family:'Inter','Segoe UI',sans-serif; background:#F5F7F4; color:#16231F; min-height:100%; padding-bottom:84px; }
  .sm-app *{ box-sizing:border-box; }
  .sm-topbar{ padding:18px 16px 14px; border-bottom:1px solid #DFE6E1; background:#FFFFFF; }
  .sm-eyebrow{ font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:#0E6E5C; font-weight:700; }
  .sm-h1{ font-family:'Space Grotesk','Segoe UI',sans-serif; font-size:21px; margin:2px 0 0; font-weight:700; letter-spacing:-0.01em; }
  .sm-content{ padding:14px; }
  .sm-card{ background:#FFFFFF; border:1px solid #DFE6E1; border-radius:14px; padding:15px; margin-bottom:12px; }
  .sm-card h2{ font-family:'Space Grotesk','Segoe UI',sans-serif; font-size:14.5px; margin:0 0 12px; font-weight:700; }
  .sm-stat-grid{ display:grid; grid-template-columns:1fr 1fr; gap:9px; }
  .sm-stat{ background:#E4F1EC; border-radius:12px; padding:11px 13px; }
  .sm-stat.bad{ background:#FBEBE6; }
  .sm-label{ font-size:10.5px; color:#5C6B65; text-transform:uppercase; letter-spacing:.05em; }
  .sm-value{ font-family:'Space Grotesk','Segoe UI',sans-serif; font-size:18px; font-weight:700; margin-top:2px; }
  .sm-teal{ color:#0A5346; }
  .sm-amber{ color:#C97A2E; }
  .sm-red{ color:#B7452F; }
  .sm-full{ grid-column:1/-1; }
  .sm-note{ font-size:12.5px; color:#5C6B65; line-height:1.5; margin-top:10px; padding-top:10px; border-top:1px dashed #DFE6E1; }
  .sm-row{ display:flex; justify-content:space-between; align-items:center; gap:8px; padding:9px 0; border-bottom:1px solid #DFE6E1; }
  .sm-row:last-child{ border-bottom:none; }
  .sm-name{ font-weight:600; font-size:13.5px; }
  .sm-sub{ font-size:11.5px; color:#5C6B65; }
  .sm-pill{ font-size:11px; font-weight:700; padding:3px 9px; border-radius:99px; background:#E4F1EC; color:#0A5346; white-space:nowrap; }
  .sm-pill.warn{ background:#FBEEDF; color:#C97A2E; }
  .sm-pill.bad{ background:#FBEBE6; color:#B7452F; }
  .sm-tabs{ position:fixed; bottom:0; left:0; right:0; background:#FFFFFF; border-top:1px solid #DFE6E1; display:flex; padding:6px 6px calc(6px + env(safe-area-inset-bottom)); z-index:10; }
  .sm-tab{ flex:1; text-align:center; padding:8px 2px; border-radius:10px; font-size:11px; font-weight:600; color:#5C6B65; background:none; border:none; font-family:'Inter',sans-serif; }
  .sm-tab.active{ color:#0A5346; background:#E4F1EC; }
  .sm-icon{ display:block; font-size:17px; margin-bottom:2px; }
  .sm-app input[type=number], .sm-app input[type=text]{ font-family:'Inter',sans-serif; border:1px solid #DFE6E1; border-radius:9px; padding:8px 10px; font-size:13.5px; background:#fff; color:#16231F; width:100%; }
  .sm-btn{ font-family:'Inter',sans-serif; background:#0E6E5C; color:#fff; border:none; border-radius:10px; padding:11px 16px; font-size:13.5px; font-weight:700; width:100%; cursor:pointer; }
  .sm-btn.ghost{ background:none; color:#5C6B65; border:1px solid #DFE6E1; }
  .sm-btn.small{ width:auto; padding:7px 12px; font-size:12px; }
  .sm-btn:disabled{ opacity:.4; }
  .sm-prod{ border:1px solid #DFE6E1; border-radius:12px; padding:12px; margin-bottom:10px; }
  .sm-prod .top{ display:flex; justify-content:space-between; gap:8px; }
  .sm-field-grid{ display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px; }
  .sm-field label{ font-size:10.5px; color:#5C6B65; text-transform:uppercase; letter-spacing:.05em; display:block; margin-bottom:3px; }
  .sm-cart-row{ display:flex; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid #DFE6E1; }
  .sm-qty-btn{ width:26px; height:26px; border-radius:7px; border:1px solid #DFE6E1; background:#fff; font-weight:700; flex-shrink:0; }
  .sm-empty{ text-align:center; color:#5C6B65; font-size:13px; padding:24px 8px; }
  .sm-toast{ position:fixed; bottom:76px; left:16px; right:16px; background:#16231F; color:#fff; padding:11px 14px; border-radius:10px; font-size:13px; text-align:center; z-index:20; }
  .sm-loading{ padding:40px; text-align:center; color:#5C6B65; font-size:13px; }
`;

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [products, setProducts] = useState(null);
  const [sales, setSales] = useState(null);
  const [meta, setMeta] = useState(null);
  const [toast, setToast] = useState(null);
  const [cart, setCart] = useState({});

  useEffect(() => { init(); }, []);

  async function init() {
    let p, s, m;
    try { const r = await window.storage.get(PRODUCT_KEY); p = JSON.parse(r.value); }
    catch (e) { p = DEFAULT_PRODUCTS; try { await window.storage.set(PRODUCT_KEY, JSON.stringify(p)); } catch (e2) {} }
    try { const r = await window.storage.get(SALES_KEY); s = JSON.parse(r.value); }
    catch (e) { s = []; try { await window.storage.set(SALES_KEY, JSON.stringify(s)); } catch (e2) {} }
    try { const r = await window.storage.get(META_KEY); m = JSON.parse(r.value); }
    catch (e) { m = DEFAULT_META; try { await window.storage.set(META_KEY, JSON.stringify(m)); } catch (e2) {} }
    setProducts(p); setSales(s); setMeta(m);
  }

  async function persistProducts(next) {
    setProducts(next);
    try { await window.storage.set(PRODUCT_KEY, JSON.stringify(next)); } catch (e) {}
  }
  async function persistSales(next) {
    setSales(next);
    try { await window.storage.set(SALES_KEY, JSON.stringify(next)); } catch (e) {}
  }
  async function persistMeta(next) {
    setMeta(next);
    try { await window.storage.set(META_KEY, JSON.stringify(next)); } catch (e) {}
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }

  if (!products || !sales || !meta) {
    return (
      <div className="sm-app">
        <style>{css}</style>
        <div className="sm-loading">Loading your shop data…</div>
      </div>
    );
  }

  return (
    <div className="sm-app">
      <style>{css}</style>
      <div className="sm-topbar">
        <div className="sm-eyebrow">Shipment #1 · Supplements</div>
        <h1 className="sm-h1">Shop Manager</h1>
      </div>
      <div className="sm-content">
        {tab === "dashboard" && <Dashboard products={products} sales={sales} meta={meta} persistMeta={persistMeta} />}
        {tab === "inventory" && <Inventory products={products} persistProducts={persistProducts} />}
        {tab === "pos" && (
          <POS products={products} persistProducts={persistProducts} sales={sales} persistSales={persistSales} cart={cart} setCart={setCart} showToast={showToast} />
        )}
        {tab === "log" && <SalesLog sales={sales} />}
      </div>
      {toast && <div className="sm-toast">{toast}</div>}
      <div className="sm-tabs">
        <button className={"sm-tab " + (tab === "dashboard" ? "active" : "")} onClick={() => setTab("dashboard")}>
          <span className="sm-icon">◧</span>Dashboard
        </button>
        <button className={"sm-tab " + (tab === "pos" ? "active" : "")} onClick={() => setTab("pos")}>
          <span className="sm-icon">▤</span>Sell (POS)
        </button>
        <button className={"sm-tab " + (tab === "inventory" ? "active" : "")} onClick={() => setTab("inventory")}>
          <span className="sm-icon">▥</span>Inventory
        </button>
        <button className={"sm-tab " + (tab === "log" ? "active" : "")} onClick={() => setTab("log")}>
          <span className="sm-icon">≡</span>Sales Log
        </button>
      </div>
    </div>
  );
}

function Dashboard({ products, sales, meta, persistMeta }) {
  const totals = useMemo(() => {
    let unitsSold = 0, unitsTotal = 0, revenue = 0, cogs = 0;
    products.forEach((p) => {
      unitsTotal += p.initial;
      unitsSold += p.initial - p.stock;
    });
    sales.forEach((s) => { revenue += s.total; cogs += s.cost; });
    return { unitsSold, unitsTotal, revenue, cogs };
  }, [products, sales]);

  const investment = meta.shipmentCost + (meta.extraCustoms || 0);
  const netProfit = totals.revenue - totals.cogs;
  const projectedFullProfit = products.reduce((a, p) => a + p.initial * (p.sell - p.cost), 0);
  const pctRecovered = investment > 0 ? Math.min(100, (totals.revenue / investment) * 100) : 0;
  const suggestedReinvest = netProfit > 0 ? netProfit * 0.7 : 0;

  const bestSellers = useMemo(() => {
    const map = {};
    sales.forEach((s) => s.items.forEach((it) => { map[it.productId] = (map[it.productId] || 0) + it.qty; }));
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([id, qty]) => { const p = products.find((x) => x.id === id); return p ? { ...p, qtySold: qty } : null; })
      .filter(Boolean);
  }, [sales, products]);

  const [customsInput, setCustomsInput] = useState(meta.extraCustoms || "");

  return (
    <div>
      <div className="sm-card">
        <h2>Money in / money out</h2>
        <div className="sm-stat-grid">
          <div className="sm-stat">
            <div className="sm-label">Total invested</div>
            <div className="sm-value sm-teal">{fmt(investment)} MVR</div>
          </div>
          <div className="sm-stat">
            <div className="sm-label">Revenue so far</div>
            <div className="sm-value sm-teal">{fmt(totals.revenue)} MVR</div>
          </div>
          <div className="sm-stat">
            <div className="sm-label">Cost of items sold</div>
            <div className="sm-value">{fmt(totals.cogs)} MVR</div>
          </div>
          <div className={"sm-stat " + (netProfit >= 0 ? "" : "bad")}>
            <div className="sm-label">Net profit (realized)</div>
            <div className={"sm-value " + (netProfit >= 0 ? "sm-teal" : "sm-red")}>{fmt(netProfit)} MVR</div>
          </div>
          <div className="sm-stat sm-full">
            <div className="sm-label">Capital recovered</div>
            <div className="sm-value sm-amber">{pctRecovered.toFixed(0)}% of {fmt(investment)} MVR back</div>
          </div>
        </div>
        <div className="sm-note">
          Realized profit only counts what's actually sold ({totals.unitsSold}/{totals.unitsTotal} units). Sell every remaining unit at current prices and this shipment's total profit would be <b>{fmt(projectedFullProfit)} MVR</b>.
        </div>
      </div>

      <div className="sm-card">
        <h2>What to do with the profit</h2>
        {netProfit > 0 ? (
          <div className="sm-note" style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}>
            You've cleared <b>{fmt(netProfit)} MVR</b> in realized profit. A sensible split: put roughly <b>{fmt(suggestedReinvest)} MVR</b> (70%) back into restocking your best sellers, and keep the rest ({fmt(netProfit - suggestedReinvest)} MVR) as cash — you'll want a buffer for the next shipping/customs bill.
          </div>
        ) : (
          <div className="sm-note" style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}>
            No realized profit yet — log sales in the POS tab and this updates itself. Hold off ordering a second batch until you've sold enough to cover a real chunk of the {fmt(investment)} MVR you've already put in.
          </div>
        )}
        {bestSellers.length > 0 && (
          <div className="sm-note">
            <b>Fastest movers:</b> {bestSellers.slice(0, 3).map((p) => `${p.brand} ${p.name} (${p.qtySold} sold)`).join(", ")}. Weight your next order toward these instead of an even split across all six.
          </div>
        )}
      </div>

      <div className="sm-card">
        <h2>Customs / duty fee (if it lands)</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="number" placeholder="e.g. 200" value={customsInput} onChange={(e) => setCustomsInput(e.target.value)} />
          <button
            className="sm-btn small"
            style={{ width: 110 }}
            onClick={async () => {
              const val = parseFloat(customsInput) || 0;
              await persistMeta({ ...meta, extraCustoms: val });
            }}
          >
            Save
          </button>
        </div>
        <div className="sm-note">
          If a duty bill shows up for this shipment, enter the total MVR amount — it gets added to your total invested figure above so net profit stays accurate. It won't touch individual product prices unless you adjust them yourself in Inventory.
        </div>
      </div>
    </div>
  );
}

function Inventory({ products, persistProducts }) {
  async function updateField(id, field, value) {
    const next = products.map((p) => (p.id === id ? { ...p, [field]: value } : p));
    await persistProducts(next);
  }
  async function applyMargin(id, marginPct) {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const raw = p.cost * (1 + marginPct / 100);
    const rounded = Math.round(raw / 5) * 5;
    await updateField(id, "sell", rounded);
  }
  return (
    <div className="sm-card">
      <h2>Stock &amp; pricing</h2>
      {products.map((p) => {
        const margin = p.cost > 0 ? ((p.sell - p.cost) / p.cost) * 100 : 0;
        const low = p.stock <= 0;
        return (
          <div className="sm-prod" key={p.id}>
            <div className="top">
              <div>
                <div className="sm-name">{p.brand} — {p.name}</div>
                <div className="sm-sub">Landed cost: {fmt(p.cost)} MVR/unit</div>
              </div>
              <span className={"sm-pill " + (low ? "bad" : p.stock === 1 ? "warn" : "")}>{p.stock} in stock</span>
            </div>
            <div className="sm-field-grid">
              <div className="sm-field">
                <label>Sell price (MVR)</label>
                <input type="number" value={p.sell} onChange={(e) => updateField(p.id, "sell", parseFloat(e.target.value) || 0)} />
              </div>
              <div className="sm-field">
                <label>Margin</label>
                <div style={{ padding: "8px 0", fontWeight: 700, fontSize: 14, color: margin < 40 ? "#B7452F" : margin > 50 ? "#C97A2E" : "#0A5346" }}>
                  {margin.toFixed(1)}%
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <button className="sm-btn ghost small" onClick={() => applyMargin(p.id, 40)}>Set 40%</button>
              <button className="sm-btn ghost small" onClick={() => applyMargin(p.id, 45)}>Set 45%</button>
              <button className="sm-btn ghost small" onClick={() => applyMargin(p.id, 50)}>Set 50%</button>
            </div>
          </div>
        );
      })}
      <div className="sm-note">
        Costs already include your allocated share of the 154.61 MVR shipping charge from this order. Margins outside 40–50% are flagged in amber/red.
      </div>
    </div>
  );
}

function POS({ products, persistProducts, sales, persistSales, cart, setCart, showToast }) {
  function addToCart(id) {
    const p = products.find((x) => x.id === id);
    const inCart = cart[id] || 0;
    if (inCart >= p.stock) { showToast("No more stock for this item"); return; }
    setCart({ ...cart, [id]: inCart + 1 });
  }
  function removeFromCart(id) {
    const inCart = cart[id] || 0;
    if (inCart <= 1) { const next = { ...cart }; delete next[id]; setCart(next); }
    else setCart({ ...cart, [id]: inCart - 1 });
  }
  const cartItems = Object.entries(cart)
    .map(([id, qty]) => { const p = products.find((x) => x.id === id); return p ? { ...p, qty } : null; })
    .filter(Boolean);

  const cartTotal = cartItems.reduce((a, c) => a + c.qty * c.sell, 0);
  const cartCost = cartItems.reduce((a, c) => a + c.qty * c.cost, 0);
  const cartProfit = cartTotal - cartCost;

  async function checkout() {
    if (cartItems.length === 0) return;
    const nextProducts = products.map((p) => {
      const qty = cart[p.id] || 0;
      return qty > 0 ? { ...p, stock: p.stock - qty } : p;
    });
    const sale = {
      id: "s" + Date.now(),
      timestamp: new Date().toISOString(),
      items: cartItems.map((c) => ({ productId: c.id, name: `${c.brand} ${c.name}`, qty: c.qty, unitPrice: c.sell, unitCost: c.cost })),
      total: cartTotal,
      cost: cartCost,
      profit: cartProfit,
    };
    await persistProducts(nextProducts);
    await persistSales([sale, ...sales]);
    setCart({});
    showToast(`Sale recorded: ${fmt(cartTotal)} MVR`);
  }

  return (
    <div>
      <div className="sm-card">
        <h2>Tap to add a sale</h2>
        {products.map((p) => (
          <div className="sm-row" key={p.id}>
            <div>
              <div className="sm-name">{p.brand} {p.name}</div>
              <div className="sm-sub">{fmt(p.sell)} MVR · {p.stock} left</div>
            </div>
            <button className="sm-btn small" disabled={p.stock <= (cart[p.id] || 0)} onClick={() => addToCart(p.id)}>
              + Add
            </button>
          </div>
        ))}
      </div>

      <div className="sm-card">
        <h2>Current sale</h2>
        {cartItems.length === 0 ? (
          <div className="sm-empty">Cart is empty. Add items above.</div>
        ) : (
          <div>
            {cartItems.map((c) => (
              <div className="sm-cart-row" key={c.id}>
                <button className="sm-qty-btn" onClick={() => removeFromCart(c.id)}>–</button>
                <div style={{ flex: 1 }}>
                  <div className="sm-name" style={{ fontSize: 13 }}>{c.brand} {c.name}</div>
                  <div className="sm-sub">{c.qty} × {fmt(c.sell)} MVR</div>
                </div>
                <button className="sm-qty-btn" onClick={() => addToCart(c.id)}>+</button>
              </div>
            ))}
            <div className="sm-stat-grid" style={{ marginTop: 12 }}>
              <div className="sm-stat"><div className="sm-label">Total</div><div className="sm-value sm-teal">{fmt(cartTotal)} MVR</div></div>
              <div className="sm-stat"><div className="sm-label">Profit</div><div className="sm-value sm-teal">{fmt(cartProfit)} MVR</div></div>
            </div>
            <div style={{ marginTop: 12 }}>
              <button className="sm-btn" onClick={checkout}>Complete sale — {fmt(cartTotal)} MVR</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SalesLog({ sales }) {
  if (sales.length === 0) {
    return <div className="sm-card"><div className="sm-empty">No sales recorded yet.</div></div>;
  }
  return (
    <div className="sm-card">
      <h2>Sales history</h2>
      {sales.map((s) => (
        <div key={s.id} style={{ borderBottom: "1px solid #DFE6E1", padding: "10px 0" }}>
          <div className="sm-row" style={{ border: "none", padding: 0 }}>
            <span className="sm-sub">{new Date(s.timestamp).toLocaleString()}</span>
            <span className="sm-pill">{fmt(s.total)} MVR</span>
          </div>
          {s.items.map((it, i) => (
            <div key={i} className="sm-sub" style={{ marginTop: 4 }}>{it.qty} × {it.name}</div>
          ))}
          <div className="sm-sub" style={{ marginTop: 4, color: "#0A5346", fontWeight: 600 }}>Profit: {fmt(s.profit)} MVR</div>
        </div>
      ))}
    </div>
  );
}
