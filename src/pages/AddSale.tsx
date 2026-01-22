// File: SaleAdd.tsx (Fully Warning-Free)
import React, { useEffect, useState } from "react";
import "../style/SaleAdd.css";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { getStock } from "../features/SliceStock";
import { getCustomer } from "../features/SliceCustomer";
import { getShop } from "../features/shopSlice";
import { insertSale, updateSale } from "../features/SliceSale";
import type { AppDispatch, RootState } from "../store/store";

// Interfaces
interface SelectedItem {
  id: number;
  name: string;
  qty: number;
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
  sale_price?: number;
  batch_id?: number;
  purchase_id?: number;
  qty?: number;
}

function SaleAdd() {
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams<{ id: string }>();

  const products: Product[] = useSelector((s: RootState) => s.stock.data ?? []);
  const customers = useSelector((s: RootState) => s.customer.data ?? []);
  const counters = useSelector((s: RootState) => s.shops.data ?? []);
  const saleState = useSelector((s: RootState) => s.sale);
  const sales = useSelector<RootState, Sale[]>((state) =>
  (Array.isArray(state.sale.data) ? state.sale.data : []) as Sale[]
);


  const [customer, setCustomer] = useState<string>("");
  const [counter, setCounter] = useState<string>("");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [subtotal, setSubtotal] = useState<number>(0);
  const [vatPercent, setVatPercent] = useState<number>(0);
  const [vat, setVat] = useState<number>(0);
  const [afterTax, setAfterTax] = useState<number>(0);
  const [discount, setDiscount] = useState<number>(0);
  const [refund, setRefund] = useState<number>(0);
  const [finalTotal, setFinalTotal] = useState<number>(0);
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [notes, setNotes] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  // Load initial data
  useEffect(() => {
    dispatch(getStock());
    dispatch(getCustomer());
    dispatch(getShop());
  }, [dispatch]);

  // Update mode: populate selected items
useEffect(() => {
  if (!id || !sales.length) return;
  const sale = sales.find((s) => s.id === Number(id));
  if (!sale) return;
  // populate form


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
        salePrice: i.sale_price ?? i.price ?? 0,
        type: i.type ?? 1,
        purchase_id: i.purchase_id ?? 0,
        batch_id: i.batch_id ?? 0,
        available_stock: 99999,
      }))
    );
  }

  }, [id, sales]);

  // Calculate totals
  useEffect(() => {
    const sub = selectedItems.reduce((a, i) => a + i.qty * i.salePrice, 0);
    setSubtotal(sub);
    const v = sub * (vatPercent / 100);
    setVat(v);
    const at = sub + v;
    setAfterTax(at);
    setFinalTotal(at - discount - refund);
  }, [selectedItems, vatPercent, discount, refund]);

  // Add product
  const handleProductSelect = (pid: number) => {
    const product = products.find((p) => p.stock_id === pid);
    if (!product) return;

    const purchase_id = product.purchase_id ?? 0;
    if (selectedItems.find((i) => i.id === pid && i.purchase_id === purchase_id)) return;

    setSelectedItems((prev) => [
      ...prev,
      {
        id: product.item_id,
        name: product.item_name,
        qty: 1,
        salePrice: product.sale_price ?? 0,
        type: 1,
        purchase_id,
        batch_id: product.batch_id ?? 0,
        available_stock: 99999,
      },
    ]);
  };

  // Update qty or salePrice
  const updateItem = (id: number, key: string, value: number) => {
    setSelectedItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const val = key === "qty" ? Math.max(1, value) : Math.max(0, value);
        return { ...i, [key]: val };
      })
    );
  };

  const handleDelete = (id: number) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !counter || !selectedItems.length) {
      alert("Customer, Account & Items required");
      return;
    }

    const payload = {
      subtotal,
      sale_price: selectedItems.map((i) => i.salePrice),
      quantity: selectedItems.map((i) => i.qty),
      item_id: selectedItems.map((i) => i.id),
      purchase_id: selectedItems.map((i) => i.purchase_id),
      batch_id: selectedItems.map((i) => i.batch_id),
      type: selectedItems.map((i) => i.type ?? 1),
      notes: notes || "Thank you for doing business with us.",
      tax: vat,
      discount,
      account_id: Number(counter),
      from_account: Number(customer),
      paid_amount: receivedAmount,
      special_customer: false,
    };

    if (id) {
      dispatch(updateSale({ id: Number(id), ...payload }));
      setMessage("Sale updated successfully");
    } else {
      dispatch(insertSale(payload));
      setMessage("Sale created successfully");
      resetForm();
    }
  };

  const resetForm = () => {
    setCustomer("");
    setCounter("");
    setSelectedItems([]);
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

  const remaining = finalTotal - receivedAmount;

  return (
    <div className="SuppliersPurchasing-main">
      <div className="SuppliersPurchasing-row">
        <div className="SuppliersPurchasing-form-container">
          <select value={customer} onChange={(e) => setCustomer(e.target.value)}>
            <option value="">Select Customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select value={counter} onChange={(e) => setCounter(e.target.value)}>
            <option value="">Business Account</option>
            {counters.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select onChange={(e) => handleProductSelect(Number(e.target.value))}>
            <option value="">Product List</option>
            {products.map((p) => (
              <option key={p.stock_id} value={p.stock_id}>{p.item_name}</option>
            ))}
          </select>
        </div>

        <div className="SuppliersPurchasing-table-container">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Sale Price</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {selectedItems.length ? selectedItems.map((i) => (
                <tr key={i.id + "-" + i.purchase_id}>
                  <td>{i.name}</td>
                  <td>
                    <input type="number" min={1} value={i.qty} onChange={(e) => updateItem(i.id, "qty", +e.target.value)} />
                  </td>
                  <td>
                    <input type="number" min={0} value={i.salePrice} onChange={(e) => updateItem(i.id, "salePrice", +e.target.value)} />
                  </td>
                  <td>{i.qty * i.salePrice}</td>
                  <td>
                    <button type="button" onClick={() => handleDelete(i.id)}>Delete</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>No product selected</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <form className="supplier-form" onSubmit={handleSubmit}>
        <div className="supplier-form__row">
          <label>Subtotal</label>
          <input value={subtotal} readOnly />
        </div>

        <div className="supplier-form__row">
          <label>Vat %</label>
          <input type="number" value={vatPercent} onChange={(e) => setVatPercent(+e.target.value)} />
        </div>

        <div className="supplier-form__row">
          <label>After Tax</label>
          <input value={afterTax} readOnly />
        </div>

        <div className="supplier-form__row">
          <label>Discount</label>
          <input type="number" value={discount} onChange={(e) => setDiscount(+e.target.value)} />
        </div>

        <div className="supplier-form__row">
          <label>Refund</label>
          <input type="number" value={refund} onChange={(e) => setRefund(+e.target.value)} />
        </div>

        <div className="supplier-form__row">
          <label>Final Total</label>
          <input value={finalTotal} readOnly />
        </div>

        <div className="supplier-form__row">
          <label>Received</label>
          <input type="number" value={receivedAmount} onChange={(e) => setReceivedAmount(+e.target.value)} />
        </div>

        <div className="supplier-form__row">
          <label>Remaining</label>
          <input value={remaining} readOnly />
        </div>

        <div className="supplier-form__row">
          <label>Notes</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes" />
        </div>

        <button type="submit">{id ? "Update" : "Save"}</button>
        {saleState.loading && <p>Saving...</p>}
        {message && <p style={{ color: "green" }}>{message}</p>}
      </form>
    </div>
  );
}

export default SaleAdd;
