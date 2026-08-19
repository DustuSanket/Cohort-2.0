import React, { useState, useEffect } from "react";

const DateTime = () => {
  const [dateTime, setDateTime] = useState("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();

      const formattedDateTime = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
        .formatToParts(now)
        .map(({ type, value }) => {
          if (type === "weekday" || type === "month") {
            return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
          }

          if (type === "dayPeriod") {
            return value.toLowerCase();
          }

          if (type === "literal") {
            return value.replace(/,/g, "");
          }

          return value;
        })
        .join("")
        .replace(/\s+/g, " ")
        .trim();

      setDateTime(formattedDateTime);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return <div>{dateTime}</div>;
};

export default DateTime;
