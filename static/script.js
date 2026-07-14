
// =============================
// SEND MESSAGE
// =============================
async function send(){

    let input = document.getElementById("message");
    let msg = input.value.trim();

    if(msg === "") return;

    let chat = document.getElementById("chatbox");

    // User message
    chat.innerHTML += `
    <div class="user">
        👤 ${msg}
    </div>
    `;

    input.value = "";
    autoScroll();

    try {

        let res = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: msg })
        });

        let data = await res.json();

        // Bot message (TEXT + IMAGE SUPPORT)
       chat.innerHTML += `
<div class="bot">
    🤖 <div class="bot-text">${formatText(data.reply)}</div>

    ${data.image ? `
        <br>
        <img src="${data.image}"
        style="max-width:250px;border-radius:10px;margin-top:10px;">
    ` : ""}
</div>
`;

        autoScroll();

    } catch(error) {

        chat.innerHTML += `
        <div class="bot">
            ⚠️ Server error
        </div>
        `;

        console.log(error);
    }
}

// =============================
// AUTO SCROLL
// =============================
function autoScroll(){
    let chat = document.getElementById("chatbox");
    chat.scrollTop = chat.scrollHeight;
}

// =============================
// ENTER KEY SEND
// =============================
document.getElementById("message").addEventListener("keydown", function(e){
    if(e.key === "Enter"){
        send();
    }
});

// =============================
// THEME SYSTEM (DARK / LIGHT)
// =============================
function setTheme(theme){
    if(theme === "light"){
        document.body.classList.add("light");
        document.body.classList.remove("dark");
    } else {
        document.body.classList.add("dark");
        document.body.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
}

function darkMode(){
    setTheme("dark");
}

function lightMode(){
    setTheme("light");
}

// Load saved theme on start
window.addEventListener("load", () => {
    const saved = localStorage.getItem("theme") || "dark";
    setTheme(saved);
    autoScroll();
});

// =============================
// NEW CHAT BUTTON
// =============================
document.querySelector(".new-chat").onclick = function(){

    document.getElementById("chatbox").innerHTML = `
    <div class="bot">
        🤖 Hello 👋<br>
        I am your AI Assistant.<br>
        How can I help you today?
    </div>
    `;
};

function formatText(text){

    // Auto bold important keywords
    const keywords = [
        "important",
        "note",
        "warning",
        "error",
        "CPU",
        "memory",
        "disk",
        "network",
        "Task Manager",
        "system"
    ];

    keywords.forEach(word => {
        const regex = new RegExp(word, "gi");
        text = text.replace(regex, `<b>${word}</b>`);
    });

    // Convert new lines
    text = text.replace(/\n/g, "<br>");

    return text;
}