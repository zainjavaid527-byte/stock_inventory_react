import React, { useEffect, useState } from "react";
import "../style/Purchase.css";
import { useDispatch, useSelector } from "react-redux";
import { getSale, Sale, deleteSale } from "../features/SliceSale";
import type { RootState, AppDispatch } from "../store/store";
import { useNavigate } from "react-router-dom";

function Sales() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const saleState = useSelector((state: RootState) => state.sale);
  const sales: Sale[] = Array.isArray(saleState.data) ? saleState.data : [];

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(getSale());
  }, [dispatch]);

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this sale?")) {
      dispatch(deleteSale(id));
    }
  };

  // Filter safely
  const filteredSales = sales.filter((sale) => {
    const term = searchTerm.toLowerCase();
    const accountName =
      (sale.account_name ?? sale.user?.name ?? sale.supplier?.name ?? "").toLowerCase();
    const userName = (sale.user?.name ?? "").toLowerCase();
    return accountName.includes(term) || userName.includes(term);
  });

  return (
    <div className="table-container-pur">
      <h1>Sale Records</h1>

      <input
        type="text"
        placeholder="Search by account or user..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ padding: "0.5rem", width: "300px", marginBottom: "1rem" }}
      />

      {saleState.loading && <p>Loading...</p>}
      {saleState.error && <p style={{ color: "red" }}>{String(saleState.error)}</p>}

      <table className="purchase-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Account Name</th>
            <th>Quantity</th>
            <th>Sale Price</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredSales.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center" }}>
                No sale found
              </td>
            </tr>
          ) : (
            filteredSales.map((sale) => {
              const totalQty =
                sale.stocks?.length
                  ? sale.stocks.reduce((acc, s) => acc + (s.quantity ?? 0), 0)
                  : sale.items?.reduce((acc, i) => acc + (i.quantity ?? 0), 0) ?? 0;

              const totalPrice =
                sale.stocks?.length
                  ? sale.stocks.reduce(
                      (acc, s) =>
                        acc + (parseFloat(s.sale_price ?? s.price ?? "0") * (s.quantity ?? 0)),
                      0
                    )
                  : parseFloat(sale.amount ?? "0");

              return (
                <tr key={sale.id}>
                  <td>{sale.id}</td>
                  <td>{sale.account_name ?? sale.user?.name ?? sale.supplier?.name ?? "N/A"}</td>
                  <td>{totalQty}</td>
                  <td>{totalPrice.toFixed(2)}</td>
                  <td>
                    {sale.created_at
                      ? new Date(sale.created_at).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </td>
                  <td>
                    <button onClick={() => navigate(`/salesgenerate/${sale.id}`)}>Update</button>
                    <button onClick={() => handleDelete(sale.id)}>Delete</button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Sales;
