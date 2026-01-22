import { Link, useNavigate } from "react-router-dom";
import "../style/CategoryTable.css";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCategory, deleteCategory } from "../features/Slice2";
import { AppDispatch, RootState } from "../store/store";

function CategoryTable() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, data, error } = useSelector((state: RootState) => state.crud1);

  useEffect(() => {
    dispatch(getCategory());
  }, [dispatch]);

  const handleUpdate = (id: number) => {
    navigate(`/categoryform/${id}`);
  };


  const handleDelete = (id: number) => {
  if (window.confirm("Are you sure you want to delete this category?")) {
    dispatch(deleteCategory(id));
  }
  };

  return (
    <div className="table-container1">
      <h1>Categories</h1>

      {loading && <p>Loading...</p>}

      {error && (
        <p className="error">
          {typeof error === "string"
            ? error
            : typeof error === "object"
            ? Object.values(error).flat().join(", ")
            : ""}
        </p>
      )}

      <div className="table-container2">
        <Link to="/categoryform">Add New Category</Link>
      </div>

      <table className="brand-table1">
        <thead>
          <tr>
            <th>Id</th>
            <th>Name</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((category) => (
              <tr key={category.id}>
                <td>{category.id}</td>
                <td>{category.name}</td>
                <td>
                  <button onClick={() => handleUpdate(category.id)}>Update</button>
                  <button onClick={() => handleDelete(category.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3}>No Data Available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CategoryTable;
