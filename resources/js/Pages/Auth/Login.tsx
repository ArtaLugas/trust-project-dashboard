import { useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { Building2, Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff, Globe } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
            <Head title="Log in" />

            {/* Left Side: Branding & Info (Enterprise Look) */}
            <div className="hidden lg:flex flex-col justify-between p-16 bg-[#020617] text-white relative overflow-hidden">
                {/* Decorative Background Elements */}
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500 blur-[140px]" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600 blur-[140px]" />
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-12 relative z-10">
                        <div className="p-2.5 bg-white rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center">
                            <img 
                                src="/images/logo_equator.png" 
                                alt="Equator Logo"
                                className="w-8 h-8 object-contain"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.style.display = 'none';
                                    console.error("Gagal memuat logo di header:", target.src);
                                }}
                            />
                        </div>

                        <span className="text-2xl font-extrabold tracking-tight uppercase text-white">
                            TRUST <span className="font-light text-slate-400">Project Dashboard</span>
                        </span>
                    </div>
                    
                    <div className="max-w-md">
                        <h2 className="text-5xl font-extrabold mb-8 leading-[1.1] tracking-tight">
                            Unified Control for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">Modern Healthcare</span> Procurement.
                        </h2>
                        <p className="text-slate-400 text-xl leading-relaxed font-light">
                            Streamline hospital engagements, monitor deliverable lifecycles, and mitigate project risks in one secure environment.
                        </p>
                    </div>
                </div>

                <div className="relative z-10 mt-auto pt-12 border-t border-slate-800/60 flex items-center justify-between">
                    <div className="flex items-center gap-6 text-xs font-medium text-slate-500 tracking-widest uppercase">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-indigo-500" />
                            <span>Security Tier 1</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-blue-500" />
                            <span>Global Ops</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="flex items-center justify-center p-8 bg-slate-50/50">
                <div className="w-full max-w-[440px] bg-white p-12 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-200/60">
                    <div className="mb-12">
                        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Portal Access</h1>
                        <p className="text-slate-500 text-sm">Please authenticate with your corporate credentials.</p>
                    </div>

                    {status && (
                        <div className="mb-8 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl text-sm font-medium text-emerald-700 flex items-center gap-3">
                            <ShieldCheck className="w-4 h-4" />
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-7">
                        <div>
                            <InputLabel htmlFor="email" value="Corporate Email" className="text-slate-600 font-semibold text-xs uppercase tracking-wider mb-2" />
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                                <TextInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    className="block w-full pl-12 h-12 bg-slate-50/50 border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-all rounded-xl"
                                    autoComplete="username"
                                    isFocused={true}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="name@company.id"
                                />
                            </div>
                            <InputError message={errors.email} className="mt-1" />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <InputLabel htmlFor="password" value="Password" className="text-slate-600 font-semibold text-xs uppercase tracking-wider" />
                            </div>

                            {/* Wrapper 1: Hanya untuk Input dan Icon (Lock & Eye) */}
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />

                                <TextInput
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={data.password}
                                    className="block w-full pl-12 pr-12 h-12 bg-slate-50/50 border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-all rounded-xl"
                                    autoComplete="current-password"
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                />

                                {/* Toggle button - Sekarang akan tetap di tengah input */}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </div>

                            {/* Wrapper 2: Untuk keterangan tambahan di luar container input */}
                            <div className="flex justify-between items-start mt-2">
                                <InputError message={errors.password} className="mt-0" />
                                
                                <p className="text-[11px] text-slate-500 ml-auto">
                                    Forgot password? <span className="text-indigo-600 font-semibold cursor-help" title="Please reach out to the IT Support department">Contact Administrator</span>
                                </p>
                            </div>
                        </div>

                        <PrimaryButton className="w-full h-12 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] transition-all rounded-xl shadow-lg shadow-indigo-200 text-sm font-bold tracking-wide" disabled={processing}>
                            <span>Authenticate</span>
                            <ArrowRight className="w-4 h-4 mt-0.5" />
                        </PrimaryButton>
                    </form>

                    <p className="mt-12 text-center text-[11px] text-slate-400 leading-relaxed">
                        Authorized Personnel Only. <br />
                        <span className="text-slate-500 font-medium">Contact Systems Admin for account provisioning.</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
