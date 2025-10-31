
import { useState, useEffect, useCallback } from 'react';
import type { Note } from '../types';
import { useLocalStorage } from './useLocalStorage';

export const useNotifier = (notes: Note[]) => {
    const [dismissedReminders, setDismissedReminders] = useLocalStorage<string[]>('dismissed-reminders', []);
    const [notification, setNotification] = useState<Note | null>(null);
    
    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();
            const dueNote = notes.find(note => 
                note.reminder && 
                !dismissedReminders.includes(note.id) && 
                new Date(note.reminder) <= now
            );

            if (dueNote && (!notification || notification.id !== dueNote.id)) {
                setNotification(dueNote);
            }
        };

        const interval = setInterval(checkReminders, 10000); // Check every 10 seconds
        checkReminders(); // Initial check

        return () => clearInterval(interval);
    }, [notes, dismissedReminders, notification]);

    const dismissNotification = useCallback((noteId: string) => {
        setDismissedReminders(prev => [...prev, noteId]);
        if (notification && notification.id === noteId) {
            setNotification(null);
        }
    }, [setDismissedReminders, notification]);
    
    return { notification, dismissNotification };
};
