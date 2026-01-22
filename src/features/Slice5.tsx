import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";

// ==============================
// TYPES
// ==============================
export interface CartItem {
  product: string;
  quantity: number;
  price: number;
  total: number;
}

export interface SaleDetail {
  id: number;
  sale_id: string;
  product: string;
  quntity: number; // backend spelling
  price: number;
  total: number;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  phone?: string;
  sale_type?: string;
  grand_total?: number;
  user_id?: number;

  sale?: {
    customer_name: string;
    phone?: string;
    sale_type?: string;
    grand_total?: number;
    user_id?: number;
  };
}

interface LaravelResponse {
  status?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: any;
}

interface SaleState {
  loading: boolean;
  success: boolean;
  error: string | null;
  message: string | null;
  saleHeader: any | null;
  data: SaleDetail[];
}

// ==============================
// INITIAL STATE
// ==============================
const initialState: SaleState = {
  loading: false,
  success: false,
  error: null,
  message: null,
  saleHeader: null,
  data: [],
};

// ==============================
// ASYNC THUNKS
// ==============================

// Insert sale header + details
export const saleSend = createAsyncThunk<
  LaravelResponse,
  {
    customer_name: string;
    phone: string;
    sale_type: string;
    cart: CartItem[];
    user_id: number;
  },
  { rejectValue: LaravelResponse }
>("sale/send", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/saleSend", payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Error inserting sale" });
  }
});

// Get sale details
export const getSale = createAsyncThunk<SaleDetail[], void, { rejectValue: LaravelResponse }>(
  "sale/getSale",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/saleDetailGet");
      const sales: SaleDetail[] = res.data?.data || []; // ✅ flat array with sale relation
      return sales;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Error fetching sale" });
    }
  }
);

// ==============================
// SLICE
// ==============================
const saleSlice = createSlice({
  name: "crud4",
  initialState,
  reducers: {
    resetSale: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.message = null;
      state.saleHeader = null;
    },
    resetSaleData: (state) => {
      state.data = [];
    },
  },
  extraReducers: (builder) => {
    // saleSend
    builder.addCase(saleSend.pending, (state) => {
      state.loading = true;
      state.success = false;
      state.error = null;
      state.message = null;
    });
    builder.addCase(saleSend.fulfilled, (state, action: PayloadAction<LaravelResponse>) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload?.message || "Sale added successfully";
      state.error = null;
      state.saleHeader = action.payload?.data || null;
    });
    builder.addCase(saleSend.rejected, (state, action) => {
      state.loading = false;
      state.success = false;
      const payload: any = action.payload;
      if (payload?.errors) {
        const firstKey = Object.keys(payload.errors)[0];
        state.error = payload.errors[firstKey][0];
        return;
      }
      if (payload?.message) {
        state.error = payload.message;
        return;
      }
      state.error = "Error inserting sale";
    });

    // getSale
    builder.addCase(getSale.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getSale.fulfilled, (state, action: PayloadAction<SaleDetail[]>) => {
      state.loading = false;
      state.data = action.payload;

    });
    builder.addCase(getSale.rejected, (state, action) => {
      state.loading = false;
      const payload: any = action.payload;
      state.error = payload?.message || "Error fetching sale";
    });
  },
});

// ==============================
// EXPORT
// ==============================
export const { resetSale, resetSaleData } = saleSlice.actions;
export default saleSlice.reducer;
