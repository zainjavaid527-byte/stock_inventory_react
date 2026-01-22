import { Link, useNavigate } from "react-router-dom";
import "../style/Suppliers.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSuppliers, deleteSupplier } from "../features/Slice4";
import { AppDispatch, RootState } from "../store/store";

// --- Supplier Interface ---
interface Supplier {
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

function Suppliers() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state: RootState) => state.crud3);

  const [searchTerm, setSearchTerm] = useState("");

  // Fetch suppliers on mount
  useEffect(() => {
    dispatch(getSuppliers());
  }, [dispatch]);

  const suppliersArray: Supplier[] = Array.isArray(data) ? (data as Supplier[]) : [];

  // Filter suppliers by name, contact, cperson, address
  const filteredSuppliers: Supplier[] = suppliersArray.filter(
    (supplier) =>
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.cperson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Navigate to edit form
  const handleUpdate = (supplier: Supplier) => {
    navigate(`/suppliersform/${supplier.id}`);
  };

  // Delete supplier
  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this supplier?")) {
      dispatch(deleteSupplier(id));
    }
  };

  return (
    <div className="table-container-sup">
      <h1>Suppliers</h1>

      <div className="table-container2" style={{ marginBottom: "1rem" }}>
        <Link to="/suppliersform">Add New Supplier</Link>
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

      <table className="suppliers-table">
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
              <td colSpan={4}>Loading suppliers...</td>
            </tr>
          ) : filteredSuppliers.length > 0 ? (
            filteredSuppliers.map((supplier: Supplier) => (
              <tr key={supplier.id}>
                <td>{supplier.id}</td>
                <td>{supplier.name}</td>
                <td>{supplier.address}</td>
                <td>
                  <button onClick={() => handleUpdate(supplier)}>Update</button>
                  <button onClick={() => handleDelete(supplier.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No suppliers found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Suppliers;
