import { Link, useNavigate } from "react-router-dom";
import "../style/BrandTable.css";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getBrand, deleteBrand } from "../features/Slice";
import { getCategory } from "../features/Slice2";
import { AppDispatch, RootState } from "../store/store";

interface Brand {
  id: number;
  name: string;
  category?: {
    id: number;
    name: string;
  };
}

function BrandTable() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, data, error } = useSelector(
    (state: RootState) => state.crud
  );

  useEffect(() => {
    dispatch(getBrand());
    dispatch(getCategory());
  }, [dispatch]);


    const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      dispatch(deleteBrand(id));
    }
    };


  return (
    <div className="table-container">
      <h1>Brands</h1>

      {loading && <p>Loading...</p>}

      {error && (
        <p className="error">
          {typeof error === "string"
            ? error
            : Object.values(error).flat().join(", ")}
        </p>
      )}

      <div className="table-container2">
        <Link to="/brandform">Add New Brand</Link>
      </div>

      <table className="brand-table">
        <thead>
          <tr>
            <th>Id</th>
            <th>Name</th>
            <th>Category</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            (data as Brand[]).map((brand) => (
              <tr key={brand.id}>
                <td>{brand.id}</td>
                <td>{brand.name}</td>
                <td>{brand.category?.name || "N/A"}</td>
                <td>
                  <button
                    onClick={() => navigate(`/brandform/${brand.id}`)}
                  >
                    Update
                  </button>
                                    <button
                    onClick={() => handleDelete(brand.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No Data Available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default BrandTable;
