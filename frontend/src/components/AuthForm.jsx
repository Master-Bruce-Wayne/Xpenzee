import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { LuArrowRight, LuEye, LuEyeOff } from "react-icons/lu";
import { Brand, Engraving, ThemeButton } from "./Shared";
import api, { getApiErrorMessage } from "../api/client";
import { setUser } from "../redux/userSlice";

function Password({ label, field, error, signup }) {
  const [visible, setVisible] = useState(false);
  return <div>
    <label htmlFor={field.name}>{label}</label>
    <div className="password">
      <input {...field} id={field.name} type={visible ? "text" : "password"}
        autoComplete={signup ? "new-password" : "current-password"}
        placeholder={signup ? "At least 6 characters" : "Enter your password"} />
      <button type="button" className="icon" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
        onClick={() => setVisible(!visible)}>{visible ? <LuEyeOff /> : <LuEye />}</button>
    </div>
    {error && <p role="alert">{error.message}</p>}
  </div>;
}

export default function AuthForm({ signup = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { register, getValues, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm();
  async function submit({ fullName, email, password }) {
    try {
      const { data } = await api.post(signup ? "/auth/signup" : "/auth/login", { fullName, email, password });
      dispatch(setUser(data.user));
      navigate("/", { replace: true });
    } catch (err) {
      setError("root", { message: getApiErrorMessage(err, "Couldn’t reach the server. Try again or explore the demo.") });
    }
  }

  return <main className="auth">
    <div className="auth-art">
      <Brand />
      <p>Know where your<br />money goes.</p>
      <Engraving />
    </div>
    <section className="auth-content">
      <ThemeButton />
      <form noValidate onSubmit={handleSubmit(submit)} className="form">
        <h1>{signup ? "Create account" : "Welcome back"}</h1>
        <p>{signup ? "Already have an account? " : "New to Xpenzee? "}
          <Link to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create account"}</Link>
        </p>
        {signup && <div>
          <label>Full name<input autoComplete="name" maxLength={80} placeholder="Your name"
            {...register("fullName", { validate: (v) => Boolean(v.trim()) || "Enter your name." })} /></label>
          {errors.fullName && <p role="alert">{errors.fullName.message}</p>}
        </div>}
        <div>
          <label>Email<input type="email" autoComplete="email" placeholder="you@example.com"
            {...register("email", { required: "Enter your email.", pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address." } })} /></label>
          {errors.email && <p role="alert">{errors.email.message}</p>}
        </div>
        <Password label="Password" field={register("password", { required: "Enter your password.",
          minLength: { value: 6, message: "Use at least 6 characters." } })} error={errors.password} signup={signup} />
        {signup && <Password label="Confirm password" signup error={errors.confirm}
          field={register("confirm", { validate: (v) => v === getValues("password") || "Passwords don’t match." })} />}
        {errors.root && <p role="alert">{errors.root.message}</p>}
        <button className="btn primary" disabled={isSubmitting}>
          {isSubmitting ? "Please wait…" : signup ? "Create account" : "Sign in"}<LuArrowRight />
        </button>
        <a className="btn" href="/demo/">Explore demo</a>
      </form>
    </section>
  </main>;
}
