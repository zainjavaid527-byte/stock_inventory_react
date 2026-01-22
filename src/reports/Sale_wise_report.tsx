import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSale, SaleDetail } from "../features/Slice5";
import type { RootState, AppDispatch } from "../store/store";

function Sale_wise_report() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector((state: RootState) => state.crud4);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(getSale());
  }, [dispatch]);

  const salesArray = Array.isArray(data) ? data : [];

  // ===== Filter by customer name or phone =====
  const filteredSales = salesArray.filter((item) => {
    const customerName = item.sale?.customer_name?.toLowerCase() || "";
    const phone = item.sale?.phone?.toLowerCase() || "";
    const term = searchTerm.toLowerCase();
    return customerName.includes(term) || phone.includes(term);
  });

  // ===== Group by date =====
  const groupedByDate: Record<string, SaleDetail[]> = {};
  filteredSales.forEach((item) => {
    const date = typeof item.created_at === "string" ? item.created_at.split("T")[0] : "N/A";
    if (!groupedByDate[date]) groupedByDate[date] = [];
    groupedByDate[date].push(item);
  });

  // ===== Sort dates ascending =====
  const sortedDates = Object.keys(groupedByDate).sort();

  // ===== Overall total =====
  const overallTotal = filteredSales.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  return (
    <div style={{ maxWidth: "950px", margin: "50px auto", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "10px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Sale Wise Report (Date & Sale ID-wise)</h1>

      {/* ===== Search ===== */}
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

        // ===== Group by sale_id within the date =====
        const groupedBySaleId: Record<string, SaleDetail[]> = {};
        items.forEach((item) => {
          const id = String(item.sale_id);
          if (!groupedBySaleId[id]) groupedBySaleId[id] = [];
          groupedBySaleId[id].push(item);
        });

        const sortedSaleIds = Object.keys(groupedBySaleId).sort();

        return (
          <div key={date} style={{ marginBottom: "30px" }}>
            <h3>Date: {date}</h3>

            {sortedSaleIds.map((saleId) => {
              const saleItems = groupedBySaleId[saleId];
              const saleTotal = saleItems.reduce((sum, i) => sum + Number(i.total || 0), 0);
              const customerName = saleItems[0].sale?.customer_name || "N/A";
              const phone = saleItems[0].sale?.phone || "N/A";

              return (
                <div key={saleId} style={{ marginBottom: "20px" }}>
                  <h4>Sale ID: {saleId} | Customer: {customerName} | Phone: {phone}</h4>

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
                      {saleItems.map((item) => (
                        <tr key={item.id}>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{item.product}</td>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{item.quntity}</td>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{Number(item.price).toLocaleString()}</td>
                          <td style={{ padding: "8px", border: "1px solid #ddd" }}>{Number(item.total).toLocaleString()}</td>
                        </tr>
                      ))}

                      {/* ===== Sale total ===== */}
                      <tr>
                        <td colSpan={3} style={{ textAlign: "right", fontWeight: "bold", padding: "8px" }}>Sale Total</td>
                        <td style={{ fontWeight: "bold", padding: "8px" }}>{saleTotal.toLocaleString()}</td>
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

export default Sale_wise_report;
