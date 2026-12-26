import { Link } from "react-router-dom";

import {
    Activity,
    LogOut,
    ShieldCheck,
    Radio
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

export default function Navbar({ connection }) {

    const {
        user,
        logout,
        loading,
        isAdmin
    } = useAuth();

    return (

        <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-xl border-b border-border">

            <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-18 py-3 flex items-center justify-between gap-4 flex-wrap">

                <Link to="/" className="flex items-center gap-3">

                    <div className="bg-primary p-2.5 rounded-xl text-background">

                        <Activity size={23} />

                    </div>

                    <div>

                        <p className="text-xl font-black tracking-tight">

                            krikbuzz<span className="text-primary">live.</span>

                        </p>

                        <p className="hidden sm:block text-[9px] tracking-widest text-muted">

                            EVERY BALL. EVERY MOMENT.

                        </p>

                    </div>

                </Link>

                <div className="hidden md:flex items-center gap-2 text-sm">

                    <Radio
                        size={16}
                        className={
                            connection === "connected"
                                ? "text-primary"
                                : "text-amber-400"
                        }
                    />

                    <span className="text-muted">

                        {connection === "connected"
                            ? "Live connection"
                            : "Connecting..."}

                    </span>

                </div>

                <div className="flex items-center gap-3">

                    {loading ? (

                        <span className="text-muted text-xs">

                            Loading session...

                        </span>

                    ) : user ? (

                        <>

                            {isAdmin && (

                                <ShieldCheck
                                    size={19}
                                    className="text-ai"
                                    aria-label="Administrator"
                                />
                            )}

                            <div className="hidden sm:block">

                                <p className="text-sm font-semibold">

                                    {user.name}

                                </p>

                                <p className="text-xs text-muted capitalize">

                                    {user.role}

                                </p>

                            </div>

                            <button
                                onClick={logout}
                                aria-label="Log out"
                                className="p-2.5 rounded-xl border border-border hover:bg-panel"
                            >

                                <LogOut size={18} />

                            </button>

                        </>

                    ) : (

                        <>

                            <Link
                                to="/login"
                                className="text-sm text-muted hover:text-white"
                            >

                                Sign in

                            </Link>

                            <Link
                                to="/signup"
                                className="bg-primary text-background font-bold px-4 py-2.5 rounded-xl text-sm"
                            >

                                Join now

                            </Link>

                        </>
                    )}

                </div>

            </div>

        </header>
    );
}