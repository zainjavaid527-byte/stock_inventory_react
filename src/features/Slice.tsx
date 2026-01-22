import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

/* ---------- TYPES ---------- */
export interface BrandType {
  id: number;
  name: string;
  category_id: string;
  category?: {
    id: number;
    name: string;
  };
}

interface BrandState {
  loading: boolean;
  success: boolean;
  error: null | string | Record<string, string[]>;
  data: BrandType[];
}

interface BrandPayload {
  id?: number;
  name: string;
  category_id: string;
}

/* ---------- INITIAL STATE ---------- */
const initialState: BrandState = {
  loading: false,
  success: false,
  error: null,
  data: [],
};

/* ---------- ADD ---------- */
export const insertBrand = createAsyncThunk(
  "brand/insert",
  async (data: BrandPayload, { rejectWithValue }) => {
    try {
      const res = await api.post("/sub_categories/store", data);
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 422) {
        return rejectWithValue(err.response.data.errors);
      }
      return rejectWithValue(err.message);
    }
  }
);

/* ---------- GET ---------- */
export const getBrand = createAsyncThunk(
  "brand/get",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/sub_categories/show");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

/* ---------- UPDATE ---------- */
export const updateBrand = createAsyncThunk(
  "brand/update",
  async (data: BrandPayload, { rejectWithValue }) => {
    try {
      if (!data.id) throw new Error("ID required");
      const res = await api.post(`/sub_categories/update/${data.id}`, {
        name: data.name,
        category_id: data.category_id,
      });
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 422) {
        return rejectWithValue(err.response.data.errors);
      }
      return rejectWithValue(err.message);
    }
  }
);


// --- Delete Brand ---
export const deleteBrand = createAsyncThunk<
  number, // return deleted category id
  number, // payload is category id
  { rejectValue: any }
>(
  "brand/deleteBrand",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/sub_categories/delete/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error deleting category");
    }
  }
);

/* ---------- SLICE ---------- */
const brandSlice = createSlice({
  name: "brand",
  initialState,
  reducers: {
    resetBrand: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* ADD */
      .addCase(insertBrand.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(insertBrand.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(insertBrand.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      })

      /* GET */
      .addCase(getBrand.pending, (state) => {
        state.loading = true;
      })
      .addCase(getBrand.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getBrand.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      })

      /* UPDATE */
      .addCase(updateBrand.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateBrand.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const index = state.data.findIndex(
          (b) => b.id === action.payload.id
        );
        if (index !== -1) state.data[index] = action.payload;
      })
      .addCase(updateBrand.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });

           // --- DELETE ---
              builder.addCase(deleteBrand.pending, (state) => {
              state.loading = true;
              state.error = null;
              });
      
              builder.addCase(deleteBrand.fulfilled, (state, action) => {
              state.loading = false;
              state.data = state.data.filter(c => c.id !== action.payload);
              });
      
              builder.addCase(deleteBrand.rejected, (state, action) => {
              state.loading = false;
              state.error = action.payload || "Error deleting category";
              });
  },
});

export const { resetBrand } = brandSlice.actions;
export default brandSlice.reducer;
