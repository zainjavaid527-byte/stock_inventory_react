import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";

export interface LedgerTransaction {
  id: number;
  type: string;
  total: number;
  paid: number;
  received: number;
  note: string | null;
}

export interface LedgerResponse {
  transactions: LedgerTransaction[];
  balance: number | string;
}

interface LedgerState {
  data: LedgerResponse | null;
  loading: boolean;
  error: string | null;
  createLoading: boolean;
  createError: string | null;
}

const initialState: LedgerState = {
  data: null,
  loading: false,
  error: null,
  createLoading: false,
  createError: null,
};

// Fetch Ledger Balance
export const getLedgerBalance = createAsyncThunk<
  LedgerResponse,
  number,
  { rejectValue: string }
>("ledger/getLedgerBalance", async (account_id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/ledgers/balance/${account_id}`);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Ledger balance fetch failed"
    );
  }
});

// Create Ledger Transaction
export const createLedgerTransaction = createAsyncThunk<
  void,
  {
    amount: number;
    paid_recived: "0" | "1";
    account_id: number;
    from_account: number;
    note?: string;
  },
  { rejectValue: string }
>("ledger/createLedgerTransaction", async (data, { rejectWithValue }) => {
  try {
    await api.post("/ledgers/create", data);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to create transaction"
    );
  }
});

const ledgerSlice = createSlice({
  name: "ledger",
  initialState,
  reducers: {
    clearLedger(state) {
      state.data = null;
      state.error = null;
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLedgerBalance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLedgerBalance.fulfilled, (state, action: PayloadAction<LedgerResponse>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getLedgerBalance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      })
      .addCase(createLedgerTransaction.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createLedgerTransaction.fulfilled, (state) => {
        state.createLoading = false;
        state.createError = null;
        // No optimistic update here, frontend handles balance
      })
      .addCase(createLedgerTransaction.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload || "Failed to create transaction";
      });
  },
});

export const { clearLedger } = ledgerSlice.actions;
export default ledgerSlice.reducer;
