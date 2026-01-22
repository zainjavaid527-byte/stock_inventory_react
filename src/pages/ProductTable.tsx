import { Link, useNavigate } from "react-router-dom";
import "../style/ProductTable.css";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProduct, deleteProduct } from "../features/Slice3";
import { AppDispatch, RootState } from "../store/store";



function ProductTable() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, data, error } = useSelector(
    (state: RootState) => state.crud2
  );

  useEffect(() => {
    dispatch(getProduct());
  }, [dispatch]);

      const handleDelete = (id: number) => {
      if (window.confirm("Are you sure you want to delete this product?")) {
        dispatch(deleteProduct(id));
      }
      };

  return (
    <div className="table-container2">
      <h1>Products List</h1>

      <div className="table-container2">
        <Link to="/productform">Add New Product</Link>
      </div>

      <table className="brand-table2">
        <thead>
          <tr>
            <th>Id</th>
            <th>Item</th>
            <th>Price</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            data.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.cost}</td>
                <td>{product.status ? "Active" : "Inactive"}</td>
                <td>
                  <button
                    onClick={() => navigate(`/productform/${product.id}`)}
                  >
                    Update
                  </button>

                  <button
                      onClick={() => product.id && handleDelete(product.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5}>No Data Available</td>
            </tr>
          )}
        </tbody>
      </table>

      {loading && <p>Loading...</p>}
      {error && <p>{JSON.stringify(error)}</p>}
    </div>
  );
}

export default ProductTable;
