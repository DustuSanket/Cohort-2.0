import "../styles/register.scss";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "./../hooks/useAuth";

const Register = () => {
  const { loading, registerHandler } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (loading) {
    return <h1>Loading...</h1>;
  }

  async function submitHandler(e) {
    e.preventDefault();
    await registerHandler({ name, email, password });
    navigate("/");
  }
  return (
    <main className="register-page">
      <div className="form-container">
        <form onSubmit={submitHandler}>
          <h1>Register</h1>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            type="text"
            name="name"
            placeholder="Enter your name.."
            required
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            name="email"
            placeholder="Enter your email.."
            required
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            name="password"
            placeholder="Enter a password.."
            required
          />
          <button className="button">Register</button>
        </form>
        <p>
          Already have an account?{" "}
          <Link className="nav-to" to="/login">
            Login now
          </Link>
        </p>
      </div>
    </main>
  );
};

export default Register;
