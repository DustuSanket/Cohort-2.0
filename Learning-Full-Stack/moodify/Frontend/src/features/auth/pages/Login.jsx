import "../styles/login.scss";
import { Link, useNavigate } from "react-router";
import { useAuth } from "./../hooks/useAuth";
import { useState } from "react";

const Login = () => {
  const { loading, loginHandler } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (loading) {
    return <h1>Loading...</h1>;
  }

  async function submitHandler(e) {
    e.preventDefault();
    await loginHandler({ email, password });
    navigate("/");
  }
  return (
    <main className="login-page">
      <div className="form-container">
        <form onSubmit={submitHandler}>
          <h1>Login</h1>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            name="email"
            placeholder="Enter your email..."
            required
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            name="password"
            placeholder="Enter a password..."
            required
          />
          <button className="button">Login</button>
        </form>
        <p>
          Don't have an account?{" "}
          <Link className="nav-to" to="/register">
            Register now
          </Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
