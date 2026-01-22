import "../style/SuppliersForm.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { insertSupplier, resetSupplier, updateSupplier } from "../features/Slice4";
import { AppDispatch, RootState } from "../store/store";
import { useParams, useNavigate } from "react-router-dom";

// --- Supplier Interface ---
interface Supplier {
  id?: number;
  name: string;
  cperson: string;
  contact: string;
  address: string;
  reference_no: string;
  opening_balance?: number | null;
  paid_recived?: "0" | "1" | null;
  account_type: string;
}

// --- Payload Interface ---
interface SupplierPayload {
  id?: number; // optional for insert, required for update
  name: string;
  cperson: string;
  contact: string;
  address: string;
  reference_no: string;
  opening_balance?: number | null;
  paid_recived?: "0" | "1" | null;
  account_type: string;
}

function SuppliersForm() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const { loading, error, data } = useSelector(
    (state: RootState) => state.crud3
  );

  const [name, setName] = useState("");
  const [cperson, setCperson] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [openingblance, setOpeningBlance] = useState("");
  const [referncenumber, setRefernceNumber] = useState("");
  const [paidrecived, setPaidrecived] = useState<"0" | "1" | "">("");

  // --- Load supplier for edit mode ---
  useEffect(() => {
    if (id && data.length > 0) {
      const supplier = data.find((s: Supplier) => s.id === Number(id));
      if (supplier) {
        setName(supplier.name);
        setCperson(supplier.cperson);
        setPhone(supplier.contact);
        setAddress(supplier.address);
        setOpeningBlance(supplier.opening_balance?.toString() || "");
        setRefernceNumber(supplier.reference_no);
        setPaidrecived(supplier.paid_recived ?? "");
      }
    }
  }, [id, data]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const supplierData: SupplierPayload = {
      id: id ? Number(id) : undefined,
      name,
      cperson,
      contact: phone,
      address,
      reference_no: referncenumber,
      opening_balance: openingblance ? Number(openingblance) : null,
      paid_recived: paidrecived ? paidrecived : null,
      account_type: "2",
    };

    if (id) {
      // --- Edit mode ---
      dispatch(updateSupplier(supplierData as Required<SupplierPayload>))
        .unwrap()
        .then(() => {
          dispatch(resetSupplier());
          navigate("/suppliers");
        })
        .catch(() => {});
    } else {
      // --- Add mode ---
      dispatch(insertSupplier(supplierData))
        .unwrap()
        .then(() => {
          dispatch(resetSupplier());
          navigate("/suppliers");
        })
        .catch(() => {});
    }
  };

  return (
    <div className="sup-container">
      <form className="sup-form" onSubmit={handleSubmit}>
        <h1>{id ? "Update Supplier" : "Add Supplier"}</h1>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="CPerson"
          value={cperson}
          onChange={(e) => setCperson(e.target.value)}
        />

        <input
          type="text"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="text"
          placeholder="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <input
          type="text"
          placeholder="Opening Balance"
          value={openingblance}
          onChange={(e) => setOpeningBlance(e.target.value)}
        />

        <input
          type="text"
          placeholder="Reference Number"
          value={referncenumber}
          onChange={(e) => setRefernceNumber(e.target.value)}
        />

        <select
          value={paidrecived}
          onChange={(e) => setPaidrecived(e.target.value as "0" | "1" | "")}
        >
          <option value="">Select Paid/Received</option>
          <option value="0">Paid</option>
          <option value="1">Received</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? (id ? "Updating..." : "Adding...") : id ? "Update Supplier" : "Add Supplier"}
        </button>

        {error && (
          <p style={{ color: "red", marginTop: "10px" }}>
            {typeof error === "string" ? error : JSON.stringify(error)}
          </p>
        )}
      </form>
    </div>
  );
}

export default SuppliersForm;
