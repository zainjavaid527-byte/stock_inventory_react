import "../style/Dashboard.css";
import { useDispatch, useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { saleSend, resetSale } from "../features/Slice5"; // ✅ updated slice
import { getProduct } from "../features/Slice3";
import { logout } from "../features/Slice8";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../store/store";

interface CartItem {
  product: string;
  quantity: number;
  price: number;
  total: number;
}

interface SaleGroup {
  sale_id: number;
  customer_name: string;
  phone: string;
  sale_type: string;
  grandTotal: number;
  details: CartItem[];
}

function Dashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { data: products } = useSelector((s: RootState) => s.crud2);
  const { saleHeader } = useSelector((s: RootState) => s.crud4); // optional

  // 🔹 Current logged-in user (from auth state or localStorage)
  const currentUserId = Number(localStorage.getItem("auth_user_id")) || 1;

  const [formData, setFormData] = useState({
    customer_name: "",
    phone: "",
    sale_type: "cash",
    user_product: "",
    user_quantity: "",
    user_price: "",
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [allSales, setAllSales] = useState<SaleGroup[]>([]);

  useEffect(() => {
    dispatch(getProduct());
  }, [dispatch]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "user_product") {
      const selected = products.find((p: any) => p.name === value);
      setFormData(prev => ({ ...prev, user_price: selected ? selected.price : "" }));
    }
  };

  const handleAddToCart = () => {
    if (!formData.user_product || !formData.user_quantity) {
      alert("Product & quantity required");
      return;
    }
    const qty = Number(formData.user_quantity);
    const price = Number(formData.user_price);
    setCart(prev => [
      ...prev,
      { product: formData.user_product, quantity: qty, price, total: qty * price },
    ]);
    setFormData(prev => ({ ...prev, user_product: "", user_quantity: "", user_price: "" }));
  };

  const handleDelete = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const handleSaleAndPrint = async () => {
    if (cart.length === 0) return alert("Cart empty");

    const payload = {
      customer_name: formData.customer_name,
      phone: formData.phone,
      sale_type: formData.sale_type,
      cart,
      user_id: currentUserId, // 🔹 pass user_id
    };

    const res: any = await dispatch(saleSend(payload));
    if (res.meta.requestStatus === "rejected") {
      alert(res.payload?.message || "Sale failed");
      return;
    }

    const saleGroup: SaleGroup = {
      sale_id: res.payload.data.sale_id,
      customer_name: formData.customer_name,
      phone: formData.phone,
      sale_type: formData.sale_type,
      grandTotal: cart.reduce((s, i) => s + i.total, 0),
      details: [...cart],
    };

    setAllSales(prev => [...prev, saleGroup]);

    // Print current cart
    const tableHtml = document.getElementById("print-table")?.innerHTML;
    if (tableHtml) {
      const win = window.open("", "", "width=900,height=650");
      if (win) {
        win.document.write(`
          <html>
            <head>
              <title>Invoice</title>
              <style>
                table { width:100%; border-collapse:collapse; }
                th, td { border:1px solid #000; padding:8px; }
                .no-print { display:none; }
              </style>
            </head>
            <body>
              <h2 align="center">Sales Invoice</h2>
              <p><b>Customer:</b> ${formData.customer_name}</p>
              <p><b>Phone:</b> ${formData.phone}</p>
              <p><b>Sale Type:</b> ${formData.sale_type}</p>
              ${tableHtml}
              <h3 align="right">Grand Total: ${saleGroup.grandTotal}</h3>
            </body>
          </html>
        `);
        win.document.close();
        win.print();
        win.close();
      }
    }

    setCart([]);
    setFormData({ customer_name: "", phone: "", sale_type: "cash", user_product: "", user_quantity: "", user_price: "" });
    dispatch(resetSale());
  };

  const overallTotal = allSales.reduce((s, g) => s + g.grandTotal, 0);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user_id"); // 🔹 remove user_id
    navigate("/");
  };

  return (
    <div className="dashboard-main">
      <h1 id="pos">POS Dashboard</h1>
      <button onClick={handleLogout} id="logout">Logout</button><br /><br /><br />

      {/* FORM */}
      <div className="dashboard-form-container">
        <input name="customer_name" placeholder="Customer Name" value={formData.customer_name} onChange={handleChange} />
        <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
        <select name="sale_type" value={formData.sale_type} onChange={handleChange}>
          <option value="cash">Cash</option>
          <option value="credit">Credit</option>
          <option value="card">Card</option>
        </select>
        <select name="user_product" value={formData.user_product} onChange={handleChange}>
          <option value="">Product</option>
          {products?.map((p: any) => <option key={p.id} value={p.name}>{p.name}</option>)}
        </select>
        <input name="user_quantity" type="number" placeholder="Qty" value={formData.user_quantity} onChange={handleChange} />
        <input name="user_price" placeholder="Price" value={formData.user_price} readOnly />
        <button onClick={handleAddToCart}>Add To Cart</button>
      </div><br />

      {/* CART TABLE */}
      <div id="print-table">
        <table>
          <thead>
            <tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th><th className="no-print">Action</th></tr>
          </thead>
          <tbody>
            {cart.map((i, idx) => (
              <tr key={idx}>
                <td>{i.product}</td>
                <td>{i.quantity}</td>
                <td>{i.price}</td>
                <td>{i.total}</td>
                <td className="no-print"><button onClick={() => handleDelete(idx)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3}><b>Grand Total</b></td><td><b>{cart.reduce((s, i) => s + i.total, 0)}</b></td></tr>
          </tfoot>
        </table><br />
        <button className="no-print" onClick={handleSaleAndPrint}>Sale</button>
      </div><br />

      {/* ALL SALE GROUPS */}
      <div>
        <h2>All Sales</h2>
        {allSales.map(group => (
          <div key={group.sale_id}>
            <h4>Sale ID: {group.sale_id} - Grand Total: {group.grandTotal}</h4>
            <table>
              <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
              <tbody>
                {group.details.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.product}</td>
                    <td>{item.quantity}</td>
                    <td>{item.price}</td>
                    <td>{item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <h3>Overall Total: {overallTotal}</h3>
      </div>
    </div>

    
  );
}

export default Dashboard;
