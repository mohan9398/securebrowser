// import { useState } from "react";
// import reactLogo from "./assets/react.svg";
// import { invoke } from "@tauri-apps/api/core";
// import "./App.css";

// function App() {
//   const [greetMsg, setGreetMsg] = useState("");
//   const [name, setName] = useState("");

//   async function greet() {
//     // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
//     setGreetMsg(await invoke("greet", { name }));
//   }

//   return (
//     <main className="container">
//       <h1>Welcome to Tauri + React</h1>

//       <div className="row">
//         <a href="https://vite.dev" target="_blank">
//           <img src="/vite.svg" className="logo vite" alt="Vite logo" />
//         </a>
//         <a href="https://tauri.app" target="_blank">
//           <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
//         </a>
//         <a href="https://react.dev" target="_blank">
//           <img src={reactLogo} className="logo react" alt="React logo" />
//         </a>
//       </div>
//       <p>Click on the Tauri, Vite, and React logos to learn more.</p>

//       <form
//         className="row"
//         onSubmit={(e) => {
//           e.preventDefault();
//           greet();
//         }}
//       >
//         <input
//           id="greet-input"
//           onChange={(e) => setName(e.currentTarget.value)}
//           placeholder="Enter a name..."
//         />
//         <button type="submit">Greet</button>
//       </form>
//       <p>{greetMsg}</p>
//     </main>
//   );
// }

// export default App;


import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

function normalizeToUrl(input: string) {
  const s = input.trim();
  if (/^[a-z]+:\/\//i.test(s)) return s;                 // keeps http/https
  if (/^[\w.-]+\.[a-z]{2,}([/:].*)?$/i.test(s)) return `https://${s}`;
  // treat as search on Google (you can change later)
  return `https://www.google.com/search?q=${encodeURIComponent(s)}`;
}

export default function App() {
  const [addr, setAddr] = useState("https://www.google.com");

  const go = async () => { await invoke("stage_nav_to", { url: normalizeToUrl(addr) }); };
  const back = async () => { await invoke("stage_back"); };
  const fwd = async () => { await invoke("stage_forward"); };
  const reload = async () => { await invoke("stage_reload"); };

  return (
    <div style={{ fontFamily: "system-ui", padding: 16, display: "grid", gap: 12 }}>
      <h1>Secure Exam Browser — Controller</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={back}>◀</button>
        <button onClick={fwd}>▶</button>
        <button onClick={reload}>↻</button>
        <input
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
          style={{ flex: 1, padding: 8, fontSize: 16 }}
          placeholder="Enter URL or search"
        />
        <button onClick={go}>Go</button>
      </div>
      <small>Loads any http/https site in a fullscreen Stage window. Other schemes are blocked.</small>
    </div>
  );
}
