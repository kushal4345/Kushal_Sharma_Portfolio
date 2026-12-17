"use client";

import { useEffect } from "react";

const ASCII_ART = String.raw`
 _  __ _   _ ____  _   _    _    _
| |/ /| | | / ___|| | | |  / \  | |
| ' / | | | \___ \| |_| | / _ \ | |
| . \ | |_| |___) |  _  |/ ___ \| |___
|_|\_\ \___/|____/|_| |_/_/   \_\_____|
`;

export function ConsoleEasterEgg() {
  useEffect(() => {
    console.log(
      `%c${ASCII_ART}`,
      "color: #FFB000; font-family: monospace; font-size: 10px; line-height: 1.15;"
    );
    console.log(
      "%cYou opened devtools. We should talk: kushalsharm4345@gmail.com",
      "color: #EDE8DC; background: #0B0B0A; font-family: monospace; font-size: 12px; padding: 4px 8px;"
    );
    console.log(
      "%cEndpoints: GET /api/me | GET /status | Cmd/Ctrl+K | try typing `sudo hire kushal`",
      "color: #9a9488; font-family: monospace; font-size: 11px;"
    );

    const originalTitle = document.title;
    const onVisibility = () => {
      if (document.hidden) {
        document.title = "build still running... come back";
      } else {
        document.title = originalTitle;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.title = originalTitle;
    };
  }, []);

  return null;
}
