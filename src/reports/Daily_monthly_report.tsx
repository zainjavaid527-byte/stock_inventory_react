import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSale, SaleDetail } from "../features/Slice5";
import type { RootState, AppDispatch } from "../store/store";

function DailyMonthlyReport() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.crud4
  );

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(getSale());
  }, [dispatch]);

  const salesArray: SaleDetail[] = Array.isArray(data) ? data : [];

  // 🔍 Filter by customer name or product
  const filteredSales = salesArray.filter((item) => {
    const customer = item.sale?.customer_name?.toLowerCase() || "";
    const product = item.product?.toLowerCase() || "";
    const term = searchTerm.toLowerCase();
    return customer.includes(term) || product.includes(term);
  });

  // 📅 Group by DATE + merge SAME CUSTOMER & PRODUCT
  const groupedByDate: Record<string, SaleDetail[]> = {};

  filteredSales.forEach((item) => {
    const date =
      typeof item.created_at === "string"
        ? item.created_at.split("T")[0]
        : "N/A";

    if (!groupedByDate[date]) groupedByDate[date] = [];

    // Merge same customer + product
    const existingItem = groupedByDate[date].find(
      (i) =>
        i.sale?.customer_name === item.sale?.customer_name &&
        i.product === item.product
    );

    if (existingItem) {
      existingItem.quntity =
        Number(existingItem.quntity) + Number(item.quntity || 0);

      existingItem.total =
        Number(existingItem.total) + Number(item.total || 0);
    } else {
      groupedByDate[date].push({ ...item });
    }
  });

  // 💰 Overall Total
  const overallTotal = filteredSales.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  // Sort dates ascending
  const sortedDates = Object.keys(groupedByDate).sort();

  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "20px",
        backgroundColor: "#f9f9f9",
        borderRadius: "10px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
        Daily / Monthly Sale Report
      </h1>

      {/* 🔍 Search */}
      <input
        type="text"
        placeholder="Search by customer or product..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          padding: "8px",
          marginBottom: "20px",
          width: "300px",
        }}
      />

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* 📊 Date-wise Report */}
      {sortedDates.map((date) => {
        const items = groupedByDate[date];
        const dateTotal = items.reduce(
          (sum, i) => sum + Number(i.total || 0),
          0
        );
        const totalQty = items.reduce(
          (sum, i) => sum + Number(i.quntity || 0),
          0
        );

        return (
          <div key={date} style={{ marginBottom: "30px" }}>
            <h3>Date: {date}</h3>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f5a623", color: "#fff" }}>
                  <th style={thStyle}>Customer</th>
                  <th style={thStyle}>Mobile</th>
                  <th style={thStyle}>Product</th>
                  <th style={thStyle}>Qty</th>
                  <th style={thStyle}>Price</th>
                  <th style={thStyle}>Total</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td style={tdStyle}>
                      {item.sale?.customer_name || "N/A"}
                    </td>
                    <td style={tdStyle}>{item.sale?.phone || "N/A"}</td>
                    <td style={tdStyle}>{item.product}</td>
                    <td style={tdStyle}>{item.quntity}</td>
                    <td style={tdStyle}>
                      {Number(item.price).toLocaleString()}
                    </td>
                    <td style={tdStyle}>
                      {Number(item.total).toLocaleString()}
                    </td>
                  </tr>
                ))}

                {/* 🔢 Date Total */}
                <tr>
                  <td colSpan={3} style={totalStyle}>
                    Date Total
                  </td>
                  <td style={totalStyle}>{totalQty}</td>
                  <td></td>
                  <td style={totalStyle}>{dateTotal.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}

      {/* 💰 Overall */}
      <h2 style={{ textAlign: "right" }}>
        Overall Total: {overallTotal.toLocaleString()}
      </h2>
    </div>
  );
}

// Table Styles
const thStyle = { padding: "8px", border: "1px solid #ddd" };
const tdStyle = { padding: "8px", border: "1px solid #ddd" };
const totalStyle = { textAlign: "right" as const, fontWeight: "bold", padding: "8px" };

export default DailyMonthlyReport;
