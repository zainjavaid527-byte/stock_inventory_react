import "../style/Brand.css";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { insertBrand, updateBrand, getBrand, resetBrand } from "../features/Slice";
import { getCategory } from "../features/Slice2";
import { AppDispatch, RootState } from "../store/store";
import { useParams, useNavigate } from "react-router-dom";

/* ---------- TYPES ---------- */
interface BrandType {
  id: number;
  name: string;
  category_id: number;
}

interface CategoryType {
  id: number;
  name: string;
}

function BrandForm() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  /* ---------- REDUX STATE ---------- */
    const { loading, success, error, data } = useSelector(
    (state: RootState) => state.crud
    ) ;

  const { data: categories } = useSelector(
    (state: RootState) => state.crud1
  ) as { data: CategoryType[] };

  /* ---------- LOCAL STATE ---------- */
  const [name, setName] = useState("");
  const [category_id, setCategoryId] = useState("");

  /* ---------- LOAD DATA ---------- */
  useEffect(() => {
    if (data.length === 0) dispatch(getBrand());
    if (categories.length === 0) dispatch(getCategory());
  }, [dispatch, data.length, categories.length]);

  /* ---------- AUTO FILL ON UPDATE ---------- */
  useEffect(() => {
    if (id && data.length > 0) {
      const brand = data.find((b) => b.id === Number(id));
      if (brand) {
        setName(brand.name);
        setCategoryId(String(brand.category_id));
      }
    }
  }, [id, data]);

  /* ---------- SUBMIT ---------- */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      id: id ? Number(id) : undefined,
      name,
      category_id,
    };

    if (id) {
      // UPDATE
      dispatch(updateBrand(payload))
        .unwrap()
        .then(() => {
          dispatch(resetBrand());
          navigate("/brandtable");
        })
        .catch(() => {});
    } else {
      // INSERT
      dispatch(insertBrand(payload))
        .unwrap()
        .then(() => {
          dispatch(resetBrand());
          navigate("/brandtable");

        })
        .catch(() => {});
    }
  };

  return (
    <div className="brand-container">
      <form onSubmit={handleSubmit} className="brand-form">
        <h1>{id ? "Update Brand" : "Add Brand"}</h1>

        {/* BRAND NAME */}
        <input
          type="text"
          placeholder="Brand name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {error && typeof error === "object" && error.name && (
          <p className="error-text">{error.name[0]}</p>
        )}

        {/* CATEGORY SELECT */}
        <select
          value={category_id}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {error && typeof error === "object" && error.category_id && (
          <p className="error-text">{error.category_id[0]}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? id
              ? "Updating..."
              : "Adding..."
            : id
            ? "Update Brand"
            : "Add Brand"}
        </button>

        {success && (
          <p style={{ color: "green", marginTop: "10px" }}>
            {id ? "Brand updated successfully!" : "Brand added successfully!"}
          </p>
        )}
      </form>
    </div>
  );
}

export default BrandForm;
