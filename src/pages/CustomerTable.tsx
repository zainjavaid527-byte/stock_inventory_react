import { Link, useNavigate } from "react-router-dom";
import "../style/CounterTable.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCustomer, deleteCustomer } from "../features/SliceCustomer";
import { AppDispatch, RootState } from "../store/store";

// --- Customer Interface ---
interface Customer {
  id: number;
  name: string;
  cperson: string;
  contact: string;
  address: string;
  reference_no: string;
  opening_balance?: number | null;
  paid_recived?: "0" | "1" | null;
  account_type: string;
}

function CustomerTable() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state: RootState) => state.customer);

  const [searchTerm, setSearchTerm] = useState("");

  // Fetch Conter on mount
  useEffect(() => {
    dispatch(getCustomer());
  }, [dispatch]);

  const customersArray: Customer[] = Array.isArray(data) ? (data as Customer[]) : [];

  // Filter customers by name, contact, cperson, address
  const filteredcustomers: Customer[] = customersArray.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.cperson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Navigate to edit form
  const handleUpdate = (customer: Customer) => {
    navigate(`/customer/${customer.id}`);``
  };

  // Delete counter
  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      dispatch(deleteCustomer(id));
    }
  };

  return (
    <div className="table-container-con">
      <h1>Customer</h1>

      <div className="table-container2" style={{ marginBottom: "1rem" }}>
        <Link to="/customer">Add New Customer</Link>
      </div>

      {/* Search Input */}
      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Search by name, contact, CPerson or address..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: "0.5rem", width: "350px" }}
        />
      </div>

      {error && (
        <p style={{ color: "red" }}>
          {typeof error === "string" ? error : JSON.stringify(error)}
        </p>
      )}

      <table className="counters-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={4}>Loading counters...</td>
            </tr>
          ) : filteredcustomers.length > 0 ? (
            filteredcustomers.map((customer: Customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.name}</td>
                <td>{customer.contact}</td>
                <td>
                  <button onClick={() => handleUpdate(customer)}>Update</button>
                  <button onClick={() => handleDelete(customer.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No customers found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CustomerTable;
