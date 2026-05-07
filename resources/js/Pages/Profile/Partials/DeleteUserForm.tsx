import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';
import { AlertTriangle, Lock } from 'lucide-react';

export default function DeleteUserForm({
    className = '',
}: {
    className?: string;
}) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    return (
        <section className={`${className} max-w-4xl mx-auto`}>
            {/* Header Zone */}
            <div className="mb-6">
                <h2 className="text-2xl font-semibold tracking-tight text-red-600 flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6" />
                    Danger Zone
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Destructive actions that will permanently delete your account and all associated data.
                </p>
            </div>

            {/* Form Card (Danger Styling) */}
            <div className="overflow-hidden bg-white border shadow-sm rounded-xl border-red-200">
                <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-xl">
                        <h3 className="text-sm font-medium text-slate-900">Delete Account Permanently</h3>
                        <p className="mt-1 text-sm text-slate-500 leading-relaxed">
                            Once your account is deleted, all of its resources and data will be permanently deleted. 
                            Before deleting your account, please download any data or information that you wish to retain.
                        </p>
                    </div>

                    <div className="shrink-0">
                        <DangerButton 
                            onClick={confirmUserDeletion}
                            className="bg-red-600 hover:bg-red-700 active:bg-red-800 shadow-sm transition-all px-6 py-2.5"
                        >
                            Delete Account
                        </DangerButton>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteUser} className="p-8">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-red-100 rounded-full">
                            <AlertTriangle className="w-6 h-6 text-red-600" />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-900">
                            Delete Account
                        </h2>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                        This action cannot be undone. All your data, projects, and settings will be lost forever.
                        Please enter your password to confirm you would like to permanently delete your account.
                    </p>

                    <div className="mt-6">
                        <InputLabel htmlFor="password" value="Password" className="sr-only" />

                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 group-focus-within:text-red-600 transition-colors">
                                <Lock className="w-4 h-4" />
                            </div>
                            <TextInput
                                id="password"
                                type="password"
                                name="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="pl-10 mt-1 block w-full border-slate-200 focus:border-red-500 focus:ring-red-500 sm:text-sm"
                                isFocused
                                placeholder="Enter your password"
                            />
                        </div>

                        <InputError message={errors.password} className="mt-2 text-red-600" />
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <SecondaryButton onClick={closeModal} className="border-slate-200 text-slate-600 hover:bg-slate-50">
                            Cancel
                        </SecondaryButton>

                        <DangerButton className="bg-red-600 hover:bg-red-700" disabled={processing}>
                            {processing ? 'Deleting...' : 'Yes, Delete Account'}
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </section>
    );
}