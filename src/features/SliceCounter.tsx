import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

interface Counter {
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

interface CounterState {
    loading: boolean;
    success: boolean;
    error: any;        // << ERROR OBJECT HERE
    data: Counter[];
}

const initialState: CounterState = {
    loading: false,
    success: false,
    error: null,
    data: [],
};

    // --- Insert Counter ---
    export const insertCounter = createAsyncThunk(
        "Counter/insertCounter",
        async (data: {id?: number; name: string; cperson: string; contact: string; address: string; reference_no: string; opening_balance?: number | null; paid_recived?: "0" | "1" | null; account_type: string;},
    { rejectWithValue }
    ) => {
            try {
                const res = await api.post("/accounts/store", data);
                return res.data;
            } catch (err: any) {
                return rejectWithValue(err.response?.data || "Error inserting supplier");
            }
        }
    );

    // --- Get Counter ---
    export const getCounter = createAsyncThunk<Counter[], void, { rejectValue: any }>(
        "Counter/getCounter",
        async (_, { rejectWithValue }) => {
            try {
                const res = await api.get("/accounts/show/counter");
                return res.data as Counter[];
            } catch (err: any) {
                return rejectWithValue(err.response?.data || "Error fetching Counters");
            }
        }
    );

    // --- Update Supplier ---
    export const updateCounter = createAsyncThunk<
    Counter, // Return type
    { id: number; name: string; cperson: string; contact: string; address: string; reference_no: string; opening_balance?: number | null; paid_recived?: "0" | "1" | null; account_type: string }, // Payload type
    { rejectValue: any }
    >(
    "Counter/updateCounter",
    async (data, { rejectWithValue }) => {
        try {
        const res = await api.post(`/accounts/update/${data.id}`, data);
        return res.data as Counter;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error updating Counter");
        }
    }
    );

    // --- Delete Counter ---
    export const deleteCounter = createAsyncThunk<
    number, // return type: deleted Counter id
    number, // payload type: Counter id
    { rejectValue: any }
    >(
    "Counter/deleteCounter",
    async (id, { rejectWithValue }) => {
        try {
        await api.delete(`/accounts/delete/${id}`);
        return id;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error deleting Counter");
        }
    }
    );


const CounterSlice = createSlice({
    name: "counter",
    initialState,
    reducers: {
        resetCounter: (state) => {
            state.loading = false;
            state.success = false;
            state.error = null;
        },
        resetCountersData: (state) => {
            state.data = [];
        }
    },
    extraReducers: (builder) => {

        // ---------------- INSERT Counter ----------------
        builder.addCase(insertCounter.pending, (state) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        });

        builder.addCase(insertCounter.fulfilled, (state) => {
            state.loading = false;
            state.success = true;
        });

        builder.addCase(insertCounter.rejected, (state, action) => {
            state.loading = false;
            const payload = action.payload as any;

            // Laravel Validation Error → ERROR OBJECT
            if (payload?.errors) {
                state.error = payload.errors;  // << YAHAN OBJECT STORE HO RHA
                return;
            }

            // Laravel Custom Message
            if (payload?.message) {
                state.error = { general: payload.message };
                return;
            }

            // String Error
            if (typeof payload === "string") {
                state.error = { general: payload };
                return;
            }

            state.error = { general: "Error inserting Counter" };
        });



        // ---------------- GET CounterS ----------------
        builder.addCase(getCounter.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(getCounter.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });

        builder.addCase(getCounter.rejected, (state, action) => {
            state.loading = false;

            const payload = action.payload as any;

            if (payload?.message) {
                state.error = { general: payload.message };
            } else if (typeof payload === "string") {
                state.error = { general: payload };
            } else {
                state.error = { general: "Error fetching Counters" };
            }
        });


            // --- UPDATE Counter ---
        builder.addCase(updateCounter.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });
        builder.addCase(updateCounter.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Update the Counter in state.data
        const index = state.data.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.data[index] = action.payload;
        });
        builder.addCase(updateCounter.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error updating Counter" };
        });


        // --- DELETE Counter ---
        builder.addCase(deleteCounter.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });

        builder.addCase(deleteCounter.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Remove Counter from state.data
        state.data = state.data.filter((s) => s.id !== action.payload);
        });

        builder.addCase(deleteCounter.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error deleting Counter" };
        });

    },
});

export const { resetCounter, resetCountersData } = CounterSlice.actions;
export default CounterSlice.reducer;
