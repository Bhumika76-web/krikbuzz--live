import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
    Mail,
    Lock,
    User,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import { getErrorMessage } from "../../services/api";

const inputClass =
    "w-full bg-panel border border-border rounded-xl py-3.5 pl-11 pr-12 text-sm placeholder:text-muted focus:border-primary transition-colors";

export default function AuthForm({ mode }) {

    const isSignup = mode === "signup";

    const { login, signup } = useAuth();

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    function handleChange(event) {

        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
    }

    async function handleSubmit(event) {

        event.preventDefault();

        setError("");

        if (isSignup && !form.name.trim()) {

            setError("Please enter your name.");
            return;
        }

        if (!form.email.trim()) {

            setError("Please enter your email.");
            return;
        }

        if (isSignup && form.password.length < 8) {

            setError("Password must contain at least 8 characters.");
            return;
        }

        if (
            new TextEncoder().encode(form.password).length > 72
        ) {

            setError("Password must not exceed 72 bytes.");
            return;
        }

        if (
            isSignup &&
            form.password !== form.confirmPassword
        ) {

            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {

            const credentials = {
                email: form.email.trim().toLowerCase(),
                password: form.password
            };

            if (isSignup) {

                await signup({
                    ...credentials,
                    name: form.name.trim()
                });

            } else {

                await login(credentials);
            }

            navigate("/", { replace: true });

        } catch (err) {

            setError(getErrorMessage(err));

        } finally {

            setLoading(false);
        }
    }

    return (

        <div>

            <p className="text-primary text-xs font-bold tracking-widest mb-3">

                {isSignup
                    ? "BECOME PART OF THE GAME"
                    : "WELCOME TO THE GAME"}

            </p>

            <h1 className="text-4xl font-black tracking-tight">

                {isSignup
                    ? "Join the action."
                    : "Welcome back."}

            </h1>

            <p className="text-muted mt-3 text-sm">

                {isSignup
                    ? "Create your account and experience cricket differently."
                    : "Sign in to your cricket experience."}

            </p>

            <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
            >

                {error && (

                    <div
                        role="alert"
                        className="flex items-start gap-3 bg-live/10 border border-live/30 text-rose-300 rounded-xl p-4 text-sm"
                    >

                        <AlertCircle
                            size={18}
                            className="shrink-0"
                        />

                        {error}

                    </div>
                )}

                {isSignup && (

                    <div>

                        <label
                            htmlFor="name"
                            className="block text-sm font-medium mb-2"
                        >
                            Full name
                        </label>

                        <div className="relative">

                            <User
                                size={18}
                                className="absolute left-4 top-4 text-muted"
                            />

                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Your full name"
                                autoComplete="name"
                                maxLength={100}
                                required
                                className={inputClass}
                            />

                        </div>

                    </div>
                )}

                <div>

                    <label
                        htmlFor="email"
                        className="block text-sm font-medium mb-2"
                    >
                        Email address
                    </label>

                    <div className="relative">

                        <Mail
                            size={18}
                            className="absolute left-4 top-4 text-muted"
                        />

                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            maxLength={255}
                            required
                            className={inputClass}
                        />

                    </div>

                </div>

                <div>

                    <label
                        htmlFor="password"
                        className="block text-sm font-medium mb-2"
                    >
                        Password
                    </label>

                    <div className="relative">

                        <Lock
                            size={18}
                            className="absolute left-4 top-4 text-muted"
                        />

                        <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            autoComplete={
                                isSignup
                                    ? "new-password"
                                    : "current-password"
                            }
                            required
                            className={inputClass}
                        />

                        <button
                            type="button"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            aria-pressed={showPassword}
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                            className="absolute right-4 top-4 text-muted hover:text-white"
                        >

                            {showPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />}

                        </button>

                    </div>

                    {isSignup && (

                        <p className="text-xs text-muted mt-2">
                            Use at least 8 characters.
                        </p>
                    )}

                </div>

                {isSignup && (

                    <div>

                        <label
                            htmlFor="confirmPassword"
                            className="block text-sm font-medium mb-2"
                        >
                            Confirm password
                        </label>

                        <div className="relative">

                            <Lock
                                size={18}
                                className="absolute left-4 top-4 text-muted"
                            />

                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Repeat your password"
                                autoComplete="new-password"
                                required
                                className={inputClass}
                            />

                        </div>

                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary hover:bg-primary-hover text-background font-bold rounded-xl py-4 flex items-center justify-center gap-2 transition-colors"
                >

                    {loading ? (

                        <>
                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />

                            Please wait...
                        </>

                    ) : (

                        <>
                            {isSignup
                                ? "Create account"
                                : "Sign in"}

                            <ArrowRight size={18} />
                        </>
                    )}

                </button>

            </form>

            <p className="text-center text-muted text-sm mt-7">

                {isSignup
                    ? "Already have an account? "
                    : "New to Krikbuzz? "}

                <Link
                    to={isSignup ? "/login" : "/signup"}
                    className="text-primary font-semibold hover:underline"
                >

                    {isSignup
                        ? "Sign in"
                        : "Create an account"}

                </Link>

            </p>

        </div>
    );
}