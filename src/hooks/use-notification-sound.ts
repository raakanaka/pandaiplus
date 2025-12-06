import { useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

const NOTIFICATION_SOUND_PATH = "/audio/notification.mp3";

/**
 * Plays a sound when new notifications arrive.
 * Only plays when unread count increases (not on initial load).
 */
export function useNotificationSound() {
  const unreadCount = useQuery(api.organizer.notifications.getUnreadCount);
  const previousCountRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio element
    if (!audioRef.current) {
      audioRef.current = new Audio(NOTIFICATION_SOUND_PATH);
      audioRef.current.volume = 0.5;
    }
  }, []);

  useEffect(() => {
    if (unreadCount === undefined) return;

    // Skip initial load - only play sound when count increases
    if (previousCountRef.current !== null && unreadCount > previousCountRef.current) {
      audioRef.current?.play().catch(() => {
        // Ignore errors (e.g., autoplay blocked by browser)
      });
    }

    previousCountRef.current = unreadCount;
  }, [unreadCount]);
}
