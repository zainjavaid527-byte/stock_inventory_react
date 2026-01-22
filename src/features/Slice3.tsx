import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";

export interface ProductErrors {
  account_id?: string[];
  category_id?: string[];
  subcategory_id?: string[];
  name?: string[];
  description?: string[];
  note?: string[];
  cost?: string[];
  sale_price?: string[];
  available_stock?: string[];
  threshold_qty?: string[];
  status?: string[];
  unknown?: string[];
}

interface ProductPayload {
  id?: number;
  account_id: number;
  category_id: number;
  subcategory_id: number;
  name: string;
  description?: string;
  note?: string;
  cost: number;
  sale_price?: number;
  available_stock?: number;
  threshold_qty?: number;
  status: boolean;
}

interface ProductState {
  loading: boolean;
  success: boolean;
  error: ProductErrors | null;
  data: ProductPayload[];
}

const initialState: ProductState = {
  loading: false,
  success: false,
  error: null,
  data: [],
};

// --- Insert Product ---
export const insertProduct = createAsyncThunk<
  any,             // return type, agar response ka type pata nahi to any
  ProductPayload,  // payload ka type
  { rejectValue: any }  // optional
>(
  "product/insert",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post("/items/store", payload);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);


// --- Update Product ---
export const updateProduct = createAsyncThunk(
  "product/updateProduct",
  async (data: ProductPayload, { rejectWithValue }) => {
    try {
      if (!data.id) throw new Error("ID required for update");
      const res = await api.post(`/items/update/${data.id}`, data);
      return res.data;
    } catch (err: any) {
      if (err.response && err.response.status === 422) {
        return rejectWithValue(err.response.data.errors);
      }
      return rejectWithValue({ unknown: [err.message || "Error occurred"] });
    }
  }
);

// --- Get Products ---
export const getProduct = createAsyncThunk<ProductPayload[]>(
  "product/getProduct",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/items/show");
      return res.data;
    } catch (err: any) {
      return rejectWithValue({ unknown: [err.message || "Error occurred"] });
    }
  }
);

// --- Delete Product ---
export const deleteProduct = createAsyncThunk<
  number, // return deleted Product id
  number, // payload is Product id
  { rejectValue: any }
>(
  "product/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/items/delete/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error deleting product");
    }
  }
);


const productSlice = createSlice({
  name: "crud2",
  initialState,
  reducers: {
    resetProduct: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Insert
    builder.addCase(insertProduct.pending, (state) => {
      state.loading = true;
      state.success = false;
      state.error = null;
    });
    builder.addCase(insertProduct.fulfilled, (state) => {
      state.loading = false;
      state.success = true;
      state.error = null;
    });
    builder.addCase(insertProduct.rejected, (state, action: any) => {
      state.loading = false;
      state.success = false;
      state.error = action.payload ?? { unknown: ["Error occurred"] };
    });

    // Update
    builder.addCase(updateProduct.pending, (state) => {
      state.loading = true;
      state.success = false;
      state.error = null;
    });
    builder.addCase(updateProduct.fulfilled, (state, action: any) => {
      state.loading = false;
      state.success = true;
      state.error = null;
      const index = state.data.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) state.data[index] = action.payload;
    });
    builder.addCase(updateProduct.rejected, (state, action: any) => {
      state.loading = false;
      state.success = false;
      state.error = action.payload ?? { unknown: ["Error occurred"] };
    });

    // Get
    builder.addCase(getProduct.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getProduct.fulfilled, (state, action: PayloadAction<ProductPayload[]>) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(getProduct.rejected, (state, action: any) => {
      state.loading = false;
      state.error = action.payload ?? { unknown: ["Error occurred"] };
    });

    
                // --- DELETE ---
            builder.addCase(deleteProduct.pending, (state) => {
            state.loading = true;
            state.error = null;
            });
    
            builder.addCase(deleteProduct.fulfilled, (state, action) => {
            state.loading = false;
            state.data = state.data.filter(c => c.id !== action.payload);
            });
    
            builder.addCase(deleteProduct.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || "Error deleting category";
            });
  },
});

export const { resetProduct } = productSlice.actions;
export default productSlice.reducer;
