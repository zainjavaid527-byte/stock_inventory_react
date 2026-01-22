import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";

/* =========================
   Backend Based Interfaces
========================= */

export interface SaleItem {
  id: number;
  item_id?: number;
  name: string;
  quantity: number;
  price: number;
  sale_price: number;
  type?: number;
}

export interface Stock {
  id: number;
  item_id: number;
  purchase_id: number;
  sale_id: number;
  quantity: number;
  unit: string;
  price?: string;
  sale_price?: string;
}

export interface Transaction {
  id: number;
  account_id: number;
  from_account: number;
  paid: string;
  received: string;
}

export interface Sale {
  id: number;
  so_code?: string;
  amount?: string;
  t_amount?: string;
  discount?: string;
  discount_perc?: string;
  tax?: string;
  tax_perc?: string;
  account_id?: number;
  from_account?: number;
  remarks?: string;
  status?: number;
  created_at?: string;
  updated_at?: string;

  items?: SaleItem[];
  stocks?: Stock[];
  transactions?: Transaction[];

  user?: {
    id: number;
    name: string;
  };

  supplier?: {
    id: number;
    name: string;
  };

  account_name?: string;
}

/* =========================
   State Interface
========================= */

export interface SaleState {
  loading: boolean;
  success: boolean;
  error: any | null;
  message: string | null;
  data: Sale[];
}

/* =========================
   Initial State
========================= */

const initialState: SaleState = {
  loading: false,
  success: false,
  error: null,
  message: null,
  data: [],
};

/* =========================
   Thunks
========================= */

export const getSale = createAsyncThunk<Sale[], void, { rejectValue: any }>(
  "sale/getSale",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/sale/show");
      // FIX: API returns array directly
      return res.data ?? [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error fetching sales");
    }
  }
);

export const insertSale = createAsyncThunk<
  { success: boolean; message: string; data: Sale },
  any,
  { rejectValue: any }
>("sale/insertSale", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/sale/create", payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Error creating sale");
  }
});

export const updateSale = createAsyncThunk<
  { success: boolean; message: string; data: Sale },
  any,
  { rejectValue: any }
>("sale/updateSale", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post(`/sale/update/${payload.id}`, payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Error updating sale");
  }
});

export const deleteSale = createAsyncThunk<number, number, { rejectValue: any }>(
  "sale/deleteSale",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/sale/delete/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error deleting sale");
    }
  }
);

/* =========================
   Slice
========================= */

const SaleSlice = createSlice({
  name: "sale",
  initialState,
  reducers: {
    resetSale: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.message = null;
    },
    resetSaleData: (state) => {
      state.data = [];
    },
  },
  extraReducers: (builder) => {
    // ---- GET ----
    builder.addCase(getSale.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(getSale.fulfilled, (state, action: PayloadAction<Sale[]>) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(getSale.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // ---- INSERT ----
    builder.addCase(insertSale.pending, (state) => {
      state.loading = true;
      state.success = false;
    });
    builder.addCase(insertSale.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload.message;
      state.data.unshift(action.payload.data);
    });
    builder.addCase(insertSale.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // ---- UPDATE ----
    builder.addCase(updateSale.pending, (state) => {
      state.loading = true;
      state.success = false;
    });
    builder.addCase(updateSale.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload.message;

      const index = state.data.findIndex((s) => s.id === action.payload.data.id);
      if (index !== -1) {
        state.data[index] = action.payload.data;
      }
    });
    builder.addCase(updateSale.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // ---- DELETE ----
    builder.addCase(deleteSale.fulfilled, (state, action) => {
      state.data = state.data.filter((s) => s.id !== action.payload);
    });
  },
});

export const { resetSale, resetSaleData } = SaleSlice.actions;
export default SaleSlice.reducer;
