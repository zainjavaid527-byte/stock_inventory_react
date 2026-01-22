import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSale, SaleDetail } from "../features/Slice5";
import type { RootState, AppDispatch } from "../store/store";

type ProductCustomerGroup = {
  customer_name: string;
  phone: string;
  qty: number;
  total: number;
  price: number;
};

function ProductWiseReport() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.crud4
  );

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(getSale());
  }, [dispatch]);

  const salesArray: SaleDetail[] = Array.isArray(data) ? data : [];

  // ===== Filter by product search =====
  const filteredSales = salesArray.filter((item) => {
    const product = item.product?.toLowerCase() || "";
    return product.includes(searchTerm.toLowerCase());
  });

  // ===== Group by Date -> Product -> Customer =====
  const groupedByDate: Record<string, Record<string, Record<string, ProductCustomerGroup>>> = {};

  filteredSales.forEach((item) => {
    const date = typeof item.created_at === "string" ? item.created_at.split("T")[0] : "N/A";
    const product = item.product || "N/A";
    const customerName = item.sale?.customer_name || "N/A";
    const phone = item.sale?.phone || "N/A";
    const customerKey = `${customerName}__${phone}`;

    if (!groupedByDate[date]) groupedByDate[date] = {};
    if (!groupedByDate[date][product]) groupedByDate[date][product] = {};
    if (!groupedByDate[date][product][customerKey]) {
      groupedByDate[date][product][customerKey] = {
        customer_name: customerName,
        phone,
        qty: 0,
        total: 0,
        price: Number(item.price),
      };
    }

    groupedByDate[date][product][customerKey].qty += Number(item.quntity || 0);
    groupedByDate[date][product][customerKey].total += Number(item.total || 0);
  });

  // ===== Overall Total =====
  const overallTotal = filteredSales.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  const sortedDates = Object.keys(groupedByDate).sort();

  return (
    <div
      style={{
        maxWidth: "950px",
        margin: "50px auto",
        padding: "20px",
        backgroundColor: "#f9f9f9",
        borderRadius: "10px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
        Product Wise Report (Date-wise)
      </h1>

      {/* Search */}
      <input
        type="text"
        placeholder="Search by product..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ padding: "8px", marginBottom: "20px", width: "300px" }}
      />

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Date-wise Report */}
      {sortedDates.map((date) => {
        const products = groupedByDate[date];
        const dateTotal = Object.values(products).reduce(
          (sumP, productGroup) =>
            sumP +
            Object.values(productGroup).reduce((sumC, c) => sumC + c.total, 0),
          0
        );

        return (
          <div key={date} style={{ marginBottom: "30px" }}>
            <h3>Date: {date}</h3>

            {Object.entries(products).map(([product, customers]) => {
              const customerList = Object.values(customers);
              const productTotal = customerList.reduce((sum, c) => sum + c.total, 0);
              const totalQty = customerList.reduce((sum, c) => sum + c.qty, 0);

              return (
                <div key={product} style={{ marginBottom: "20px" }}>
                  <h4>Product: {product}</h4>

                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#f5a623", color: "#fff" }}>
                        <th>Customer</th>
                        <th>Mobile</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerList.map((c, index) => (
                        <tr key={index}>
                          <td>{c.customer_name}</td>
                          <td>{c.phone}</td>
                          <td>{c.qty}</td>
                          <td>{c.price.toLocaleString()}</td>
                          <td>{c.total.toLocaleString()}</td>
                        </tr>
                      ))}

                      {/* Product Total */}
                      <tr>
                        <td colSpan={2} style={{ textAlign: "right", fontWeight: "bold" }}>
                          Product Total
                        </td>
                        <td style={{ fontWeight: "bold" }}>{totalQty}</td>
                        <td></td>
                        <td style={{ fontWeight: "bold" }}>{productTotal.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              );
            })}

            {/* Date Total */}
            <h4 style={{ textAlign: "right", fontWeight: "bold", marginTop: "10px" }}>
              Date Total: {dateTotal.toLocaleString()}
            </h4>
          </div>
        );
      })}

      {/* Overall Total */}
      <h2 style={{ textAlign: "right" }}>Overall Total: {overallTotal.toLocaleString()}</h2>
    </div>
  );
}

export default ProductWiseReport;
