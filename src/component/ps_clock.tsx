import { useEffect, useState } from "react";
import { PixelIcon } from "./pixel_icons";

const ZONE = "Asia/Manila";
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
const day = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, weekday: "short" });

/** PS1 memory-card style readout of my local time (Cagayan de Oro, UTC+8). */
export function PsClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const [hh, mm, ss] = clock.format(now).split(":");
  const hour = Number(hh);
  const daytime = hour >= 6 && hour < 18;
  return (
    <div className="ps-clock wob" role="timer" aria-label={`Local time in Cagayan de Oro, ${hh}:${mm}`}>
      <div className="ps-row" aria-hidden="true">
        <p className="ps-time">
          {hh}<i>:</i>{mm}<small>{ss}</small>
        </p>
        <span className="ps-tag"><PixelIcon name={daytime ? "sun" : "moon"} size={14} />{day.format(now)} · pht</span>
      </div>
    </div>
  );
}
