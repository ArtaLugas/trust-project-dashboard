import { Head } from '@inertiajs/react';
import { CheckCircle2, Activity } from 'lucide-react';
import { useState } from 'react';

export default function TestLovable() {
    // Menambahkan state untuk menguji apakah React berhasil melakukan hydration (aktif)
    const [clickCount, setClickCount] = useState(0);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <Head title="Test Integrasi V2" />
            
            <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-200 text-center max-w-md w-full transition-all">
                <div className="flex justify-center mb-6 relative">
                    <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                    {clickCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">
                            {clickCount}
                        </span>
                    )}
                </div>
                
                <h1 className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">
                    Inertia + React V2
                </h1>
                
                <p className="text-slate-600 mb-8 text-sm leading-relaxed">
                    Kode ini telah diperbarui dengan state internal. Jangan hanya melihat layarnya, <strong>klik tombol di bawah!</strong> Jika angka berubah, fondasi *frontend* Anda sudah bernyawa.
                </p>
                
                <button 
                    onClick={() => setClickCount(prev => prev + 1)}
                    className="flex items-center justify-center gap-2 bg-slate-900 text-white px-4 py-3 rounded-lg hover:bg-slate-800 hover:shadow-md active:scale-95 transition-all w-full font-semibold"
                >
                    <Activity className="w-5 h-5 text-emerald-400" />
                    Uji Interaksi ({clickCount})
                </button>

                {clickCount >= 3 && (
                    <div className="mt-6 p-3 bg-emerald-50 border border-emerald-100 rounded-md text-emerald-700 text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
                        🎉 Hydration sukses! Silakan mulai transplantasi komponen Lovable Anda.
                    </div>
                )}
            </div>
        </div>
    );
}