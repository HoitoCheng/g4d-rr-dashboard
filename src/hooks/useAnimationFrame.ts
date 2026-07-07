import { useEffect, useRef } from "react";

const useAnimationFrame = (
  callback: (timestamp: number) => void,
  running: boolean
) => {
  const savedCallback = useRef(callback);
  const savedRunning = useRef(running);
  const requestId = useRef(0);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    savedRunning.current = running;
  }, [running]);

  useEffect(() => {
    function tick(timestamp: number) {
      savedCallback.current(timestamp);
      if (savedRunning.current) {
        requestId.current = requestAnimationFrame(tick);
      }
    }

    if (running) {
      requestId.current = requestAnimationFrame(tick);

      return () => cancelAnimationFrame(requestId.current);
    }
  }, [running]);
};

export default useAnimationFrame;
