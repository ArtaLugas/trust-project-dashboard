import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';
import { CheckCircle2, KeyRound, Lock, ShieldCheck } from 'lucide-react';

export default function UpdatePasswordForm({
    className = '',
}: {
    className?: string;
}) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={`${className} max-w-4xl mx-auto`}>
            {/* Header Section */}
            <div className="mb-6">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                    Password Security
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Ensure your account is using a long, random password to stay secure.
                </p>
            </div>

            {/* Form Card */}
            <div className="overflow-hidden bg-white border shadow-sm rounded-xl border-slate-200">
                <form onSubmit={updatePassword} className="p-6 md:p-8 space-y-8">
                    
                    {/* Form Group: Current Password */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium text-slate-900">Current Password</h3>
                            <p className="text-xs text-slate-500">Enter your old password for verification.</p>
                        </div>
                        <div className="md:col-span-2">
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Lock className="w-4 h-4" />
                                </div>
                                <TextInput
                                    id="current_password"
                                    ref={currentPasswordInput}
                                    value={data.current_password}
                                    onChange={(e) => setData('current_password', e.target.value)}
                                    type="password"
                                    className="pl-10 block w-full border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    autoComplete="current-password"
                                    placeholder="Current Password"
                                />
                            </div>
                            <InputError message={errors.current_password} className="mt-2" />
                        </div>
                    </div>

                    <div className="h-px bg-slate-100 w-full" />

                    {/* Form Group: New Password */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium text-slate-900">New Password</h3>
                            <p className="text-xs text-slate-500">Minimum 8 characters, including numbers and symbols.</p>
                        </div>
                        <div className="md:col-span-2 space-y-6">
                            <div>
                                <InputLabel htmlFor="password" value="New Password" className="sr-only" />
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <KeyRound className="w-4 h-4" />
                                    </div>
                                    <TextInput
                                        id="password"
                                        ref={passwordInput}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        type="password"
                                        className="pl-10 block w-full border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        autoComplete="new-password"
                                        placeholder="New Password"
                                    />
                                </div>
                                <InputError message={errors.password} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="password_confirmation" value="Confirm Password" className="sr-only" />
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <TextInput
                                        id="password_confirmation"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        type="password"
                                        className="pl-10 block w-full border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        autoComplete="new-password"
                                        placeholder="Confirm New Password"
                                    />
                                </div>
                                <InputError message={errors.password_confirmation} className="mt-2" />
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100 bg-slate-50/50 -mx-6 -mb-8 px-6 py-4 md:-mx-8 md:px-8">
                        <Transition
                            show={recentlySuccessful}
                            enter="transition ease-out duration-300"
                            enterFrom="opacity-0 translate-y-1"
                            enterTo="opacity-100 translate-y-0"
                            leave="transition ease-in duration-200"
                            leaveTo="opacity-0"
                        >
                            <p className="text-sm font-medium text-green-600 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                Password updated
                            </p>
                        </Transition>

                        <PrimaryButton 
                            disabled={processing}
                            className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-sm transition-all px-6"
                        >
                            {processing ? 'Saving...' : 'Update Password'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </section>
    );
}