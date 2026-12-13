import { useEffect, useState } from "react";

export function useCountdown(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [deadline, setDeadline] = useState(() =>
    initialSeconds > 0 ? Date.now() + initialSeconds * 1000 : 0,
  );

  useEffect(() => {
    if (!deadline) return;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const remaining = Math.max(0, deadline - Date.now());
      setSeconds(Math.ceil(remaining / 1000));
      if (remaining > 0) timer = setTimeout(tick, remaining % 1000 || 1000);
    }
    timer = setTimeout(tick, Math.max(0, deadline - Date.now()) % 1000 || 1000);
    return () => clearTimeout(timer);
  }, [deadline]);

  function restart(duration: number) {
    setSeconds(duration);
    setDeadline(duration > 0 ? Date.now() + duration * 1000 : 0);
  }
  return { seconds, restart };
}
