import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export interface NumberAnimationProps {
  value: number;
  duration?: number;
  delay?: number;
  options?: Intl.NumberFormatOptions;
  className?: string;
  style?: React.CSSProperties;
}

export default function NumberAnimation(props: NumberAnimationProps) {
  const { value, duration = 2, delay, options, className, style } = props;
  const fromVal = useRef<number>(0);
  const elRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    let tween: gsap.core.Tween | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          tween = gsap.to(fromVal, {
            current: value,
            duration,
            delay,
            ease: "power3.out",
            onUpdate() {
              if (!elRef.current) return;
              elRef.current.innerHTML = fromVal.current.toLocaleString(
                "zh-CN",
                options
              );
            },
          });
        }
      },
      {
        threshold: 0.1,
      }
    );

    observer.observe(el);

    return () => {
      tween?.kill();
      observer.disconnect();
    };
  }, [value, duration, delay, options]);

  return (
    <div ref={elRef} className={className} style={style}>
      0
    </div>
  );
}
