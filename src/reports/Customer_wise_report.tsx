import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSale, SaleDetail } from "../features/Slice5";
import type { RootState, AppDispatch } from "../store/store";

function CustomerWiseReport() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector((state: RootState) => state.crud4);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(getSale());
  }, [dispatch]);

  const salesArray = Array.isArray(data) ? data : [];

  // ===== Filter by search (customer name or phone) =====
  const filteredSales = salesArray.filter((item) => {
    const name = item.sale?.customer_name?.toLowerCase() || "";
    const phone = item.sale?.phone?.toLowerCase() || "";
    const term = searchTerm.toLowerCase();
    return name.includes(term) || phone.includes(term);
  });

  // ===== Group by date =====
  const groupedByDate: Record<string, SaleDetail[]> = {};
  filteredSales.forEach((item) => {
    const date = typeof item.created_at === "string" ? item.created_at.split("T")[0] : "N/A";
    if (!groupedByDate[date]) groupedByDate[date] = [];
    groupedByDate[date].push(item);
  });

  const sortedDates = Object.keys(groupedByDate).sort();

  // ===== Overall total =====
  const overallTotal = filteredSales.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  return (
    <div style={{ maxWidth: "950px", margin: "50px auto", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "10px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Customer Wise Report (Date-wise)</h1>

      {/* ===== Search input ===== */}
      <input
        type="text"
        placeholder="Search by customer name or phone..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ padding: "8px", marginBottom: "20px", width: "300px" }}
      />

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* ===== Date-wise report ===== */}
      {sortedDates.map((date) => {
        const items = groupedByDate[date];
        const dateTotal = items.reduce((sum, i) => sum + Number(i.total || 0), 0);

        // ===== Group by customer within the date =====
        const groupedByCustomer: Record<string, SaleDetail[]> = {};
        items.forEach((item) => {
          const name = item.sale?.customer_name || "N/A";
          const phone = item.sale?.phone || "N/A";
          const key = `${name}__${phone}`; // unique key
          if (!groupedByCustomer[key]) groupedByCustomer[key] = [];
          groupedByCustomer[key].push(item);
        });

        return (
          <div key={date} style={{ marginBottom: "30px" }}>
            <h3>Date: {date}</h3>

            {Object.entries(groupedByCustomer).map(([customerKey, customerItems]) => {
              const customerTotal = customerItems.reduce(
                (sum, i) => sum + Number(i.total || 0),
                0
              );

              const [customerName, phone] = customerKey.split("__");

              return (
                <div key={customerKey} style={{ marginBottom: "20px" }}>
                  <h4>Customer: {customerName} | Phone: {phone}</h4>

                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#f5a623", color: "#fff" }}>
                        <th style={{ padding: "8px", border: "1px solid #ddd" }}>Product</th>
                        <th style={{ padding: "8px", border: "1px solid #ddd" }}>Qty</th>
                        <th style={{ padding: "8px", border: "1px solid #ddd" }}>Price</th>
                        <th style={{ padding: "8px", border: "1px solid #ddd" }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerItems.map((item) => (
                        <tr key={item.id}>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{item.product}</td>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{item.quntity}</td>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{Number(item.price).toLocaleString()}</td>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{Number(item.total).toLocaleString()}</td>
                        </tr>
                      ))}

                      {/* ===== Customer total ===== */}
                      <tr>
                        <td colSpan={3} style={{ textAlign: "right", fontWeight: "bold", padding: "8px" }}>Customer Total</td>
                        <td style={{ fontWeight: "bold", padding: "8px" }}>{customerTotal.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              );
            })}

            {/* ===== Date total ===== */}
            <h4 style={{ textAlign: "right", fontWeight: "bold", marginTop: "10px" }}>Date Total: {dateTotal.toLocaleString()}</h4>
          </div>
        );
      })}

      {/* ===== Overall total ===== */}
      <h2 style={{ textAlign: "right" }}>Overall Total: {overallTotal.toLocaleString()}</h2>
    </div>
  );
}

export default CustomerWiseReport;
