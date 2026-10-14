"use client";

import React, { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

function getServerSnapshot(): string {
  return "Wednesday, 14 October 2026";
}

export const ClientDate: React.FC = () => {
  const dateStr = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return <span>{dateStr}</span>;
};
