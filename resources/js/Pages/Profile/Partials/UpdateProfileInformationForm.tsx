import { router } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { ArrowLeft, CheckCircle2, Mail, User } from 'lucide-react'; // Pastikan install lucide-react

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}: {
    mustVerifyEmail: boolean;
    status?: string;
    className?: string;
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <section className={`${className} max-w-4xl mx-auto`}>
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                        Profile Information
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage your account profile settings and email address.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => router.visit(document.referrer || "/dashboard")}
                    className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 transition-colors bg-white border rounded-lg shadow-sm hover:bg-slate-50 hover:text-slate-900 border-slate-200"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>
            </div>

            {/* Form Card */}
            <div className="overflow-hidden bg-white border shadow-sm rounded-xl border-slate-200">
                <form onSubmit={submit} className="p-6 md:p-8 space-y-8">
                    
                    {/* Form Group: Name */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium text-slate-900">Full Name</h3>
                            <p className="text-xs text-slate-500">This name will be visible to other team members.</p>
                        </div>
                        <div className="md:col-span-2">
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <User className="w-4 h-4" />
                                </div>
                                <TextInput
                                    id="name"
                                    className="pl-10 block w-full border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    isFocused
                                    autoComplete="name"
                                />
                            </div>
                            <InputError className="mt-2" message={errors.name} />
                        </div>
                    </div>

                    <div className="h-px bg-slate-100 w-full" />

                    {/* Form Group: Email */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium text-slate-900">Email Address</h3>
                            <p className="text-xs text-slate-500">Use a professional email address for correspondence.</p>
                        </div>
                        <div className="md:col-span-2">
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Mail className="w-4 h-4" />
                                </div>
                                <TextInput
                                    id="email"
                                    type="email"
                                    className="pl-10 block w-full border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    autoComplete="username"
                                />
                            </div>
                            <InputError className="mt-2" message={errors.email} />

                            {mustVerifyEmail && user.email_verified_at === null && (
                                <div className="mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200">
                                    <p className="text-sm text-amber-800">
                                        Your email address has not been verified.
                                        <Link
                                            href={route('verification.send')}
                                            method="post"
                                            as="button"
                                            className="ml-2 font-semibold underline hover:text-amber-900"
                                        >
                                            Resend verification email.
                                        </Link>
                                    </p>

                                    {status === 'verification-link-sent' && (
                                        <div className="mt-2 text-sm font-medium text-green-600 flex items-center gap-1">
                                            <CheckCircle2 className="w-4 h-4" />
                                            A new verification link has been sent.
                                        </div>
                                    )}
                                </div>
                            )}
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
                                Changes saved
                            </p>
                        </Transition>

                        <PrimaryButton 
                            disabled={processing}
                            className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-sm transition-all px-6"
                        >
                            {processing ? 'Saving...' : 'Save Changes'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </section>
    );
}