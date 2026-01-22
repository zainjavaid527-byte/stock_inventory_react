import { Link } from "react-router-dom";
import "../style/Navbar.css";

function Navbar() {
  return (
    <>
      <div className="sidebar">
        <div className="sidebar-logo">
          <Link to="/">MyShop</Link>
        </div>
        <ul className="sidebar-links">
          <li><Link to="/dashboard">Dashboard</Link></li>
        

          {/* Products dropdown */}
          <li className="products">
            <a href="#!">Products</a>
            <ul>
              <li><Link to="/producttable">All Products</Link></li>
              <li><Link to="/brandtable">Brand</Link></li>
              <li><Link to="/categorytable">Categories</Link></li>
            </ul>
          </li>

          <li><Link to="/customertable">Customer Name</Link></li>
          <li><Link to="/suppliers">Suppliers Name</Link></li>
          <li><Link to="/countertable">Counters Name</Link></li>
          <li><Link to="/supplierspurchasing">Add Stock</Link></li>
          <li><Link to="/addsale">Add Sale</Link></li>
          <li><Link to="/purchase">Purchase</Link></li>
          <li><Link to="/sales">Sales</Link></li>
          <li><Link to="/payments">Payments</Link></li>
          <li><Link to="/stock">Stock</Link></li>
          <li><Link to="/report">Reports</Link></li>
          
        </ul>
      </div>

      <div className="main-content">
        {/* yahan tumhara main content dikhega */}
      </div>
    </>
  );
}

export default Navbar;
