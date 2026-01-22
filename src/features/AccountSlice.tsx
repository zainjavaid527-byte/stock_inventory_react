import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

export interface Account {
    id: number;
    name: string;
    account_type: string;
}

interface AccountState {
    data: Account[];
    loading: boolean;
    error: string | null;
}

const initialState: AccountState = {
    data: [],
    loading: false,
    error: null,
};

// GET Accounts (type optional)
export const getAccounts = createAsyncThunk<
    Account[],
    string | undefined,
    { rejectValue: string }
>("account/getAccounts", async (type, { rejectWithValue }) => {
    try {
        const url = type ? `/accounts/show/${type}` : `/accounts/show`;
        const res = await api.get(url);
        return res.data;
    } catch {
        return rejectWithValue("Failed to load accounts");
    }
});

const accountSlice = createSlice({
    name: "account",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getAccounts.pending, (state) => {
                state.loading = true;
            })
            .addCase(getAccounts.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(getAccounts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? "Error";
            });
    },
});

export default accountSlice.reducer;
