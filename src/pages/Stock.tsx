import "../style/Stock.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchStocks } from "../features/Slice7";
import { RootState, AppDispatch } from "../store/store";

function Stock() {
  const dispatch = useDispatch<AppDispatch>();
  const { data: stocks, loading, error } = useSelector((state: RootState) => state.crud6);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(fetchStocks());
  }, [dispatch]);

  if (loading) return <p>Loading stock records...</p>;
  if (error) return <p>Error: {error}</p>;

  const filteredStocks = stocks.filter((item) =>
    item.product.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="table-container-sto">
      <h1>Stock Records</h1>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search product..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: "15px", padding: "8px", width: "300px" }}
      />

      <table className="stock-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Product</th>
            <th>Sale Qty</th>
            <th>Purchase Qty</th>
            <th>Stock</th>
            <th>Threshold</th>
          </tr>
        </thead>

        <tbody>
          {filteredStocks.length === 0 ? (
            <tr>
              <td colSpan={6}>No records found</td>
            </tr>
          ) : (
            filteredStocks.map((item) => (
              <tr
                key={item.id}
                style={{
                  backgroundColor: item.total_qty <= item.threshold ? "#ffe6e6" : "white",
                }}
              >
                <td>{item.id}</td>
                <td>{item.product}</td>
                <td>{item.sale_qty}</td>
                <td>{item.purchase_qty}</td>
                <td
                  style={{
                    color: item.total_qty <= item.threshold ? "red" : "black",
                    fontWeight: item.total_qty <= item.threshold ? "bold" : "normal",
                  }}
                >
                  {item.total_qty}
                </td>
                <td>{item.threshold}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Low Stock Alert */}
      {stocks.some((item) => item.total_qty <= item.threshold) && (
        <div
          style={{
            marginTop: "20px",
            padding: "10px",
            backgroundColor: "#ffcccc",
            color: "red",
            borderRadius: "5px",
          }}
        >
          Warning: Some products are low on stock!
        </div>
      )}
    </div>
  );
}

export default Stock;
