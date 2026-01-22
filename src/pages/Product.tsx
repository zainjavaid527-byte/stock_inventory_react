import "../style/Product.css";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { insertProduct, updateProduct } from "../features/Slice3";
import { getBrand } from "../features/Slice";
import { getCategory } from "../features/Slice2";
import { getSuppliers } from "../features/Slice4";
import { AppDispatch, RootState } from "../store/store";
import { useNavigate, useParams } from "react-router-dom";

function Product() {
  const dispatch: AppDispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const { loading, success, error, data } = useSelector(
    (state: RootState) => state.crud2
  );
  const { data: brands } = useSelector((state: RootState) => state.crud);
  const { data: categories } = useSelector((state: RootState) => state.crud1);
  const { data: suppliers } = useSelector((state: RootState) => state.crud3);

  const [account_id, setAccount] = useState<number | "">("");
  const [category_id, setCid] = useState<number | "">("");
  const [brand_id, setBid] = useState<number | "">("");
  const [filteredBrands, setFilteredBrands] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [cost, setCost] = useState<number | "">("");
  const [sale_price, setSalePrice] = useState<number | "">("");
  const [available_stock, setAvailableStock] = useState<number | "">("");
  const [threshold_qty, setThresholdQty] = useState<number | "">("");
  const [status, setStatus] = useState(true);

  useEffect(() => {
    dispatch(getBrand());
    dispatch(getCategory());
    dispatch(getSuppliers());
  }, [dispatch]);

  // ✅ Prefill for Update
  useEffect(() => {
    if (id && data.length > 0) {
      const product = data.find((p) => p.id === Number(id));
      if (product) {
        setAccount(product.account_id);
        setCid(product.category_id);
        setBid(product.subcategory_id);
        setName(product.name);
        setCost(product.cost);
        setSalePrice(product.sale_price || "");
        setAvailableStock(product.available_stock || "");
        setThresholdQty(product.threshold_qty || "");
        setStatus(product.status);

        const filtered = brands.filter(
          (b) => Number(b.category_id) === Number(product.category_id)
        );
        setFilteredBrands(filtered);
      }
    }
  }, [id, data, brands]);

  const submitProduct = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      id: id ? Number(id) : undefined,
      account_id: Number(account_id),
      category_id: Number(category_id),
      subcategory_id: Number(brand_id),
      name,
      cost: Number(cost),
      sale_price: sale_price === "" ? undefined : Number(sale_price),
      available_stock:
        available_stock === "" ? undefined : Number(available_stock),
      threshold_qty:
        threshold_qty === "" ? undefined : Number(threshold_qty),
      status,
    };

    if (id) {
      dispatch(updateProduct(payload))
        .unwrap()
        .then(() => navigate("/producttable"));
    } else {
      dispatch(insertProduct(payload))
        .unwrap()
        .then(() => navigate("/producttable"));
    }
  };

  return (
    <div className="brand-container2">
      <form onSubmit={submitProduct} className="brand-form2">
        <h1>{id ? "Update Product" : "Add Product"}</h1>

        {/* Supplier */}
        <select
          value={account_id}
          onChange={(e) =>
            setAccount(e.target.value === "" ? "" : Number(e.target.value))
          }
        >
          <option value="">Select Supplier</option>
          {suppliers?.map((sup) => (
            <option key={sup.id} value={sup.id}>
              {sup.name}
            </option>
          ))}
        </select>

        {/* Category */}
        <select
          value={category_id}
          onChange={(e) => {
            const catId = e.target.value === "" ? "" : Number(e.target.value);
            setCid(catId);
            setBid("");

            const filtered = brands.filter(
              (b) => Number(b.category_id) === Number(catId)
            );
            setFilteredBrands(filtered);
          }}
        >
          <option value="">Select Category</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Brand */}
        <select
          value={brand_id}
          onChange={(e) =>
            setBid(e.target.value === "" ? "" : Number(e.target.value))
          }
        >
          <option value="">Select Brand</option>
          {filteredBrands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Item Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Purchase Price"
          value={cost}
          onChange={(e) =>
            setCost(e.target.value === "" ? "" : Number(e.target.value))
          }
        />

        <input
          type="number"
          placeholder="Sale Price"
          value={sale_price}
          onChange={(e) =>
            setSalePrice(e.target.value === "" ? "" : Number(e.target.value))
          }
        />

        <input
          type="number"
          placeholder="Available Stock"
          value={available_stock}
          onChange={(e) =>
            setAvailableStock(
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
        />

        <input
          type="number"
          placeholder="Threshold Qty"
          value={threshold_qty}
          onChange={(e) =>
            setThresholdQty(
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
        />

        <select
          value={status ? 1 : 0}
          onChange={(e) => setStatus(Number(e.target.value) === 1)}
        >
          <option value={1}>Active</option>
          <option value={0}>Inactive</option>
        </select>

        <button type="submit">
          {loading ? (id ? "Updating..." : "Adding...") : id ? "Update" : "Add"}
        </button>

        {error && <p className="error-text">{JSON.stringify(error)}</p>}
        {success && (
          <p className="success-msg">
            {id ? "Product Updated!" : "Product Added!"}
          </p>
        )}
      </form>
    </div>
  );
}

export default Product;
