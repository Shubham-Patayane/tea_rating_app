import { useCallback, useEffect, useState } from "react";

const FRIEND_KEY = "tea-rating-current-friend";
const LEGACY_JUDGE_KEY = "tea-rating-current-judge";

function readStoredName(): string {
  try {
    const v = localStorage.getItem(FRIEND_KEY);
    if (v !== null) return v;
    const legacy = localStorage.getItem(LEGACY_JUDGE_KEY);
    if (legacy) {
      localStorage.setItem(FRIEND_KEY, legacy);
      localStorage.removeItem(LEGACY_JUDGE_KEY);
      return legacy;
    }
    return "";
  } catch {
    return "";
  }
}

export function usePersistedFriend() {
  const [friendName, setFriendNameState] = useState(readStoredName);

  useEffect(() => {
    try {
      if (friendName.trim()) {
        localStorage.setItem(FRIEND_KEY, friendName.trim());
      } else {
        localStorage.removeItem(FRIEND_KEY);
      }
    } catch {
      /* ignore */
    }
  }, [friendName]);

  const setFriendName = useCallback((name: string) => {
    setFriendNameState(name);
  }, []);

  return { friendName, setFriendName };
}
