import { Link, useNavigate } from "react-router-dom";
import "../style/CounterTable.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCounter, deleteCounter } from "../features/SliceCounter";
import { AppDispatch, RootState } from "../store/store";

// --- Counter Interface ---
interface Counter {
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

function CounterTable() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state: RootState) => state.counter);

  const [searchTerm, setSearchTerm] = useState("");

  // Fetch Conter on mount
  useEffect(() => {
    dispatch(getCounter());
  }, [dispatch]);

  const countersArray: Counter[] = Array.isArray(data) ? (data as Counter[]) : [];

  // Filter counters by name, contact, cperson, address
  const filteredcounters: Counter[] = countersArray.filter(
    (counter) =>
      counter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      counter.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      counter.cperson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      counter.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Navigate to edit form
  const handleUpdate = (counter: Counter) => {
    navigate(`/counter/${counter.id}`);``
  };

  // Delete counter
  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this counter?")) {
      dispatch(deleteCounter(id));
    }
  };

  return (
    <div className="table-container-con">
      <h1>counters</h1>

      <div className="table-container2" style={{ marginBottom: "1rem" }}>
        <Link to="/counter">Add New Counters</Link>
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
          ) : filteredcounters.length > 0 ? (
            filteredcounters.map((counter: Counter) => (
              <tr key={counter.id}>
                <td>{counter.id}</td>
                <td>{counter.name}</td>
                <td>{counter.contact}</td>
                <td>
                  <button onClick={() => handleUpdate(counter)}>Update</button>
                  <button onClick={() => handleDelete(counter.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No counters found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CounterTable;
