import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

interface Customer {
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

interface CustomerState {
    loading: boolean;
    success: boolean;
    error: any;        // << ERROR OBJECT HERE
    data: Customer[];
}

const initialState: CustomerState = {
    loading: false,
    success: false,
    error: null,
    data: [],
};

    // --- Insert Customer ---
    export const insertCustomer = createAsyncThunk(
        "Customer/insertCustomer",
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

    // --- Get Customer ---
    export const getCustomer = createAsyncThunk<Customer[], void, { rejectValue: any }>(
        "Customer/getCustomer",
        async (_, { rejectWithValue }) => {
            try {
                const res = await api.get("/accounts/show/customer");
                return res.data as Customer[];
            } catch (err: any) {
                return rejectWithValue(err.response?.data || "Error fetching Customers");
            }
        }
    );

    // --- Update Supplier ---
    export const updateCustomer = createAsyncThunk<
    Customer, // Return type
    { id: number; name: string; cperson: string; contact: string; address: string; reference_no: string; opening_balance?: number | null; paid_recived?: "0" | "1" | null; account_type: string }, // Payload type
    { rejectValue: any }
    >(
    "Customer/updateCustomer",
    async (data, { rejectWithValue }) => {
        try {
        const res = await api.post(`/accounts/update/${data.id}`, data);
        return res.data as Customer;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error updating Customer");
        }
    }
    );

    // --- Delete Customer ---
    export const deleteCustomer = createAsyncThunk<
    number, // return type: deleted Customer id
    number, // payload type: Customer id
    { rejectValue: any }
    >(
    "Customer/deleteCustomer",
    async (id, { rejectWithValue }) => {
        try {
        await api.delete(`/accounts/delete/${id}`);
        return id;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error deleting Customer");
        }
    }
    );


const CustomerSlice = createSlice({
    name: "customer",
    initialState,
    reducers: {
        resetCustomer: (state) => {
            state.loading = false;
            state.success = false;
            state.error = null;
        },
        resetCustomersData: (state) => {
            state.data = [];
        }
    },
    extraReducers: (builder) => {

        // ---------------- INSERT Customer ----------------
        builder.addCase(insertCustomer.pending, (state) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        });

        builder.addCase(insertCustomer.fulfilled, (state) => {
            state.loading = false;
            state.success = true;
        });

        builder.addCase(insertCustomer.rejected, (state, action) => {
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

            state.error = { general: "Error inserting Customer" };
        });



        // ---------------- GET CustomerS ----------------
        builder.addCase(getCustomer.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(getCustomer.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });

        builder.addCase(getCustomer.rejected, (state, action) => {
            state.loading = false;

            const payload = action.payload as any;

            if (payload?.message) {
                state.error = { general: payload.message };
            } else if (typeof payload === "string") {
                state.error = { general: payload };
            } else {
                state.error = { general: "Error fetching Customers" };
            }
        });


            // --- UPDATE Customer ---
        builder.addCase(updateCustomer.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });
        builder.addCase(updateCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Update the Customer in state.data
        const index = state.data.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.data[index] = action.payload;
        });
        builder.addCase(updateCustomer.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error updating Customer" };
        });


        // --- DELETE Customer ---
        builder.addCase(deleteCustomer.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });

        builder.addCase(deleteCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Remove Customer from state.data
        state.data = state.data.filter((s) => s.id !== action.payload);
        });

        builder.addCase(deleteCustomer.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error deleting Customer" };
        });

    },
});

export const { resetCustomer, resetCustomersData } = CustomerSlice.actions;
export default CustomerSlice.reducer;
