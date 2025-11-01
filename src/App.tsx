// import { useState } from "react";
// import { invoke } from "@tauri-apps/api/core";

// function normalizeToUrl(input: string) {
//   const s = input.trim();

//   // Already a URL with scheme
//   if (/^[a-z]+:\/\//i.test(s)) return s;

//   // IPv4 with optional :port and /path
//   if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/i.test(s)) {
//     return `http://${s}`;
//   }

//   // localhost with optional :port and /path
//   if (/^localhost(:\d+)?(\/.*)?$/i.test(s)) {
//     return `http://${s}`;
//   }

//   // Hostname with dot (e.g., example.com, sub.example.co.in) with optional :port and /path
//   if (/^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(s)) {
//     return `https://${s}`;
//   }

//   // Otherwise treat as a search query
//   return `https://www.google.com/search?q=${encodeURIComponent(s)}`;
// }

// export default function App() {
//   const [addr, setAddr] = useState("localhost:3000");

//   const go = async () => {
//     const url = normalizeToUrl(addr);
//     await invoke("stage_nav_to", { url });
//   };
//   const back = async () => { await invoke("stage_back"); };
//   const fwd = async () => { await invoke("stage_forward"); };
//   const reload = async () => { await invoke("stage_reload"); };

//   const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
//     if (e.key === "Enter") void go();
//   };

//   return (
//     <div style={{ fontFamily: "system-ui", padding: 16, display: "grid", gap: 12 }}>
//       <h1>Secure Exam Browser — Controller</h1>
//       <div style={{ display: "flex", gap: 8 }}>
//         <button onClick={back} title="Back">◀</button>
//         <button onClick={fwd} title="Forward">▶</button>
//         <button onClick={reload} title="Reload">↻</button>
//         <input
//           value={addr}
//           onChange={(e) => setAddr(e.target.value)}
//           onKeyDown={onKeyDown}
//           style={{ flex: 1, padding: 8, fontSize: 16 }}
//           placeholder="Enter URL, domain, IP:port or search"
//         />
//         <button onClick={go}>Go</button>
//       </div>
//       <small>
//         Tip: Try <code>localhost:5173</code>, <code>192.168.1.10:8080</code>, or <code>example.com:8443/app</code>.
//       </small>
//     </div>
//   );
// }


import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

function normalizeToUrl(input: string) {
  const s = input.trim();

  // Already has a scheme
  if (/^[a-z]+:\/\//i.test(s)) return s;

  // IPv4 with optional :port and /path
  if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/i.test(s)) {
    return `http://${s}`;
  }

  // localhost with optional :port and /path
  if (/^localhost(:\d+)?(\/.*)?$/i.test(s)) {
    return `http://${s}`;
  }

  // Domain with optional :port and /path
  if (/^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(s)) {
    return `https://${s}`;
  }

  // Otherwise treat as search query
  return `https://www.google.com/search?q=${encodeURIComponent(s)}`;
}

export default function App() {
  const [addr, setAddr] = useState("https://www.google.com");
  const [isFull, setIsFull] = useState(false);

  const go = async () => {
    const url = normalizeToUrl(addr);
    await invoke("stage_nav_to", { url });
  };
  const back = async () => { await invoke("stage_back"); };
  const fwd = async () => { await invoke("stage_forward"); };
  const reload = async () => { await invoke("stage_reload"); };

  const toggleFullscreen = async () => {
    const next = !isFull;
    await invoke("stage_set_fullscreen", { full: next });
    setIsFull(next);
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") void go();
  };

  return (
    <div style={{ fontFamily: "system-ui", padding: 16, display: "grid", gap: 12 }}>
      <h1>Secure Exam Browser — Controller</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={back} title="Back">◀</button>
        <button onClick={fwd} title="Forward">▶</button>
        <button onClick={reload} title="Reload">↻</button>
        <input
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
          onKeyDown={onKeyDown}
          style={{ flex: 1, padding: 8, fontSize: 16 }}
          placeholder="Enter URL / IP:port / localhost / search"
        />
        <button onClick={go}>Go</button>
        <button onClick={toggleFullscreen}>{isFull ? "Windowed" : "Fullscreen"}</button>
      </div>
      <small>Now you can toggle the Stage window between windowed and fullscreen.</small>
    </div>
  );
}
