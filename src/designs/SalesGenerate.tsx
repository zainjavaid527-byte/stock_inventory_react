// File: SalesGenerate.tsx
import "../styles/SalesGenerate.css";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getStock } from "../features/SliceStock";
import { getCustomer } from "../features/SliceCustomer"; 
import { getShop } from "../features/shopSlice";
import { insertSale, updateSale } from "../features/SliceSale";
import type { AppDispatch, RootState } from "../store/store";
import { FaTimes, FaSearch, FaPlus, FaUndoAlt, FaFolderOpen, FaPause, FaPlay, FaFileInvoice, FaPrint, FaCheck } from "react-icons/fa";

// Interfaces
interface SelectedItem {
  id: number;
  name: string;
  qty: number;
  cost: number;        // purchase_price
  salePrice: number;
  type: number;
  purchase_id: number;
  batch_id: number;
  available_stock: number;
}

interface SaleItem {
  item_id: number;
  name: string;
  quantity: number;
  price: number;
  sale_price?: number;
  type?: number;
  purchase_id?: number;
  batch_id?: number;
}

interface Sale {
  id: number;
  from_account?: number;
  account_id?: number;
  discount?: number;
  refund?: number;
  paid_amount?: number;
  notes?: string;
  items?: SaleItem[];
}

interface Product {
  stock_id: number;
  item_id: number;
  item_name: string;
  purchase_price?: number;
  sale_price?: number;
  batch_id?: number;
  purchase_id?: number;
  qty?: number;
}

function SalesGenerate() {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  const products: Product[] = useSelector((s: RootState) => s.stock.data ?? []);
  const customers = useSelector((s: RootState) => s.customer.data ?? []);
  const counters = useSelector((s: RootState) => s.shops.data ?? []);
  const sales = useSelector<RootState, Sale[]>((state) => (state.sale.data ?? []) as Sale[]);



  const navigate = useNavigate();

  /* ================= States ================= */
  const [customer, setCustomer] = useState<string>("");
  const [counter, setCounter] = useState<string>("");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | "">("");
  const [subtotal, setSubtotal] = useState(0);
  const [vatPercent, setVatPercent] = useState(0);
  const [vat, setVat] = useState(0);
  const [afterTax, setAfterTax] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [refund, setRefund] = useState(0);
  const [finalTotal, setFinalTotal] = useState(0);
  const [receivedAmount, setReceivedAmount] = useState(0);
  const [notes, setNotes] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  // Inventory Modal States
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventorySearch, setInventorySearch] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showInventoryList, setShowInventoryList] = useState(false);

  /* ================== HANDLE SEARCH ================== */
  useEffect(() => {
    if (inventorySearch.trim() === "") {
      setFilteredProducts([]);
      setShowInventoryList(false);
      return;
    }
    const term = inventorySearch.toLowerCase();
    const filtered = products.filter((p) =>
      (p.item_name ?? "").toLowerCase().includes(term)
    );
    setFilteredProducts(filtered);
    setShowInventoryList(filtered.length > 0);
  }, [inventorySearch, products]);

  /* ================== HANDLE SELECT ================== */
  const handleSelectProduct = (product: Product) => {
    handleProductSelect(product.stock_id);
    setInventorySearch("");
    setShowInventoryList(false);
  };

  /* ================= Load Data ================= */
  useEffect(() => {
    dispatch(getStock());
    dispatch(getCustomer());
    dispatch(getShop());
  }, [dispatch, location]);

  /* ================= Update Mode ================= */
  useEffect(() => {
    if (!id || !sales.length) return;
    const sale = sales.find((s) => s.id === Number(id));
    if (!sale) return;

    setCustomer(sale.from_account != null ? String(sale.from_account) : "");
    setCounter(sale.account_id != null ? String(sale.account_id) : "");
    setDiscount(Number(sale.discount ?? 0));
    setRefund(Number(sale.refund ?? 0));
    setReceivedAmount(Number(sale.paid_amount ?? 0));
    setNotes(sale.notes ?? "");

    if (Array.isArray(sale.items)) {
      setSelectedItems(
        sale.items.map((i) => ({
          id: i.item_id ?? 0,
          name: i.name ?? "",
          qty: i.quantity ?? 1,
          cost: Number(i.price) || 0,            // ✅ purchase price
          salePrice: Number(i.sale_price) || 0,
          type: i.type ?? 1,
          purchase_id: i.purchase_id ?? 0,
          batch_id: i.batch_id ?? 0,
          available_stock: 99999,
        }))
      );
    }
  }, [id, sales]);

  /* ================= Product Select ================= */
  const handleProductSelect = (pid: number) => {
    const product = products.find(p => p.stock_id === pid);
    if (!product) return;

    // prevent duplicate items
    if (selectedItems.some(i => i.id === product.item_id && i.purchase_id === product.purchase_id)) return;

    setSelectedItems(prev => [
      ...prev,
      {
        id: product.item_id,
        name: product.item_name,
        qty:  1,
        cost: Number(product.purchase_price) || 0,   // ✅ purchase price
        salePrice: Number(product.sale_price) || 0,
        type: 1,
        purchase_id: product.purchase_id ?? 0,
        batch_id: product.batch_id ?? 0,
        available_stock: product.qty ?? 0,
      },
    ]);
  };

  /* ================= Update Item ================= */
  const updateItem = (id: number, key: string, value: number) => {
    setSelectedItems(prev =>
      prev.map(i =>
        i.id !== id
          ? i
          : { ...i, [key]: key === "qty" ? Math.max(1, value) : Math.max(0, value) }
      )
    );
  };

  const handleDelete = (id: number) => {
    setSelectedItems(prev => prev.filter(i => i.id !== id));
  };

  /* ================= Calculations ================= */
  useEffect(() => {
    const sub = selectedItems.reduce((a, i) => a + i.qty * (i.salePrice || 0), 0);
    setSubtotal(sub);

    const v = sub * (vatPercent / 100);
    setVat(v);

    const at = sub + v;
    setAfterTax(at);

    setFinalTotal(at - discount - refund);
  }, [selectedItems, vatPercent, discount, refund]);

  const remaining = finalTotal - receivedAmount;

  /* ================= Build Payload ================= */
  const buildSalePayload = () => ({
    id: id ? Number(id) : undefined,
    account_id: customer ? Number(customer) : null,
    from_account: counter ? Number(counter) : null,
    subtotal,
    tax_perc: vatPercent,
    tax: vat,
    discount,
    refund,
    t_amount: finalTotal,
    paid_amount: receivedAmount,
    status: 1,
    item_id: selectedItems.map(i => i.id),
    quantity: selectedItems.map(i => i.qty),
    sale_price: selectedItems.map(i => i.salePrice),
    price: selectedItems.map(i => i.salePrice),
    type: selectedItems.map(i => i.type),
    purchase_id: selectedItems.map(i => i.purchase_id),
    batch_id: selectedItems.map(i => i.batch_id),
    transactions: [{ paid: receivedAmount, received: finalTotal }],
    notes: notes || "Thank you for doing business with us.",
  });

  const resetForm = () => {
    // setCustomer("");
    // setCounter("");
    setSelectedItems([]);
    setSelectedProductId("");  // ✅ reset product dropdown
    setSubtotal(0);
    setVatPercent(0);
    setVat(0);
    setAfterTax(0);
    setDiscount(0);
    setRefund(0);
    setFinalTotal(0);
    setReceivedAmount(0);
    setNotes("");
    setMessage("");
    setInventorySearch("");
  };

  const handleSaveSale = () => {
    if (!selectedItems.length) {
      alert("No items selected");
      return;
    }
    const payload = buildSalePayload();
    if (id) {
      dispatch(updateSale(payload));
      setMessage("Sale updated successfully");
    } else {
      dispatch(insertSale(payload));
      setMessage("Sale created successfully");
      resetForm();
    }
  };

  /* ================= JSX ================= */
  return (
    <div className="pos-screen">

      {/* Top Buttons */}
      <div className="pos-top">
        <button className="btn top-btn" onClick={() => resetForm()}><FaTimes size={20} /><br />Close</button>
        <button className="btn top-btn" onClick={() => setShowInventoryModal(true)}><FaSearch size={20} /><br />Find Inventory</button>
        <button className="btn top-btn" onClick={() => navigate("/supplierspurchasing")}><FaPlus size={20} /><br />New Inventory</button>
        <button className="btn top-btn"><FaUndoAlt size={20} /><br />Return</button>
        <button className="btn top-btn"><FaFolderOpen size={20} /><br />Open Sales</button>
        <button className="btn top-btn"><FaPlus size={20} /><br />New Sale</button>
        <button className="btn top-btn"><FaPause size={20} /><br />Hold</button>
        <button className="btn top-btn"><FaPlay size={20} /><br />Unhold</button>
        <button className="btn top-btn"><FaFileInvoice size={20} /><br />Total</button>
        <button className="btn top-btn"><FaFileInvoice size={20} /><br />Receipt Copy</button>
        <button className="btn top-btn"><FaPrint size={20} /><br />Post No Print</button>
        <button className="btn top-btn" onClick={handleSaveSale}><FaCheck size={20} /><br />{id ? "Update Sale" : "Post Sale"}</button>
      </div>

      {/* Inventory Modal */}
      {showInventoryModal &&  (
        <>
          <div className="overlay-blur" onClick={() => setShowInventoryModal(false)}></div>
          <div className="inventory-modal">
            <h3>Search Inventory</h3>
            <input
              type="text"
              placeholder="Search product..."
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
              autoFocus
            />
            <button onClick={() => setShowInventoryModal(false)}>Close</button>

            {showInventoryList && (
              <div className="inventory-list">
                {filteredProducts.map(p => (
                  <div key={p.stock_id} onClick={() => handleSelectProduct(p)}>
                    {p.item_name} | Qty: {p.qty ?? 0} | Purchase: {(Number(p.purchase_price) || 0).toFixed(2)} | Sale: {(Number(p.sale_price) || 0).toFixed(2)}
                  </div>
                ))}
                {filteredProducts.length === 0 && <div>No product found</div>}
              </div>
            )}
          </div>
        </>
      )}

      {/* Middle */}
      <div className="pos-middle">
        <div className="left-panel">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
            <select value={customer} onChange={e => setCustomer(e.target.value)}>
              <option value="">Select Customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={counter} onChange={e => setCounter(e.target.value)}>
              <option value="">Select Shop</option>
              {counters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Product List */}
          <select 
            value={selectedProductId} 
            onChange={e => {
              const pid = Number(e.target.value);
              setSelectedProductId(pid);
              handleProductSelect(pid);
            }}
          >
            <option value="">Product List</option>
            {products.map(p => (
              <option key={p.stock_id} value={p.stock_id}>
                {`${p.item_name} | Qty: ${p.qty ?? 0} | Purchase: ${(Number(p.purchase_price) || 0).toFixed(2)} | Sale: ${(Number(p.sale_price) || 0).toFixed(2)}`}
              </option>
            ))}
          </select>


          {/* Table */}
          <div className="item-list">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {selectedItems.length ? selectedItems.map(i => (
                  <tr key={i.id + "-" + i.purchase_id}>
                    <td>{i.name}</td>
                    <td>
                      <input type="number" min={1} value={i.qty} onChange={e => updateItem(i.id, "qty", +e.target.value)} />
                    </td>

                    <td>
                      <input type="number" min={0} value={i.salePrice} onChange={e => updateItem(i.id, "salePrice", +e.target.value)} />
                    </td>
                    <td>{(i.qty * (i.salePrice || 0)).toFixed(2)}</td>
                    <td>
                      <button type="button" onClick={() => handleDelete(i.id)}>Delete</button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} style={{ textAlign: "center" }}>No product selected</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="form-input">
          <form>
            <div><label>Subtotal</label><br /><input value={subtotal} readOnly /></div>
            <div><label>Vat %</label><br /><input type="number" value={vatPercent} onChange={e => setVatPercent(+e.target.value)} /></div>
            <div><label>After Tax</label><br /><input value={afterTax} readOnly /></div>
            <div><label>Discount</label><br /><input type="number" value={discount} onChange={e => setDiscount(+e.target.value)} /></div>
            <div><label>Refund</label><br /><input type="number" value={refund} onChange={e => setRefund(+e.target.value)} /></div>
            <div><label>Final Total</label><br /><input value={finalTotal} readOnly /></div>
            <div><label>Received</label><br /><input type="number" value={receivedAmount} onChange={e => setReceivedAmount(+e.target.value)} /></div>
            <div><label>Remaining</label><br /><input value={remaining} readOnly /></div>
            <div><label>Notes</label><br /><input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes" /></div>
            {message && <p style={{ color: "green" }}>{message}</p>}
          </form>
        </div>

        {/* Right Panel */}
        <div className="right-panel">
          <div className="pay-buttons">
            {["Cash","Visa","Discover","Amex","Check","Mastercard","Redeem GC","Redeem Credit","Issue Credit","Manual Entry CC","Coupon","Debit"].map(p => (
              <button key={p} className="btn pay-btn">{p}</button>
            ))}
          </div>
          <div className="keypad">
            {["1","2","3","4","5","6","7","8","9","0",".","Clear","0.00","10.00","20.00"].map(n => (
              <button key={n} className="btn key-btn">{n}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SalesGenerate;
