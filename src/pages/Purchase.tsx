import React, { useEffect, useState } from "react";
import "../style/Purchase.css";
import { useDispatch, useSelector } from "react-redux";
import { getPurchase, Purchase, deletePurchase } from "../features/Slice6";
import type { RootState, AppDispatch } from "../store/store";
import { useNavigate } from "react-router-dom";

function Purchase() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate(); // ✅ router navigation

  const { data: purchases, loading, error } = useSelector(
    (state: RootState) => state.crud5
  );

  const { data: counters } = useSelector(
    (state: RootState) => state.counter
  );

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(getPurchase());
  }, [dispatch]);

    // Delete purchase
    const handleDelete = (id: number) => {
      if (window.confirm("Are you sure you want to delete this purchase?")) {
        dispatch(deletePurchase(id));
      }
    };

  // ===== Filter purchases safely =====
  const filteredPurchase = Array.isArray(purchases)
    ? purchases.filter((purchase: Purchase) => {
        const term = searchTerm.toLowerCase();
        const supplierName = (purchase.supplier_name ?? "").toLowerCase();
        const userName = (purchase.user_name ?? "").toLowerCase();
        return supplierName.includes(term) || userName.includes(term);
      })
    : [];

  // ===== helper: counter name by id =====
  const getCounterName = (counterId?: number) => {
    if (!counterId || !Array.isArray(counters)) return "N/A";
    const counter = counters.find((c: any) => c.id === counterId);
    return counter?.name ?? "N/A";
  };

  return (
    <div className="table-container-pur">
      <h1>Purchase Records</h1>

      {/* ===== Search ===== */}
      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Search by purchase or user..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: "0.5rem", width: "300px" }}
        />
      </div>

      {loading && <p>Loading...</p>}
      {error && (
        <p style={{ color: "red" }}>
          {typeof error === "string" ? error : JSON.stringify(error)}
        </p>
      )}

      <table className="purchase-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Account Name</th>
            <th>Quantity</th>
            <th>Refund</th>
            <th>Total</th>
            <th>Date</th>
            <th>By</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={8}>Loading purchases...</td>
            </tr>
          ) : filteredPurchase.length > 0 ? (
            filteredPurchase.map((purchase: Purchase) => (
              <tr key={purchase.id}>
                <td>{purchase.id}</td>
                <td>{purchase.supplier_name ?? "N/A"}</td>
                <td>{purchase.quantity ?? 0}</td>
                <td>{purchase.refund ?? 0}</td>
                <td>{purchase.amount ?? "0.00"}</td>
                <td>
                  {purchase.created_at
                    ? new Date(purchase.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "N/A"}
                </td>

                <td>{purchase.user_name ?? getCounterName(purchase.id)}</td>

                <td>
                  {/* ✅ Update button navigates to SuppliersPurchasing page */}
                  <button
                    onClick={() =>
                      navigate(`/supplierspurchasing/${purchase.id}`)
                    }
                  >
                    Update
                  </button>
           
             
                <button onClick={() => handleDelete(purchase.id)}>Delete</button></td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={8} style={{ textAlign: "center" }}>
                No purchase found
              </td>
            </tr>
          )}
                
        </tbody>
      </table>
    </div>
  );
}

export default Purchase;
