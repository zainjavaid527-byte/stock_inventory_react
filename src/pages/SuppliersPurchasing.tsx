import "../styles/SalesGenerate.css";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  FaTimes,
  FaSearch,
  FaPlus,
  FaUndoAlt,
  FaFolderOpen,
  FaPause,
  FaPlay,
  FaFileInvoice,
  FaPrint,
  FaCheck
} from "react-icons/fa";

import { getProduct } from "../features/Slice3";
import { getSuppliers } from "../features/Slice4";
import { getCounter } from "../features/SliceCounter";
import { insertPurchase, updatePurchase, getPurchase } from "../features/Slice6";
import type { AppDispatch, RootState } from "../store/store";

/* ================= Interfaces ================= */

interface SelectedItem {
  id: number;
  name: string;
  qty: number;
  cost: number;
  salePrice: number;
  type: number;
}

interface Product {
  id: number;
  name: string;
  cost?: number;
}

/* ================= Component ================= */

function SuppliersPurchasing() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  const products = useSelector((s: RootState) => (s.crud2.data as Product[]) ?? []);
  const suppliers = useSelector((s: RootState) => s.crud3.data ?? []);
  const counters = useSelector((s: RootState) => s.counter.data ?? []);
  const purchases = useSelector((s: RootState) => s.crud5.data ?? []);
  const purchaseState = useSelector((s: RootState) => s.crud5);

  /* ================= States ================= */

  const [supplier, setSupplier] = useState("");
  const [counter, setCounter] = useState("");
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
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  /* ================= Inventory Modal ================= */

  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventorySearch, setInventorySearch] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showInventoryList, setShowInventoryList] = useState(false);

  /* ================= Load Data ================= */

  useEffect(() => {
    dispatch(getProduct());
    dispatch(getSuppliers());
    dispatch(getCounter());
    dispatch(getPurchase());
  }, [dispatch, location]);

  /* ================= Inventory Search ================= */

  useEffect(() => {
    if (!inventorySearch.trim()) {
      setFilteredProducts([]);
      setShowInventoryList(false);
      return;
    }

    const term = inventorySearch.toLowerCase();
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(term)
    );

    setFilteredProducts(filtered);
    setShowInventoryList(true);
  }, [inventorySearch, products]);

  /* ================= Edit Mode ================= */

  useEffect(() => {
    if (!id) return;
    const purchase = purchases.find(p => p.id === Number(id));
    if (!purchase) return;

    setSupplier(String(purchase.from_account ?? ""));
    setCounter(String(purchase.account_id ?? ""));
    setDiscount(purchase.discount ?? 0);
    setRefund(purchase.refund ?? 0);
    setReceivedAmount(purchase.paid_amount ?? 0);
    setNotes(purchase.notes ?? "");

    if (purchase.items?.length) {
      setSelectedItems(
        purchase.items.map((i: any) => ({
          id: i.item_id,
          name: i.name,
          qty: i.quantity ?? 1,
          cost: i.price ?? 0,
          salePrice: i.sale_price ?? 0,
          type: i.type ?? 1,
        }))
      );
    }
  }, [id, purchases]);

  /* ================= Product Select ================= */

  const handleProductSelect = (pid: number) => {
    const product = products.find(p => p.id === pid);
    if (!product) return;

    if (selectedItems.some(i => i.id === pid)) return;

    setSelectedItems(prev => [
      ...prev,
      {
        id: product.id,
        name: product.name,
        qty: 1,
        cost: product.cost ?? 0,
        salePrice: product.cost ?? 0,
        type: 1,
      },
    ]);
  };

  const updateItem = (id: number, key: "qty" | "cost", value: number) => {
    setSelectedItems(prev =>
      prev.map(i =>
        i.id === id
          ? { ...i, [key]: key === "qty" ? Math.max(1, value) : Math.max(0, value) }
          : i
      )
    );
  };

  const handleDelete = (id: number) => {
    setSelectedItems(prev => prev.filter(i => i.id !== id));
  };

  /* ================= Calculations (PURCHASE LOGIC) ================= */

  useEffect(() => {
    const sub = selectedItems.reduce(
      (a, i) => a + i.qty * i.cost,
      0
    );

    setSubtotal(sub);

    const v = sub * (vatPercent / 100);
    setVat(v);

    const at = sub + v;
    setAfterTax(at);

    setFinalTotal(at - discount - refund);
  }, [selectedItems, vatPercent, discount, refund]);

  const remaining = finalTotal - receivedAmount;

  /* ================= Submit ================= */

  const handleSavePurchase = () => {
    if (!supplier || !counter || !selectedItems.length) {
      alert("Supplier, account & items required");
      return;
    }

    const payload = {
      subtotal,
      price: selectedItems.map(i => i.cost),
      sale_price: selectedItems.map(i => i.salePrice),
      quantity: selectedItems.map(i => i.qty),
      item_id: selectedItems.map(i => i.id),
      notes,
      tax: vat,
      discount,
      refund,
      account_id: Number(counter),
      from_account: Number(supplier),
      paid_amount: receivedAmount,
    };

    if (id) {
      dispatch(updatePurchase({ id: Number(id), ...payload }));
      setMessage("Purchase updated successfully");
    } else {
      dispatch(insertPurchase(payload));
      setMessage("Purchase saved successfully");
      resetForm();
    }
  };

  const resetForm = () => {
    setSelectedItems([]);
    setSelectedProductId("");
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
  };

  /* ================= JSX ================= */

  return (
    <div className="pos-screen">

      {/* ================= TOP BUTTON BAR ================= */}
      <div className="pos-top">
        <button className="btn top-btn" onClick={() => navigate(-1)}><FaTimes /><br />Close</button>
        <button className="btn top-btn" onClick={() => setShowInventoryModal(true)}><FaSearch /><br />Find Inventory</button>
        <button className="btn top-btn"><FaPlus /><br />New Inventory</button>
        <button className="btn top-btn"><FaUndoAlt /><br />Return</button>
        <button className="btn top-btn"><FaFolderOpen /><br />Open Purchases</button>
        <button className="btn top-btn"><FaPlus /><br />New Purchase</button>
        <button className="btn top-btn"><FaPause /><br />Hold</button>
        <button className="btn top-btn"><FaPlay /><br />Unhold</button>
        <button className="btn top-btn"><FaFileInvoice /><br />Total</button>
        <button className="btn top-btn"><FaFileInvoice /><br />Invoice Copy</button>
        <button className="btn top-btn"><FaPrint /><br />Post No Print</button>
        <button className="btn top-btn" onClick={handleSavePurchase}><FaCheck /><br />{id ? "Update Purchase" : "Post Purchase"}</button>
      </div>

      {/* ================= INVENTORY MODAL ================= */}
      {showInventoryModal && (
        <>
          <div className="overlay-blur" onClick={() => setShowInventoryModal(false)} />
          <div className="inventory-modal">
            <h3>Search Product</h3>
            <input
              autoFocus
              value={inventorySearch}
              onChange={e => setInventorySearch(e.target.value)}
              placeholder="Search product..."
            />
            <button onClick={() => setShowInventoryModal(false)}>Close</button>

            {showInventoryList && (
              <div className="inventory-list">
                {filteredProducts.map(p => (
                  <div key={p.id} onClick={() => {
                    handleProductSelect(p.id);
                    setShowInventoryModal(false);
                    setInventorySearch("");
                  }}>
                    {p.name} | Cost: {p.cost ?? 0}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ================= MIDDLE ================= */}
      <div className="pos-middle">

        {/* LEFT PANEL */}
        <div className="left-panel">

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <select value={supplier} onChange={e => setSupplier(e.target.value)}>
              <option value="">Select Supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>

            <select value={counter} onChange={e => setCounter(e.target.value)}>
              <option value="">Business Account</option>
              {counters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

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
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <div className="item-list">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Cost</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {selectedItems.length ? selectedItems.map(i => (
                  <tr key={i.id}>
                    <td>{i.name}</td>
                    <td><input type="number" value={i.qty} onChange={e => updateItem(i.id, "qty", +e.target.value)} /></td>
                    <td><input type="number" value={i.cost} onChange={e => updateItem(i.id, "cost", +e.target.value)} /></td>
                    <td>{(i.qty * i.cost).toFixed(2)}</td>
                    <td><button onClick={() => handleDelete(i.id)}>Delete</button></td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} style={{ textAlign: "center" }}>No product selected</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* FORM */}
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
            <div><label>Notes</label><br /><input value={notes} onChange={e => setNotes(e.target.value)} /></div>
            {purchaseState.loading && <p>Saving...</p>}
            {message && <p style={{ color: "green" }}>{message}</p>}
          </form>
        </div>

        {/* RIGHT PANEL (KEYPAD + PAY BUTTONS) */}
        <div className="right-panel">
          <div className="pay-buttons">
            {["Cash","Visa","Discover","Amex","Check","Mastercard","Redeem GC","Redeem Credit","Issue Credit","Manual Entry CC","Coupon","Debit"].map(p => (
              <button key={p} className="btn pay-btn">{p}</button>
            ))}
          </div>
          <div className="keypad">
            {["1","2","3","4","5","6","7","8","9","0",".","Clear","0.00","10.00","20.00"].map(k => (
              <button key={k} className="btn key-btn">{k}</button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default SuppliersPurchasing;
