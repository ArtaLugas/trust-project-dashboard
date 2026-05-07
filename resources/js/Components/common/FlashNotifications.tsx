import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { toast } from '@/hooks/use-toast';

export const FlashNotifications = () => {
  const { flash } = usePage().props as any;

  useEffect(() => {
    if (flash?.success) {
      toast({
        title: "Berhasil",
        description: flash.success,
      });
    }

    if (flash?.error) {
      toast({
        title: "Peringatan",
        description: flash.error,
        variant: "destructive",
      });
    }
    
    // Optional: Clear flash if needed, but Inertia usually handles this
  }, [flash]);

  return null;
};
