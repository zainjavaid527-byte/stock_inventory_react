import React, { useState, FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../features/Slice8";
import { AppDispatch, RootState } from "../store/store";
import "../style/Login.css";

const Login: React.FC = () => {
    const dispatch: AppDispatch = useDispatch();
    const navigate = useNavigate();

    const { loading, error, validationErrors } = useSelector(
        (state: RootState) => state.auth
    );

    const [email, setName] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        dispatch(loginUser({ email, password }))
            .unwrap()
            .then((user) => {
                // login ke baad dashboard navigate
                navigate("/dashboard");
            })
            .catch(() => {
                // error state Redux me handle ho rahi
            });
    };

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit}>
                <h1>Login Form</h1>

                <input
                    type="text"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setName(e.target.value)}
                />
                {validationErrors?.name && <p className="error">{validationErrors.name}</p>}

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                {validationErrors?.password && (
                    <p className="error">{validationErrors.password}</p>
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

                {error && <p className="error">{error}</p>}
            </form>
        </div>
    );
};

export default Login;
