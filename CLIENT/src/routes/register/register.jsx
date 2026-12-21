import "../authPage.scss";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import apiRequest, { errorMessage } from "../../lib/apiRequest";

function Register() {
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("")

        const formData = new FormData(e.target);

        const username = formData.get("username");
        const email = formData.get("email");
        const password = formData.get("password");

        try {
            await apiRequest.post("/auth/register", {
                username,
                email,
                password,
            });

            navigate("/login", { state: { registered: true } });
        } catch (err) {
            setError(errorMessage(err, "Couldn't create your account. Please try again."));
        } finally {
            setIsLoading(false);
        }
    };

    // The same rules as the API's (API/lib/validate.js), checked here first.
    return (
        <div className="authPage register">
        <div className="formContainer">
            <form onSubmit={handleSubmit}>
            <div className="heading">
                <h1>Create an account</h1>
                <p>Save homes, message owners and list your own place.</p>
            </div>
            <div className="field">
                <label htmlFor="username">Username</label>
                <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    minLength={3}
                    maxLength={20}
                    pattern="[A-Za-z0-9._\-]+"
                    title="3 to 20 letters, numbers, dots, dashes or underscores"
                    autoComplete="username"
                />
            </div>
            <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required maxLength={254} autoComplete="email" />
            </div>
            <div className="field">
                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    aria-describedby="password-hint"
                />
                <small id="password-hint">At least 8 characters.</small>
            </div>
            <button disabled={isLoading}>{isLoading ? "Creating your account..." : "Create account"}</button>
            {error && <p className="error" role="alert">{error}</p>}
            <p className="switch">
                Already have an account? <Link to="/login">Sign in</Link>
            </p>
            </form>
        </div>
        <div className="imgContainer">
            <img src="/hero.jpg" alt="" />
        </div>
        </div>
    );
}

export default Register;
