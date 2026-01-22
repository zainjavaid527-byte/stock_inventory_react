// src/features/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api"; // axios instance

// User type
interface User {
    id: number;
    name: string;
    email: string;
}

// Auth slice state
interface AuthState {
    user: User | null;
    loading: boolean;
    error: string | null;
    validationErrors: Record<string, string> | null;
}

const initialState: AuthState = {
    user: null,
    loading: false,
    error: null,
    validationErrors: null,
};

// Async thunk for login
export const loginUser = createAsyncThunk<
    { user: User; token: string },
    { email: string; password: string },
    { rejectValue: { message: string; validationErrors?: Record<string, string> } }
>(
    "auth/loginUser",
    async (payload, { rejectWithValue }) => {
        try {
            const res = await api.post("/login", payload);

            return {
                user: res.data.user,
                token: res.data.access_token, // ✅ FIXED
            };
        } catch (err: any) {
            if (err.response?.status === 422) {
                const errors = Object.fromEntries(
                    Object.entries(err.response.data.errors).map(([key, val]) => [
                        key,
                        (val as string[])[0],
                    ])
                );

                return rejectWithValue({
                    message: "Validation error",
                    validationErrors: errors,
                });
            }

            return rejectWithValue({
                message: err.response?.data?.message || "Login failed",
            });
        }
    }
);


const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout(state) {
            state.user = null;
            state.error = null;
            state.validationErrors = null;
            localStorage.removeItem("auth_token"); // logout remove token
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.validationErrors = null;
            })
            .addCase(
                loginUser.fulfilled,
                (state, action: PayloadAction<{ user: User; token: string }>) => {
                    state.loading = false;
                    state.user = action.payload.user;
                    state.error = null;
                    state.validationErrors = null;

                    // ✅ Save token to localStorage
                    console.log(action.payload.token);
                    localStorage.setItem("auth_token", action.payload.token);
                }
            )
            .addCase(
                loginUser.rejected,
                (
                    state,
                    action: PayloadAction<
                        { message: string; validationErrors?: Record<string, string> } | undefined
                    >
                ) => {
                    state.loading = false;
                    state.error = action.payload?.message || "Login failed";
                    state.validationErrors = action.payload?.validationErrors || null;
                    state.user = null;
                }
            );
    },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
