import "../authPage.scss";
import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { AuthContext } from "../../context/AuthContext";

function Login() {
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const {updateUser, notice} = useContext(AuthContext);

    const navigate = useNavigate();
    const location = useLocation();
    // Where to go afterwards: the page that asked you to sign in, or home.
    const from = location.state?.from || "/";
    const registered = location.state?.registered;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        const formData = new FormData(e.target);

        const username = formData.get("username");
        const password = formData.get("password");

        try {
            const res = await apiRequest.post("/auth/login", {
                username,
                password,
            });

            updateUser(res.data);

            navigate(from, { replace: true });
        } catch (err) {
            setError(errorMessage(err, "Couldn't sign you in. Please try again."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="authPage login">
            <div className="formContainer">
                <form onSubmit={handleSubmit}>
                    <div className="heading">
                        <h1>Welcome back</h1>
                        <p>Sign in to save homes and message their owners.</p>
                    </div>
                    {registered && <p className="notice" role="status">Your account is ready. Sign in to continue.</p>}
                    {!registered && notice && <p className="notice" role="status">{notice}</p>}
                    <div className="field">
                        <label htmlFor="username">Username</label>
                        <input id="username" name="username" required minLength={3} maxLength={20} type="text" autoComplete="username" />
                    </div>
                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <input id="password" name="password" required type="password" autoComplete="current-password" />
                    </div>
                    <button disabled={isLoading}>{isLoading ? "Signing in..." : "Sign in"}</button>
                    {error && <p className="error" role="alert">{error}</p>}
                    <p className="switch">
                        {"Don't"} have an account? <Link to="/register">Sign up</Link>
                    </p>
                </form>
            </div>
            <div className="imgContainer">
                <img src="/hero.jpg" alt="" />
            </div>
        </div>
    )
}

export default Login;
