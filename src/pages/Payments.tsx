// File: Payments.tsx
import "../style/Payments.css";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getShop } from "../features/shopSlice";
import { getAccountShow } from "../features/accountsSlice";
import {
  getLedgerBalance,
  createLedgerTransaction,
} from "../features/SliceLedgers";
import type { AppDispatch, RootState } from "../store/store";

function Payments() {
  const dispatch = useDispatch<AppDispatch>();

  // ===== REDUX DATA =====
  const shops = useSelector((state: RootState) => state.shops?.data || []);
  const accounts = useSelector((state: RootState) => state.accounts?.data || []);
  const { data: ledger, loading, createLoading, createError } = useSelector(
    (state: RootState) => state.ledger
  );

  // ===== LOCAL STATE =====
  const [selectedShop, setSelectedShop] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState("");
  const [localBalance, setLocalBalance] = useState<number | string>("0");

  // ===== LOAD SHOPS & ACCOUNTS =====
  useEffect(() => {
    dispatch(getShop());
    dispatch(getAccountShow());
  }, [dispatch]);

  // ===== LOAD LEDGER ON ACCOUNT CHANGE =====
  useEffect(() => {
    if (selectedAccount) {
      fetchLedgerBalance(Number(selectedAccount));
    }
  }, [selectedAccount, dispatch]);

  // ===== FETCH LEDGER BALANCE =====
  const fetchLedgerBalance = async (accountId: number) => {
    try {
      const ledgerResponse = await dispatch(getLedgerBalance(accountId)).unwrap();
      const safeBalance = parseFloat(ledgerResponse.balance as any) || 0;
      setLocalBalance(safeBalance.toLocaleString());
    } catch (err) {
      console.error("Ledger fetch failed", err);
      setLocalBalance("0");
    }
  };

  // ===== HANDLE SAVE =====
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAccount || !selectedShop || !type || !amount) {
      alert("Please fill all required fields");
      return;
    }

    const paid_recived = type === "paid" ? "0" : "1";
    const numericAmount = Number(amount);

    try {
      // Dispatch create transaction
      await dispatch(
        createLedgerTransaction({
          account_id: Number(selectedAccount),
          from_account: Number(selectedShop),
          paid_recived,
          amount: numericAmount,
          note,
        })
      ).unwrap();

      // Fetch updated ledger balance from backend
      await fetchLedgerBalance(Number(selectedAccount));

      // Clear form
      setAmount("");
      setNote("");
      setType("");
      setSelectedShop("");
    } catch (error) {
      console.error("Transaction save failed", error);
      alert("Failed to save transaction");
    }
  };

  // ===== MAP TYPE FOR TABLE =====
  const mapType = (paid: number, received: number) => {
    if (paid && paid > 0) return "Paid";
    if (received && received > 0) return "Received";
    return "";
  };

  return (
    <div className="payments-container">
      <form className="payments-form" onSubmit={handleSubmit}>
        <h1>Payments</h1>

        <label>Account</label>
        <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
        >
          <option value="">Select Customer Account</option>
          {accounts.map((acc: any) => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>

        <label>Shop Accounts</label>
        <select
          value={selectedShop}
          onChange={(e) => setSelectedShop(e.target.value)}
        >
          <option value="">Select Shop Account</option>
          {shops.map((shop: any) => (
            <option key={shop.id} value={shop.id}>
              {shop.name}
            </option>
          ))}
        </select>

        <label>Paid / Received</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Paid / Received</option>
          <option value="paid">Paid</option>
          <option value="received">Received</option>
        </select>

        <label>Amount</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
        />

        <label>Note</label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note"
        />

        <label>Previous Balance</label>
        <input type="text" value={localBalance} readOnly />

        <button type="submit" disabled={createLoading}>
          {createLoading ? "Saving..." : "Save"}
        </button>
        {createError && <p className="error">{createError}</p>}
      </form>

      <table className="payments-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Type</th>
            <th>Total</th>
            <th>Paid</th>
            <th>Received</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td colSpan={6}>Loading...</td>
            </tr>
          )}

          {!loading && ledger?.transactions?.length ? (
            ledger.transactions.map((row: any) => (
              <tr key={row.id ?? Math.random()}>
                <td>{row.id ?? "-"}</td>
                <td>{mapType(row.paid, row.received)}</td>
                <td>{row.total ?? 0}</td>
                <td>{row.paid ?? 0}</td>
                <td>{row.received ?? 0}</td>
                <td>{row.note || "-"}</td>
              </tr>
            ))
          ) : (
            !loading && (
              <tr>
                <td colSpan={6}>No records found</td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Payments;
