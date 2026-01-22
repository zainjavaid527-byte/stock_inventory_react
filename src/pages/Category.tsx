import "../style/Category.css";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { insertCategory, updateCategory, getCategory, resetCategory } from "../features/Slice2";
import { AppDispatch, RootState } from "../store/store";
import { useParams, useNavigate } from "react-router-dom";

interface CategoryType {
  id: number;
  name: string;
}

function Category() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const { loading, success, error, data } = useSelector((state: RootState) => state.crud1);

  const [name, setName] = useState<string>("");

  // --- Load categories if not already loaded
  useEffect(() => {
    if (data.length === 0) {
      dispatch(getCategory());
    }
  }, [dispatch, data.length]);

  // --- If id exists, prefill form for update
  useEffect(() => {
    if (id && data.length > 0) {
      const category = data.find((c: CategoryType) => c.id === Number(id));
      if (category) setName(category.name);
    }
  }, [id, data]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const categoryData = {
      id: id ? Number(id) : undefined,
      name,
    };

    if (id) {
      // --- Update existing category
      dispatch(updateCategory(categoryData))
        .unwrap()
        .then(() => {
          dispatch(resetCategory());
          navigate("/categorytable"); // back to list
        })
        .catch(() => {});
    } else {
      // --- Insert new category
      dispatch(insertCategory({ name }))
        .unwrap()
        .then(() => {
          dispatch(resetCategory());
          navigate("/categorytable"); // back to list
        })
        .catch(() => {});
    }
  };

  return (
    <div className="brand-container1">
      <form onSubmit={handleSubmit} className="brand-form1">
        <h1>{id ? "Update Category" : "Add Category"}</h1>

        <input
          type="text"
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Validation error */}
        {error && typeof error === "object" && error.name && (
          <p className="error-text">{error.name[0]}</p>
        )}

        <button type="submit">{loading ? (id ? "Updating..." : "Adding...") : id ? "Update" : "Add"}</button>

        {/* Success message */}
        {success && (
          <p style={{ color: "green", marginTop: "10px" }}>
            {id ? "Category updated successfully!" : "Category added successfully!"}
          </p>
        )}
      </form>
    </div>
  );
}

export default Category;
