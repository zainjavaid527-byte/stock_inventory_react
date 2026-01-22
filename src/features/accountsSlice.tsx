import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

export interface AccountShow {
  id?: number;
  name: string;
  cperson: string;
  contact: string;
  address: string;
  reference_no: string;
  opening_balance?: number;
  paid_recived?: "0" | "1";
  account_type: string;
  created_at: string;
  updated_at: string;
}

interface AccountState {
  data: AccountShow[];
  loading: boolean;
  error: any;
}

const initialState: AccountState = {
  data: [],
  loading: false,
  error: null,
};

// --- Get Accounts ---
export const getAccountShow = createAsyncThunk<AccountShow[], void, { rejectValue: any }>(
  "accounts/getAccountShow",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/accounts/show");
      return res.data as AccountShow[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error fetching accounts");
    }
  }
);

const accountsSlice = createSlice({
  name: "accounts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAccountShow.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAccountShow.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getAccountShow.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error fetching accounts";
      });
  },
});

export default accountsSlice.reducer;
