import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSale, SaleDetail } from "../features/Slice5";
import type { RootState, AppDispatch } from "../store/store";

function OverallReport() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector((state: RootState) => state.crud4);

  const [searchTerm, setSearchTerm] = useState("");

  // Fetch sales from backend
  useEffect(() => {
    dispatch(getSale());
  }, [dispatch]);

  const salesArray: SaleDetail[] = Array.isArray(data) ? data : [];

  // ===== Filter by customer name, phone or product =====
  const filteredSales = salesArray.filter((item) => {
    const customer = item.sale?.customer_name?.toLowerCase() || "";
    const phone = item.sale?.phone?.toLowerCase() || "";
    const product = item.product?.toLowerCase() || "";
    const term = searchTerm.toLowerCase();
    return customer.includes(term) || phone.includes(term) || product.includes(term);
  });

  // ===== Customer Totals =====
  const customerTotals: Record<string, number> = {};
  filteredSales.forEach((sale) => {
    const key = sale.sale?.customer_name || "N/A";
    const total = Number(sale.total || 0);
    if (!customerTotals[key]) customerTotals[key] = 0;
    customerTotals[key] += total;
  });

  // ===== Product Totals =====
  const productTotals: Record<string, { qty: number; total: number; price: number }> = {};
  filteredSales.forEach((sale) => {
    const product = sale.product || "N/A";
    const price = Number(sale.price || 0);
    const qty = Number(sale.quntity || 0);
    const total = Number(sale.total || 0);

    if (!productTotals[product]) productTotals[product] = { qty: 0, total: 0, price };
    productTotals[product].qty += qty;
    productTotals[product].total += total;
  });

  // ===== Date Totals =====
  const dateTotals: Record<string, number> = {};
  filteredSales.forEach((sale) => {
    const date = sale.created_at ? sale.created_at.split("T")[0] : "N/A";
    if (!dateTotals[date]) dateTotals[date] = 0;
    dateTotals[date] += Number(sale.total || 0);
  });

  // ===== Overall Total =====
  const overallTotal = filteredSales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);

  // ===== Styles =====
  const tableStyle = { width: "100%", borderCollapse: "collapse", marginBottom: "20px" } as const;
  const thStyle = { backgroundColor: "#f5a623", color: "#fff", padding: "8px", border: "1px solid #ddd" } as const;
  const tdStyle = { textAlign: "center", padding: "8px", border: "1px solid #ddd" } as const;

  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "50px auto",
        padding: "20px",
        backgroundColor: "#f9f9f9",
        borderRadius: "10px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "30px" }}>Overall Sales Report</h1>

      {/* Search */}
      <input
        type="text"
        placeholder="Search by customer, phone or product..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ padding: "8px", marginBottom: "20px", width: "300px" }}
      />

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Customer Totals */}
      <h2>Customer Totals</h2>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Customer</th>
            <th style={thStyle}>Total Amount</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(customerTotals).map(([customer, total]) => (
            <tr key={customer}>
              <td style={tdStyle}>{customer}</td>
              <td style={tdStyle}>{total.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Product Totals */}
      <h2>Product Totals</h2>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Product</th>
            <th style={thStyle}>Price</th>
            <th style={thStyle}>Total Qty</th>
            <th style={thStyle}>Total Amount</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(productTotals).map(([product, data]) => (
            <tr key={product}>
              <td style={tdStyle}>{product}</td>
              <td style={tdStyle}>{data.price.toLocaleString()}</td>
              <td style={tdStyle}>{data.qty}</td>
              <td style={tdStyle}>{data.total.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Date Totals */}
      <h2>Daily Totals</h2>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Total Amount</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(dateTotals).map(([date, total]) => (
            <tr key={date}>
              <td style={tdStyle}>{date}</td>
              <td style={tdStyle}>{total.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Overall */}
      <h2 style={{ textAlign: "right" }}>Grand Total: {overallTotal.toLocaleString()}</h2>
    </div>
  );
}

export default OverallReport;
