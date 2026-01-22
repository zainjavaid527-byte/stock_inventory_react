import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";

/* =========================
   Interfaces (Backend Match)
========================= */

export interface StockItem {
  stock_id: number;
  item_id: number;
  item_name: string;
  category: string;
  sub_category: string;
  item_description: string;
  purchase_id: number;
  qty: number;
  unit: string;
  price: number;
  sale_price: number;
}

/* =========================
   State Interface
========================= */

export interface StockState {
  loading: boolean;
  error: any | null;
  data: StockItem[];
}

/* =========================
   Initial State
========================= */

const initialState: StockState = {
  loading: false,
  error: null,
  data: [],
};

/* =========================
   Thunk
========================= */

export const getStock = createAsyncThunk<
  StockItem[],
  void,
  { rejectValue: any }
>("stock/getStock", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/stock/items");

    // backend direct array return kar raha hai
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Stock fetch error");
  }
});

/* =========================
   Slice
========================= */

const StockSlice = createSlice({
  name: "stock",
  initialState,
  reducers: {
    resetStock: (state) => {
      state.loading = false;
      state.error = null;
    },
    resetStockData: (state) => {
      state.data = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getStock.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getStock.fulfilled,
        (state, action: PayloadAction<StockItem[]>) => {
          state.loading = false;
          state.data = action.payload;
        }
      )
      .addCase(getStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

/* =========================
   Exports
========================= */

export const { resetStock, resetStockData } = StockSlice.actions;
export default StockSlice.reducer;
