import "../style/CounterForm.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { insertCustomer, resetCustomer, updateCustomer } from "../features/SliceCustomer";
import { AppDispatch, RootState } from "../store/store";
import { useParams, useNavigate } from "react-router-dom";

// --- Counter Interface ---
interface Customer {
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
interface CustomerPayload {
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

function Customer() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const { loading, error, data } = useSelector(
    (state: RootState) => state.customer
  );

  const [name, setName] = useState("");
  const [cperson, setCperson] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [openingblance, setOpeningBlance] = useState("");
  const [referncenumber, setRefernceNumber] = useState("");
  const [paidrecived, setPaidrecived] = useState<"0" | "1" | "">("");

  // --- Load Counter for edit mode ---
  useEffect(() => {
    if (id && data.length > 0) {
      const Customer = data.find((s: Customer) => s.id === Number(id));
      if (Customer) {
        setName(Customer.name);
        setCperson(Customer.cperson);
        setPhone(Customer.contact);
        setAddress(Customer.address);
        setOpeningBlance(Customer.opening_balance?.toString() || "");
        setRefernceNumber(Customer.reference_no);
        setPaidrecived(Customer.paid_recived ?? "");
      }
    }
  }, [id, data]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const CustomerData: CustomerPayload = {
      id: id ? Number(id) : undefined,
      name,
      cperson,
      contact: phone,
      address,
      reference_no: referncenumber,
      opening_balance: openingblance ? Number(openingblance) : null,
      paid_recived: paidrecived ? paidrecived : null,
      account_type: "1",
    };

    if (id) {
      // --- Edit mode ---
      dispatch(updateCustomer(CustomerData as Required<CustomerPayload>))
        .unwrap()
        .then(() => {
          dispatch(resetCustomer());
          navigate("/customertable");
        })
        .catch(() => {});
    } else {
      // --- Add mode ---
      dispatch(insertCustomer(CustomerData))
        .unwrap()
        .then(() => {
          dispatch(resetCustomer());
          navigate("/customertable");
        })
        .catch(() => {});
    }
  };

  return (
    <div className="con-container">
      <form className="con-form" onSubmit={handleSubmit}>
        <h1>{id ? "Update Counter" : "Add Customer"}</h1>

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
          {loading ? (id ? "Updating..." : "Adding...") : id ? "Update Counter" : "Add Customer"}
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

export default Customer;
