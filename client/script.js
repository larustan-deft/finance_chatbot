// document.addEventListener("DOMContentLoaded", () => {

//   console.log("JS LOADED");

//   const form = document.getElementById("chat-form");
//   const input = document.getElementById("user-input");
//   const chatBox = document.getElementById("chat-box");

//   let conversation = [];

//   form.addEventListener("submit", async (e) => {
//     e.preventDefault();

//     console.log("FORM SUBMIT");

//     const message = input.value;

//     chatBox.innerHTML += `<p><b>You:</b> ${message}</p>`;

//     conversation.push({
//       role: "user",
//       text: message
//     });

//     input.value = "";

//     try {
//       console.log("Sending request...");

//       const res = await fetch("http://localhost:3000/api/chat", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({ conversation })
//       });

//       const data = await res.json();

//       console.log("Response:", data);

//       chatBox.innerHTML += `<p><b>AI:</b> ${data.result}</p>`;

//     } catch (err) {
//       console.error("ERROR:", err);
//     }
//   });

// });

document.addEventListener("DOMContentLoaded", () => {

  console.log("JS READY 🚀");

  const form = document.getElementById("chat-form");
  const input = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");

  let conversation = [];

  // 🔥 function tampilkan message bubble
  function addMessage(text, sender) {
    const msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.innerText = text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  // 🔥 submit chat
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const message = input.value.trim();
    if (!message) return;

    addMessage(message, "user");

    conversation.push({
      role: "user",
      text: message
    });

    input.value = "";

    // loading indicator
    const loadingMsg = document.createElement("div");
    loadingMsg.classList.add("message", "ai");
    loadingMsg.innerText = "Typing...";
    chatBox.appendChild(loadingMsg);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
      const res = await fetch("http://localhost:3000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ conversation })
      });

      const data = await res.json();

      // hapus loading
      loadingMsg.remove();

      addMessage(data.result, "ai");

      conversation.push({
        role: "model",
        text: data.result
      });

    } catch (err) {
      loadingMsg.remove();
      addMessage("Error: gagal connect ke server", "ai");
      console.error(err);
    }
  });

  // 🔥 enter key support
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      form.dispatchEvent(new Event("submit"));
    }
  });

});
