import { Link } from "react-router-dom";

import {
    Activity,
    ArrowLeft,
    Zap,
    Trophy,
    Sparkles,
    Radio
} from "lucide-react";

const features = [
    {
        icon: Radio,
        title: "Every ball, in real time",
        description: "Never miss a moment of the action."
    },
    {
        icon: Trophy,
        title: "Predict. Compete. Win.",
        description: "Test your cricket instincts."
    },
    {
        icon: Sparkles,
        title: "Cricket meets intelligence",
        description: "Explore the game with AI insights."
    }
];

export default function AuthLayout({ children }) {

    return (

        <main className="min-h-screen bg-background grid lg:grid-cols-2">

            <section className="hidden lg:flex relative overflow-hidden bg-surface border-r border-border flex-col justify-between p-12">

                <div className="absolute w-96 h-96 bg-primary/10 rounded-full blur-3xl -top-32 -left-32" />

                <div className="absolute w-96 h-96 bg-ai/10 rounded-full blur-3xl bottom-0 right-0" />

                <Link
                    to="/"
                    className="relative flex items-center gap-3"
                >

                    <div className="bg-primary text-background p-3 rounded-xl">
                        <Activity size={28} />
                    </div>

                    <span className="text-3xl font-black">
                        krikbuzz<span className="text-primary">live.</span>
                    </span>

                </Link>

                <div className="relative max-w-xl">

                    <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-bold tracking-wider">

                        <Zap size={14} />

                        THE NEXT GENERATION OF CRICKET

                    </div>

                    <h1 className="text-5xl xl:text-6xl font-black leading-tight mt-8">

                        More than
                        <br />

                        a score.

                        <br />

                        <span className="text-primary">
                            It's the game.
                        </span>

                    </h1>

                    <p className="text-muted text-lg mt-6 leading-relaxed">

                        Experience cricket like never before.
                        Live action, intelligent insights and
                        a community that lives for every ball.

                    </p>

                    <div className="mt-10 space-y-6">

                        {features.map((feature) => {

                            const Icon = feature.icon;

                            return (

                                <div
                                    key={feature.title}
                                    className="flex items-center gap-4"
                                >

                                    <div className="bg-panel border border-border p-3 rounded-xl text-primary">

                                        <Icon size={22} />

                                    </div>

                                    <div>

                                        <h2 className="font-semibold">
                                            {feature.title}
                                        </h2>

                                        <p className="text-muted text-sm mt-1">
                                            {feature.description}
                                        </p>

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                </div>

                <p className="relative text-muted text-xs tracking-widest">
                    EVERY BALL. EVERY MOMENT.
                </p>

            </section>

            <section className="flex flex-col justify-center items-center px-6 py-10 sm:p-12">

                <div className="w-full max-w-md">

                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-muted hover:text-primary transition-colors mb-10 text-sm"
                    >

                        <ArrowLeft size={16} />

                        Back to match centre

                    </Link>

                    <Link
                        to="/"
                        className="lg:hidden flex items-center gap-3 mb-8"
                    >

                        <Activity className="text-primary" />

                        <span className="text-2xl font-black">
                            krikbuzz<span className="text-primary">live.</span>
                        </span>

                    </Link>

                    {children}

                    <p className="text-center text-muted text-xs mt-10">

                        Krikbuzz Live · Built for cricket fans.

                    </p>

                </div>

            </section>

        </main>
    );
}