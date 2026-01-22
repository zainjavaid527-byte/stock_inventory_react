// File: src/features/Slice6.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";

// --- Purchase Interface ---
export interface Purchase {
  id: number;
  amount?: string;
  supplier_name?: string | null;
  quantity?: number;
  refund?: number;
  created_at?: string;
  user_name?: string | null;

    // ✅ Add these fields to match update payload
  from_account?: number;   // form_account
  account_id?: number;
  discount?: number;
  notes?: string;
  paid_amount?: number;
  items?: {
    item_id: number;
    name: string;
    quantity?: number;
    price?: number;
    sale_price?: number;
    type?: number;
  }[];
  
}

// --- State Interface ---
export interface PurchaseState {
  loading: boolean;
  success: boolean;
  error: any | null;
  message: string | null;
  data: Purchase[];
}

// --- Initial State ---
const initialState: PurchaseState = {
  loading: false,
  success: false,
  error: null,
  message: null,
  data: [],
};

// --- Thunk to fetch purchases ---
export const getPurchase = createAsyncThunk<Purchase[], void, { rejectValue: any }>(
  "purchase/getPurchases",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/purchase/show");
      return Array.isArray(res.data) ? res.data : [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error fetching purchases");
    }
  }
);

// --- Thunk to insert purchase ---
export const insertPurchase = createAsyncThunk<
  { message: string },
  {
    subtotal: number;
    price: number[];
    sale_price: number[];
    quantity: number[];
    item_id: number[];
    notes: string;
    tax: number;
    discount: number;
    account_id: number;
    from_account: number;
    paid_amount?: number;
  },
  { rejectValue: any }
>("purchase/insertPurchase", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/purchase/create", payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Error creating purchase" });
  }
});

// --- Thunk to update purchase ---

export const updatePurchase = createAsyncThunk<
  Purchase, // return type
  {
    id: number; // required for update
    subtotal?: number;
    price?: number[];
    sale_price?: number[];
    quantity?: number[];
    item_id?: number[];
    notes?: string;
    tax?: number;
    discount?: number;
    account_id?: number;
    from_account?: number;
    paid_amount?: number;
  },
  { rejectValue: any }
>(
  "purchase/updatePurchase",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post(`/purchase/update/${payload.id}`, payload);
      return res.data as Purchase;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error updating purchase");
    }
  }
);

    // --- Delete Supplier ---
    export const deletePurchase = createAsyncThunk<
    number, // return type: deleted supplier id
    number, // payload type: supplier id
    { rejectValue: any }
    >(
    "purchase/deletePurchase",
    async (id, { rejectWithValue }) => {
        try {
        await api.delete(`/purchase/delete/${id}`);
        return id;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error deleting purchase");
        }
    }
    );



// --- Slice ---
const PurchaseSlice = createSlice({
  name: "crud5",
  initialState,
  reducers: {
    resetPurchases: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.message = null;
    },
    resetPurchasesData: (state) => {
      state.data = [];
    },
  },
  extraReducers: (builder) => {
    // --- getPurchase ---
    builder.addCase(getPurchase.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getPurchase.fulfilled, (state, action: PayloadAction<Purchase[]>) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(getPurchase.rejected, (state, action) => {
      state.loading = false;
      const payload = action.payload as any;
      state.error =
        payload?.message || (typeof payload === "string" ? payload : "Error fetching purchases");
    });

    // --- insertPurchase ---
    builder.addCase(insertPurchase.pending, (state) => {
      state.loading = true;
      state.success = false;
      state.error = null;
      state.message = null;
    });
    builder.addCase(insertPurchase.fulfilled, (state, action: PayloadAction<{ message: string }>) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload?.message || "Purchase added successfully";
      state.error = null;
    });
    builder.addCase(insertPurchase.rejected, (state, action) => {
      state.loading = false;
      state.success = false;
      const payload = action.payload as any;
      state.error = payload?.message || action.error.message || "Error inserting purchase";
      state.message = null;
    });

      // --- updatePurchase ---
builder.addCase(updatePurchase.pending, (state) => {
  state.loading = true;
  state.success = false;
  state.error = null;
  state.message = null;
});

builder.addCase(updatePurchase.fulfilled, (state, action) => {
  state.loading = false;
  state.success = true;
  state.error = null;

  // agar backend sirf Purchase object return karta hai aur message nahi
  state.message = "Purchase updated successfully"; // ✅ default message

  // Optionally update state.data array
  if (state.data && action.payload?.id) {
    const index = state.data.findIndex((p: any) => p.id === action.payload.id);
    if (index !== -1) {
      state.data[index] = action.payload;
    }
  }
});


builder.addCase(updatePurchase.rejected, (state, action) => {
  state.loading = false;
  state.success = false;
  const payload = action.payload as any;
  state.error = payload?.message || action.error.message || "Error updating purchase";
  state.message = null;
});

        // --- DELETE SUPPLIER ---
        builder.addCase(deletePurchase.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });

        builder.addCase(deletePurchase.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Remove supplier from state.data
        state.data = state.data.filter((s) => s.id !== action.payload);
        });

        builder.addCase(deletePurchase.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error deleting supplier" };
        });


  },
});

export const { resetPurchases, resetPurchasesData } = PurchaseSlice.actions;
export default PurchaseSlice.reducer;
